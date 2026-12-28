import { letter } from '../../engine/text'
import type { ViewProps } from '../../engine/types'
import type { Mark } from '../../views/CellRow'
import { around, layoutGraph } from '../../views/graph'
import { GraphDrawing } from '../../views/GraphDrawing'
import { surround } from '../../views/layout'
import { cellBox, Table, tableBox, type TableShape } from '../../views/Table'
import { ZoomPane } from '../../views/ZoomPane'
import type { HeapGraphState } from './heapGraph'

/** The graph, what is known about each vertex, and the heap that decides who is next. */
export function heapGraphView(directed: boolean, keyName: string, label: string) {
  return function HeapGraphView({ frame, frames }: ViewProps<HeapGraphState>) {
    const { n, edges, best, via, heap, done, current, looking, neighbor } = frame.state
    const layout = layoutGraph(n, edges)
    const { box, spots } = layout
    const longest = Math.max(1, ...frames.map((f) => f.state.heap.length))
    const known: TableShape = { x: box.x + box.width + 18, y: box.y + 10, width: 54, height: 34, lead: 28 }
    const queue: TableShape = { x: box.x, y: box.y + box.height + 14, width: 46, height: 34, lead: 52 }
    const content = surround([box, tableBox(known, n, 2), tableBox(queue, 1, longest)])

    const touched = [current, neighbor].filter((v) => v !== null)
    const target = touched.length ? surround([...touched.map((v) => around(spots[v])), ...touched.map((v) => cellBox(known, v, 0))]) : content
    const tree = done.map((v) => via[v])
    const link = (i: number): Mark => {
      if (i === looking) return 'active'
      if (tree.includes(i)) return 'done'
      return via.includes(i) ? 'pivot' : 'plain'
    }
    const vertex = (v: number): Mark => (v === neighbor ? 'pivot' : v === current ? 'active' : done.includes(v) ? 'done' : 'plain')
    const from = (v: number) => {
      const edge = via[v] === null ? null : edges[via[v]]
      return edge ? letter(edge.u === v ? edge.v : edge.u) : '–'
    }

    return (
      <ZoomPane content={content} target={target} label={label}>
        <GraphDrawing layout={layout} weights={edges.map((e) => e.w)} directed={directed} link={link} vertex={(v) => ({ mark: vertex(v), tag: best[v] ?? '∞' })} />
        <Table
          shape={known}
          columns={[keyName, 'from']}
          rows={spots.map((_, v) => letter(v))}
          onRows={touched}
          cell={(v, column) => ({ value: column ? from(v) : best[v] ?? '∞', mark: vertex(v) })}
        />
        <Table
          shape={queue}
          columns={heap.map(({ vertex }) => letter(vertex))}
          rows={['heap']}
          cell={(_, i) => ({ value: heap[i].key, mark: done.includes(heap[i].vertex) ? 'gone' : 'plain' })}
        />
      </ZoomPane>
    )
  }
}
