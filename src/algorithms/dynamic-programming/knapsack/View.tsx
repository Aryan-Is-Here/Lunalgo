import { letter } from '../../../engine/text'
import type { ViewProps } from '../../../engine/types'
import type { Mark } from '../../../views/CellRow'
import { surround, type Box } from '../../../views/layout'
import { cellBox, Table, tableBox, type TableShape } from '../../../views/Table'
import { ZoomPane } from '../../../views/ZoomPane'
import type { KnapsackState } from './steps'

const table: TableShape = { x: 0, y: 18, width: 46, height: 38, lead: 118 }

/** The table of best values, one row per item and one column per kilo of room. */
export function KnapsackView({ frame }: ViewProps<KnapsackState>) {
  const { items, capacity, best, at, from, walk, packed } = frame.state
  const box = tableBox(table, best.length, capacity + 1)
  const content: Box = { x: -4, y: 0, width: box.width + 8, height: box.height + 24 }
  const same = (cells: [number, number][], r: number, c: number) => cells.some(([row, column]) => row === r && column === c)
  const row = frame.vars.i === null ? null : Number(frame.vars.i)
  const target = at ? surround([at, ...from].map(([r, c]) => cellBox(table, r, c))) : content

  const mark = (r: number, c: number): Mark => {
    if (best[r][c] === null) return 'stale'
    if (at && same([at], r, c)) return 'active'
    if (same(from, r, c)) return 'pivot'
    return same(walk, r, c) || (frame.tag === 'done' && r === best.length - 1 && c === capacity) ? 'done' : 'plain'
  }
  return (
    <ZoomPane content={content} target={target} label="The table of best values, with items down the side and room along the top">
      <text className="table-head" x={table.lead + ((capacity + 1) * table.width) / 2} y={8}>room in the bag</text>
      <Table
        shape={table}
        corner="value/weight"
        columns={best[0].map((_, c) => c)}
        rows={['no items', ...items.map(({ value, weight }, i) => `${packed.includes(i) ? '✓ ' : ''}${letter(i)}  ${value}/${weight}`)]}
        onRows={row === null ? [] : [row]}
        onColumns={at ? [at[1]] : []}
        cell={(r, c) => ({ value: best[r][c] ?? '', mark: mark(r, c) })}
      />
    </ZoomPane>
  )
}
