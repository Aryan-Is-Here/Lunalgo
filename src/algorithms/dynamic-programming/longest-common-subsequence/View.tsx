import type { ViewProps } from '../../../engine/types'
import type { Mark } from '../../../views/CellRow'
import { surround, type Box } from '../../../views/layout'
import { cellBox, Table, tableBox, type TableShape } from '../../../views/Table'
import { ZoomPane } from '../../../views/ZoomPane'
import type { LcsState } from './steps'

const table: TableShape = { x: 0, y: 0, width: 46, height: 38, lead: 34 }

/** The first word down the side, the second along the top. */
export function LcsView({ frame }: ViewProps<LcsState>) {
  const { a, b, length, at, from, walk, kept, shared } = frame.state
  const box = tableBox(table, length.length, length[0].length)
  const content: Box = { x: -4, y: -4, width: box.width + 130, height: box.height + 8 }
  const target = at ? surround([at, ...from].map(([r, c]) => cellBox(table, r, c))) : content
  const same = (cells: [number, number][], r: number, c: number) => cells.some(([row, column]) => row === r && column === c)

  const mark = (r: number, c: number): Mark => {
    if (length[r][c] === null) return 'stale'
    if (at && same([at], r, c)) return 'active'
    if (same(from, r, c)) return 'pivot'
    if (same(kept, r, c)) return 'done'
    return walk.length && !same(walk, r, c) ? 'gone' : 'plain'
  }
  // Letters stay marked once they are part of the answer.
  const on = (axis: 0 | 1) => [...(at ? [at[axis]] : []), ...kept.map((cell) => cell[axis])]

  return (
    <ZoomPane content={content} target={target} label="The table of match lengths, with one word on each side">
      <Table shape={table} columns={['', ...b]} rows={['', ...a]} onRows={on(0)} onColumns={on(1)} cell={(r, c) => ({ value: length[r][c] ?? '', mark: mark(r, c) })} />
      {walk.length > 0 && (
        <g transform={`translate(${box.width + 18} ${box.height / 2})`}>
          <text className="note" y={-14}>in common</text>
          <text className="answer" y={16}>{shared || '–'}</text>
        </g>
      )}
    </ZoomPane>
  )
}
