import { useMemo } from 'react'
import type { ViewProps } from '../../../engine/types'
import { Value, type Mark } from '../../../views/CellRow'
import { surround, type Box } from '../../../views/layout'
import { ZoomPane } from '../../../views/ZoomPane'
import { formula, type Panel, type StrassenState } from './steps'

const SIZE = 36
/** Between quarters. */
const SPLIT = 7
const SIGN = 40
const SLOT_GAP = 14
const HEAD = 26

const across = (n: number) => n * SIZE + (n > 1 ? SPLIT : 0)
const slotWidth = (m: number) => Math.max(m * SIZE, 72)
const slotHeight = (m: number) => HEAD + m * SIZE + 24

type Spot = { x: number; y: number }
type Shape = { width: number; height: number; matrices: number[]; slots: Spot[] }

/** Where a call’s parts go: the seven products in rows of `columns`, under or beside its matrices. */
function shape(n: number, columns = 7, beside = false): Shape {
  const matrix = across(n)
  const main = matrix * 3 + SIGN * 2
  if (n === 1) return { width: main, height: HEAD + matrix, matrices: [0, 1, 2].map((i) => i * (matrix + SIGN)), slots: [] }

  const m = n / 2
  const [stepX, stepY] = [slotWidth(m) + SLOT_GAP, slotHeight(m)]
  const row = columns * stepX - SLOT_GAP
  const width = beside ? main + 44 + row : Math.max(main, row)
  const left = beside ? 0 : (width - main) / 2
  const origin: Spot = beside ? { x: main + 44, y: 0 } : { x: (width - row) / 2, y: HEAD + matrix + 14 }
  const slots = Array.from({ length: 7 }, (_, k) => ({ x: origin.x + (k % columns) * stepX, y: origin.y + Math.floor(k / columns) * stepY }))
  return {
    width,
    height: Math.max(HEAD + matrix, slots[6].y + stepY),
    matrices: [0, 1, 2].map((i) => left + i * (matrix + SIGN)),
    slots,
  }
}

/** One box per size of call. A 4 × 4 has to fit three levels, so its products go beside the matrices. */
function arrange(size: number): { shape: Shape; box: Box }[] {
  const place = (s: Shape, x: number, y: number) => ({ shape: s, box: { x, y, width: s.width, height: s.height } })
  const single = shape(1)
  if (size === 2) {
    const pair = shape(2)
    return [place(pair, 0, 0), place(single, (pair.width - single.width) / 2, pair.height + 14)]
  }
  const [whole, pair] = [shape(4, 4, true), shape(2, 7, true)]
  const top = whole.height + 22
  return [place(whole, 0, 0), place(pair, 0, top), place(single, 0, top + HEAD + across(2) + 18)]
}

function Grid({ x, y, values, mark, letters }: { x: number; y: number; values: (number | null)[][]; mark: (quarter: number) => Mark; letters?: string }) {
  const half = values.length / 2
  return (
    <g transform={`translate(${x} ${y})`}>
      {values.flatMap((row, i) => row.map((value, j) => {
        const quarter = (i >= half && half >= 1 ? 2 : 0) + (j >= half && half >= 1 ? 1 : 0)
        const corner = half >= 1 && i % half === 0 && j % half === 0
        const shift = (at: number) => at * SIZE + (half >= 1 && at >= half ? SPLIT : 0)
        return (
          <g key={`${i}-${j}`} className={`cell small-cell cell-${value === null ? 'stale' : mark(quarter)}`} transform={`translate(${shift(j)} ${shift(i)})`}>
            <rect x={1.5} y={1.5} width={SIZE - 3} height={SIZE - 3} rx={6} />
            {value !== null && <Value x={SIZE / 2} y={SIZE / 2}>{value}</Value>}
            {letters && corner && <text className="corner" x={5} y={11}>{letters[quarter]}</text>}
          </g>
        )
      }))}
    </g>
  )
}

function Call({ panel, box, shape: { matrices, slots } }: { panel: Panel; box: Box; shape: Shape }) {
  const { title, A, B, C, products, inA, inB, inC, current, terms } = panel
  const n = A.length
  const middle = HEAD + across(n) / 2
  const [first, second] = title.split(' = ')
  return (
    <g transform={`translate(${box.x} ${box.y})`}>
      <text className="matrix-title" x={matrices[0]} y={14}>{first} = {second}</text>
      <Grid x={matrices[0]} y={HEAD} values={A} mark={(q) => (inA.includes(q) ? 'active' : 'plain')} letters={n > 1 ? 'abcd' : undefined} />
      <text className="matrix-sign" x={matrices[1] - SIGN / 2} y={middle} dy="0.35em">×</text>
      <Grid x={matrices[1]} y={HEAD} values={B} mark={(q) => (inB.includes(q) ? 'active' : 'plain')} letters={n > 1 ? 'efgh' : undefined} />
      <text className="matrix-sign" x={matrices[2] - SIGN / 2} y={middle} dy="0.35em">=</text>
      <Grid x={matrices[2]} y={HEAD} values={C} mark={(q) => (q === inC ? 'active' : 'done')} />
      {n > 1 && products.map((product, k) => {
        const term = terms.find((t) => t.product === k)
        const width = slotWidth(n / 2)
        const empty = Array.from({ length: n / 2 }, () => Array<null>(n / 2).fill(null))
        return (
          <g key={k} transform={`translate(${slots[k].x} ${slots[k].y + HEAD})`} className={k === current ? 'slot slot-on' : 'slot'}>
            <text className="matrix-title" x={width / 2} y={-8}>{term ? (term.sign < 0 ? '− ' : '+ ') : ''}P{k + 1}</text>
            {/* Blocks, not quarters: a product has no split of its own here. */}
            {(product ?? empty).map((row, i) => (
              <g key={i} transform={`translate(${(width - row.length * SIZE) / 2} ${i * SIZE})`}>
                {row.map((value, j) => (
                  <g key={j} className={`cell small-cell cell-${value === null ? (k === current ? 'pivot' : 'stale') : term ? 'active' : 'plain'}`} transform={`translate(${j * SIZE} 0)`}>
                    <rect x={1.5} y={1.5} width={SIZE - 3} height={SIZE - 3} rx={6} />
                    {value !== null && <Value x={SIZE / 2} y={SIZE / 2}>{value}</Value>}
                  </g>
                ))}
              </g>
            ))}
            <text className="slot-formula" x={width / 2} y={(n / 2) * SIZE + 15}>{formula(k).replace(/ /g, '').replace('×', '')}</text>
          </g>
        )
      })}
    </g>
  )
}

/** One panel for each call that is still running, the smallest one last. */
export function StrassenView({ frame, frames }: ViewProps<StrassenState>) {
  const { panels } = frame.state
  const places = useMemo(() => arrange(frames[0].state.panels[0].A.length), [frames])
  const content = surround(places.map((place) => place.box))

  return (
    <ZoomPane content={content} target={places[panels.length - 1].box} label="The matrices, their quarters and the seven products">
      {panels.map((panel, depth) => <Call key={depth} panel={panel} {...places[depth]} />)}
    </ZoomPane>
  )
}
