import { letter } from '../../../engine/text'
import type { ViewProps } from '../../../engine/types'
import type { Mark } from '../../../views/CellRow'
import { around, layoutGraph } from '../../../views/graph'
import { GraphDrawing } from '../../../views/GraphDrawing'
import { surround, type Box } from '../../../views/layout'
import { cellBox, Table, tableBox, type TableShape } from '../../../views/Table'
import { ZoomPane } from '../../../views/ZoomPane'
import { edgeName } from '../../graph'
import type { KruskalState } from './steps'

/** The graph, the list of edges in the order they are tried, and the parent of every vertex. */
export function KruskalView({ frame }: ViewProps<KruskalState>) {
  const { n, drawn, order, sorted, parent, chosen, skipped, looking, roots } = frame.state
  const layout = layoutGraph(n, drawn)
  const { box, spots } = layout
  const list: TableShape = { x: box.x + box.width + 14, y: box.y - 6, width: 56, height: 29, lead: 56 }
  const parents: TableShape = { x: box.x, y: box.y + box.height + 14, width: 46, height: 34, lead: 66 }
  const content = surround([box, tableBox(list, drawn.length, 1), tableBox(parents, 1, n)])

  const mark = (i: number): Mark => {
    if (i === looking) return frame.tag === 'skip' ? 'pivot' : 'active'
    return chosen.includes(i) ? 'done' : skipped.includes(i) ? 'gone' : 'plain'
  }
  const ends = looking === null ? [] : [drawn[looking].u, drawn[looking].v]
  const target: Box = looking === null ? content : surround([...ends.map((v) => around(spots[v])), cellBox(list, order.indexOf(looking), 0)])
  const touched = new Set(chosen.flatMap((i) => [drawn[i].u, drawn[i].v]))

  return (
    <ZoomPane content={content} target={target} label="The graph, its edges by weight, and the groups">
      <GraphDrawing
        layout={layout}
        weights={drawn.map((e) => e.w)}
        link={mark}
        vertex={(v) => ({ mark: ends.includes(v) ? 'active' : touched.has(v) ? 'done' : 'plain' })}
      />
      <Table
        shape={list}
        columns={[sorted ? 'sorted' : 'edges']}
        rows={order.map((i) => edgeName(drawn[i], false))}
        onRows={looking === null ? [] : [order.indexOf(looking)]}
        cell={(row) => ({ value: drawn[order[row]].w, mark: mark(order[row]) })}
      />
      {parent && (
        <Table
          shape={parents}
          columns={parent.map((_, v) => letter(v))}
          rows={['parent']}
          onColumns={ends}
          cell={(_, v) => ({ value: letter(parent[v]), mark: roots.includes(v) ? 'pivot' : ends.includes(v) ? 'active' : 'plain' })}
        />
      )}
    </ZoomPane>
  )
}
