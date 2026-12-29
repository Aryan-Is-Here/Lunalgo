import type { Frame, ViewProps } from '../../../engine/types'
import type { Mark } from '../../../views/CellRow'
import type { Spot } from '../../../views/graph'
import { layoutTree, surround, type Box } from '../../../views/layout'
import { useGlide } from '../../../views/useGlide'
import { ZoomPane } from '../../../views/ZoomPane'
import type { BTreeState } from './steps'

const KEY = 36
const HEIGHT = 42
const PAD = 5
const TOP = -58

const widthOf = (keys: number[]) => Math.max(1, keys.length) * KEY + PAD * 2

function layout({ nodes }: BTreeState) {
  const parent = new Map(nodes.flatMap(({ id, kids }) => kids.map((kid) => [kid, id] as const)))
  // Parents come before their kids in the list, and kids are in order.
  return layoutTree(
    nodes.map(({ id, keys }) => ({ id: `${id}`, parent: parent.has(id) ? `${parent.get(id)}` : null, width: widthOf(keys) })),
    { height: HEIGHT, rowGap: 44, gap: 16 },
  )
}

const contents = new WeakMap<Frame<BTreeState>[], Box>()
function contentOf(frames: Frame<BTreeState>[]) {
  let box = contents.get(frames)
  if (!box) {
    const { x, y, width, height } = surround(frames.flatMap(({ state }) => [...layout(state).values()]))
    contents.set(frames, (box = { x: x - 6, y: TOP - 24, width: width + 12, height: height - y - TOP + 34 }))
  }
  return box
}

export function BTreeView({ frame, frames }: ViewProps<BTreeState>) {
  const { nodes, at, touched, marked, key } = frame.state
  const boxes = layout(frame.state)
  const content = contentOf(frames)
  const spots = useGlide(new Map<number, Spot>(nodes.map(({ id }) => [id, boxes.get(`${id}`)!])))

  const focus = [...(at === null ? [] : [at]), ...touched].map((id) => boxes.get(`${id}`)!).filter(Boolean)
  const target = focus.length ? surround(focus.map(({ x, y, width, height }) => ({ x: x - 12, y: y - 14, width: width + 24, height: height + 28 }))) : content
  const deleting = 'merges' in frame.counts
  // Moved keys stand out from the ones that are only compared.
  const moved = !['choose', 'look'].includes(frame.tag)
  const mark = (k: number): Mark => (k === key || (moved && marked.includes(k)) ? 'active' : marked.includes(k) ? 'pivot' : 'plain')

  return (
    <ZoomPane content={content} target={target} label="The B-tree">
      {nodes.flatMap(({ id, kids }) => kids.map((kid, i) => {
        const [from, to] = [spots.get(id)!, spots.get(kid)!]
        const width = widthOf(nodes.find((node) => node.id === kid)!.keys)
        return <path key={kid} className="edge" d={`M${from.x + PAD + i * KEY} ${from.y + HEIGHT - 2}L${to.x + width / 2} ${to.y}`} />
      }))}
      {nodes.map(({ id, keys }) => {
        const { x, y } = spots.get(id)!
        return (
          <g key={id} className={`page${id === at ? ' page-on' : touched.includes(id) ? ' page-near' : ''}`} transform={`translate(${x} ${y})`}>
            <rect className="page-box" width={widthOf(keys)} height={HEIGHT} rx={10} />
            {keys.map((k, i) => (
              <g key={k} className={`cell small-cell cell-${mark(k)}`} transform={`translate(${PAD + i * KEY} 0)`}>
                <rect x={2} y={6} width={KEY - 4} height={HEIGHT - 12} rx={6} />
                <text className="cell-value" x={KEY / 2} y={HEIGHT / 2} dy="0.36em">{k}</text>
              </g>
            ))}
          </g>
        )
      })}
      {key !== null && (
        <g className="cell small-cell cell-active" transform={`translate(0 ${TOP})`}>
          <text className="row-label" x={-26} dy="0.34em">{deleting ? 'delete' : 'insert'}</text>
          <rect x={-KEY / 2 + 2} y={-15} width={KEY - 4} height={30} rx={6} />
          <text className="cell-value" dy="0.36em">{key}</text>
        </g>
      )}
    </ZoomPane>
  )
}
