import type { Frame, ViewProps } from '../../../engine/types'
import type { Mark } from '../../../views/CellRow'
import { layoutGraph } from '../../../views/graph'
import { GraphDrawing } from '../../../views/GraphDrawing'
import type { SearchTree } from '../search'
import { BOARD_RING, SearchView } from '../SearchView'
import type { CycleState } from './steps'

type State = CycleState & { tree: SearchTree }

function Board({ frame }: { frame: Frame<State> }) {
  const { n, edges, path, at, joined } = frame.state
  const layout = layoutGraph(n, edges, BOARD_RING)
  const last = path.at(-1)!
  const closed = path.length > n
  const legs = path.slice(1).map((v, i) => [path[i], v])
  const same = ({ u, v }: { u: number; v: number }, [a, b]: number[]) => (u === a && v === b) || (u === b && v === a)

  const link = (i: number): Mark => (at !== null && joined && same(edges[i], [last, at]) ? 'active' : legs.some((leg) => same(edges[i], leg)) ? 'done' : 'plain')
  const vertex = (v: number) => {
    const mark: Mark = v === at ? 'active' : v === last && !closed ? 'pivot' : path.includes(v) ? 'done' : 'plain'
    return { mark, tag: path.includes(v) ? path.indexOf(v) + 1 : undefined }
  }
  const [from, to] = [layout.spots[last], layout.spots[at ?? 0]]
  return (
    <>
      {joined === false && <path className="attack" d={`M${from.x} ${from.y}L${to.x} ${to.y}`} />}
      <GraphDrawing layout={layout} link={link} vertex={vertex} />
    </>
  )
}

export function CycleView(props: ViewProps<State>) {
  const { n, edges } = props.frame.state
  return (
    <SearchView
      {...props}
      name="The graph and the path through it"
      box={layoutGraph(n, edges, BOARD_RING).box}
      board={(frame) => <Board frame={frame} />}
      level={(depth) => (depth === n ? 'home' : `stop ${depth + 1}`)}
    />
  )
}
