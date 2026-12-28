import { letter } from '../../../engine/text'
import type { ViewProps } from '../../../engine/types'
import type { Mark } from '../../../views/CellRow'
import { around, layoutGraph } from '../../../views/graph'
import { GraphDrawing } from '../../../views/GraphDrawing'
import { surround } from '../../../views/layout'
import { cellBox, Table, tableBox, type TableShape } from '../../../views/Table'
import { ZoomPane } from '../../../views/ZoomPane'
import type { FloydWarshallState } from './steps'

/** The graph, and the table of distances between all pairs. */
export function FloydWarshallView({ frame }: ViewProps<FloydWarshallState>) {
  const { n, edges, d, k, i, j, way } = frame.state
  const layout = layoutGraph(n, edges)
  const { box, spots } = layout
  const table: TableShape = { x: box.x + box.width + 18, y: box.y + box.height / 2 - 12 - n * 23, width: 54, height: 46, lead: 28 }
  const content = surround([box, tableBox(table, n, n)])
  const cells = i === null || k === null ? [] : j === null ? [[i, k]] : [[i, j], [i, k], [k, j]]
  const target = cells.length ? surround([...[i, j, k].filter((v) => v !== null).map((v) => around(spots[v])), ...cells.map(([r, c]) => cellBox(table, r, c))]) : content

  const vertex = (v: number): Mark => (v === k ? 'pivot' : v === i || v === j ? 'active' : frame.tag === 'done' ? 'done' : 'plain')
  const cell = (r: number, c: number): Mark => {
    if (r === i && c === j) return 'active'
    if (cells.some(([x, y]) => x === r && y === c)) return 'pivot'
    if (frame.tag === 'done') return d[r][c] === null ? 'gone' : 'done'
    return k !== null && (r === k || c === k) ? 'stale' : 'plain'
  }
  return (
    <ZoomPane content={content} target={target} label="The graph, with the distances between all pairs">
      <GraphDrawing layout={layout} weights={edges.map((e) => e.w)} directed link={(e) => (way.includes(e) ? 'active' : 'plain')} vertex={(v) => ({ mark: vertex(v) })} />
      <Table
        shape={table}
        columns={spots.map((_, v) => letter(v))}
        rows={spots.map((_, v) => letter(v))}
        onRows={[i, k].filter((v) => v !== null)}
        onColumns={[j, k].filter((v) => v !== null)}
        cell={(r, c) => ({ value: d[r][c] ?? '∞', mark: cell(r, c) })}
      />
    </ZoomPane>
  )
}
