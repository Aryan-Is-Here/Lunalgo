import type { Frame, ViewProps } from '../../../engine/types'
import type { Mark } from '../../../views/CellRow'
import { around, type Spot } from '../../../views/graph'
import { surround, type Box } from '../../../views/layout'
import { useGlide } from '../../../views/useGlide'
import { ZoomPane } from '../../../views/ZoomPane'
import { HeapTrees, LEVEL, NODE, placeTree, SLOT } from '../HeapTrees'
import type { BinomialState, Row } from './steps'

const names: Row[] = ['heap', 'new', 'result']
const GAP = 14
const ROW_GAP = 26

/** Each row with its trees, including the carried one, which waits in the result at the next order. */
const treesOf = ({ rows, carry, order }: BinomialState) =>
  names.flatMap((row) => {
    const trees = (rows[row] ?? []).flatMap((id, k) => (id === null ? [] : [{ row, id, k }]))
    return row === 'result' && carry !== null ? [...trees, { row, id: carry, k: waiting(order, rows) }] : trees
  })
/** The place already has a digit once it was written, so the carried tree belongs to the next one. */
const waiting = (order: number | null, rows: BinomialState['rows']) => (order === null ? 0 : Math.max(order, rows.result?.length ?? 0))

type Shape = { right: number[]; width: number[]; top: Map<Row, number>; content: Box }
const shapes = new WeakMap<Frame<BinomialState>[], Shape>()

/** Columns and rows keep their size for the whole run, as in a sum on paper. */
function shapeOf(frames: Frame<BinomialState>[]): Shape {
  const known = shapes.get(frames)
  if (known) return known
  const width: number[] = [SLOT]
  const levels = new Map<Row, number>()
  for (const { state } of frames) {
    const by = new Map(state.nodes.map((node) => [node.id, node]))
    for (const row of names) if (state.rows[row]) levels.set(row, Math.max(1, levels.get(row) ?? 1))
    for (const { row, id, k } of treesOf(state)) {
      const tree = placeTree(id, by)
      width[k] = Math.max(width[k] ?? 0, tree.width)
      levels.set(row, Math.max(levels.get(row)!, tree.levels))
    }
  }
  const right: number[] = []
  let x = 0
  for (let k = 0; k < width.length; k++) {
    width[k] ??= SLOT
    right.push(x)
    x -= width[k] + GAP
  }
  const top = new Map<Row, number>()
  let y = 0
  for (const row of names) {
    if (!levels.has(row)) continue
    top.set(row, y)
    y += (levels.get(row)! - 1) * LEVEL + NODE * 2 + ROW_GAP
  }
  const shape = { right, width, top, content: { x: x - 58, y: -66, width: -x + 66, height: y - ROW_GAP - NODE + 74 } }
  shapes.set(frames, shape)
  return shape
}

export function BinomialView({ frame, frames }: ViewProps<BinomialState>) {
  const { nodes, rows, carry, order, at, touched } = frame.state
  const { right, width, top, content } = shapeOf(frames)
  const by = new Map(nodes.map((node) => [node.id, node]))
  const goal = new Map<number, Spot>()
  for (const { row, id, k } of treesOf(frame.state)) {
    const tree = placeTree(id, by)
    const left = right[k] - (width[k] + tree.width) / 2
    for (const [node, spot] of tree.spots) goal.set(node, { x: left + spot.x, y: top.get(row)! + spot.y })
  }
  const spots = useGlide(goal)
  const focus = [...(at === null ? [] : [at]), ...touched].filter((id) => goal.has(id))
  const target = focus.length ? surround(focus.map((id) => around(goal.get(id)!))) : content
  const mark = (id: number): Mark => (id === at ? 'active' : touched.includes(id) ? 'pivot' : 'plain')

  return (
    <ZoomPane content={content} target={target} label="The binomial heap">
      {order !== null && right[order] !== undefined && (
        <rect className="column-on" x={right[order] - width[order] - GAP / 2} y={content.y + 2} width={width[order] + GAP} height={content.height - 4} rx={10} />
      )}
      {right.map((x, k) => (
        <text key={k} className="role order" x={x - width[k] / 2} y={-44}>{k}</text>
      ))}
      <text className="row-label" x={content.x + 50} y={-44}>order</text>
      {names.filter((row) => rows[row]).map((row) => (
        <text key={row} className="row-label" x={content.x + 50} y={top.get(row)!} dy="0.34em">{row}</text>
      ))}
      <HeapTrees nodes={nodes} spots={spots} look={({ id }) => ({ mark: mark(id), tag: id === carry ? 'carry' : undefined })} />
    </ZoomPane>
  )
}
