import { letter } from '../../../engine/text'
import type { Frame, ViewProps } from '../../../engine/types'
import type { Mark } from '../../../views/CellRow'
import { layoutGraph } from '../../../views/graph'
import { GraphDrawing } from '../../../views/GraphDrawing'
import type { SearchTree } from '../search'
import { BOARD_RING, SearchView } from '../SearchView'
import type { ColoringState } from './steps'

type State = ColoringState & { tree: SearchTree }

function Board({ frame }: { frame: Frame<State> }) {
  const { n, edges, color, at, trying, clash } = frame.state
  const layout = layoutGraph(n, edges, BOARD_RING)
  const vertex = (v: number) => {
    const c = v === at && trying && frame.tag !== 'remove' ? trying : color[v]
    return { mark: (v === at || v === clash ? 'on' : c ? 'plain' : 'stale') as Mark, tint: c || undefined, tag: c || undefined }
  }
  const link = (i: number): Mark => {
    const { u, v } = edges[i]
    if (at === null || (u !== at && v !== at)) return 'plain'
    const other = u === at ? v : u
    return other === clash ? 'active' : other < at ? 'done' : 'plain'
  }
  return <GraphDrawing layout={layout} link={link} vertex={vertex} />
}

export function ColoringView(props: ViewProps<State>) {
  const { n, edges } = props.frame.state
  return (
    <SearchView
      {...props}
      name="The graph and its colors"
      box={layoutGraph(n, edges, BOARD_RING).box}
      board={(frame) => <Board frame={frame} />}
      level={(depth) => letter(depth - 1)}
    />
  )
}
