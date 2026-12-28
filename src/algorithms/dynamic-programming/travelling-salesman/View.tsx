import { letter } from '../../../engine/text'
import type { ViewProps } from '../../../engine/types'
import type { Mark } from '../../../views/CellRow'
import { around, layoutGraph } from '../../../views/graph'
import { GraphDrawing } from '../../../views/GraphDrawing'
import { surround } from '../../../views/layout'
import { cellBox, Table, tableBox, type TableShape } from '../../../views/Table'
import { ZoomPane } from '../../../views/ZoomPane'
import { members, type TourState } from './steps'

/** The cities, and the best way for every set of them. */
export function TourView({ frame }: ViewProps<TourState>) {
  const { n, edges, best, tours, set, end, before, way, walk } = frame.state
  const layout = layoutGraph(n, edges)
  const { box, spots } = layout
  // Every set with A in it and at least one more, in the order of the code.
  const sets = best.map((_, S) => S).filter((S) => S > 1 && S % 2)
  const all = sets.at(-1)!
  const height = n > 4 ? 26 : 38
  const rows = sets.length + 1
  const table: TableShape = { x: box.x + box.width + 24, y: box.y + box.height / 2 - 12 - (rows * height) / 2, width: 52, height, lead: 104 }
  const content = surround([box, tableBox(table, rows, n - 1)])
  const closing = frame.tag === 'close'

  const spot = (S: number, j: number) => cellBox(table, closing && S === all ? sets.length : sets.indexOf(S), j - 1)
  const target = set === null || end === null
    ? content
    : surround([around(spots[end]), spot(set, end), ...(before && before.end ? [around(spots[before.end]), spot(before.set, before.end)] : [])])

  const legs = way.slice(1).map((city, i) => edges.findIndex(({ u, v }) => (u === city && v === way[i]) || (v === city && u === way[i])))
  const done = frame.tag === 'done' || frame.tag === 'trace'
  const link = (i: number): Mark => (!legs.includes(i) ? (legs.length ? 'gone' : 'plain') : !done && i === legs.at(-1) ? 'active' : 'done')
  const vertex = (v: number): Mark => (v === end ? 'active' : before?.end === v && v ? 'pivot' : way.includes(v) ? 'done' : 'plain')

  const shortest = Math.min(...tours.filter((t) => t !== null))
  const cell = (row: number, column: number) => {
    const j = column + 1
    if (row === sets.length) {
      const total = tours[j]
      return { value: total ?? '', mark: (total === null ? 'stale' : closing && j === end ? 'active' : total === shortest ? 'pivot' : 'plain') as Mark }
    }
    const S = sets[row]
    if (!((S >> j) & 1)) return null
    const here = S === set && j === end
    const mark: Mark = here ? (closing ? 'pivot' : 'active')
      : before?.set === S && before.end === j ? 'pivot'
        : walk.some((w) => w.set === S && w.end === j) ? 'done' : best[S][j] === null ? 'stale' : 'plain'
    return { value: best[S][j] ?? '', mark }
  }

  return (
    <ZoomPane content={content} target={target} label="The cities, with the best way for every set of them">
      <GraphDrawing layout={layout} weights={edges.map((e) => e.w)} link={link} vertex={(v) => ({ mark: vertex(v) })} />
      <Table
        shape={table}
        corner="ending in"
        columns={spots.slice(1).map((_, i) => letter(i + 1))}
        rows={[...sets.map((S) => members(S, n).map(letter).join(' ')), 'and home']}
        onRows={set === null ? [] : [closing ? sets.length : sets.indexOf(set)]}
        onColumns={end === null ? [] : [end - 1]}
        cell={cell}
      />
    </ZoomPane>
  )
}
