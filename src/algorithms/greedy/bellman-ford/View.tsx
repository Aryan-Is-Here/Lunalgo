import { letter } from '../../../engine/text'
import type { ViewProps } from '../../../engine/types'
import type { Mark } from '../../../views/CellRow'
import { around, layoutGraph } from '../../../views/graph'
import { GraphDrawing } from '../../../views/GraphDrawing'
import { surround } from '../../../views/layout'
import { cellBox, Table, tableBox, type TableShape } from '../../../views/Table'
import { ZoomPane } from '../../../views/ZoomPane'
import type { BellmanFordState } from './steps'

/** The graph, and the distances after every round side by side. */
export function BellmanFordView({ frame, frames }: ViewProps<BellmanFordState>) {
  const { n, edges, history, via, looking, improved, cycle, finished } = frame.state
  const layout = layoutGraph(n, edges)
  const { box, spots } = layout
  const rounds = frames.at(-1)!.state.history.length
  const table: TableShape = { x: box.x + box.width + 18, y: box.y + 34, width: 50, height: 36, lead: 28 }
  const content = surround([box, { ...tableBox(table, n, rounds), y: table.y - 24 }])
  const now = history.length - 1
  const edge = looking === null ? null : edges[looking]
  const target = edge ? surround([around(spots[edge.u]), around(spots[edge.v]), cellBox(table, edge.u, now), cellBox(table, edge.v, now)]) : content

  const link = (i: number): Mark => {
    if (i === looking || cycle.includes(i)) return 'active'
    return !cycle.length && via.includes(i) ? 'done' : 'plain'
  }
  const inCycle = cycle.map((i) => edges[i].u)
  const vertex = (v: number): Mark => {
    if (inCycle.includes(v) || v === edge?.v) return 'active'
    if (v === edge?.u) return 'pivot'
    return finished && history[now][v] !== null ? 'done' : 'plain'
  }

  return (
    <ZoomPane content={content} target={target} label="The graph, with the distances after every round">
      <GraphDrawing layout={layout} weights={edges.map((e) => e.w)} directed link={link} vertex={(v) => ({ mark: vertex(v), tag: history[now][v] ?? '∞' })} />
      <text className="note" x={table.x + table.lead} y={table.y - 10}>distance after round</text>
      <Table
        shape={table}
        columns={history.map((_, round) => round)}
        rows={spots.map((_, v) => letter(v))}
        onRows={edge ? [edge.u, edge.v] : []}
        onColumns={[now]}
        cell={(v, round) => {
          const value = history[round][v] ?? '∞'
          if (round < now) return { value, mark: 'gone' }
          return { value, mark: improved === v ? 'active' : vertex(v) }
        }}
      />
    </ZoomPane>
  )
}
