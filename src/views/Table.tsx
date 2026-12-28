import { Value, type Mark } from './CellRow'
import type { Box } from './layout'

/** Where a table sits and how large its cells are. `lead` is the width of the row names. */
export type TableShape = { x: number; y: number; width: number; height: number; lead: number }
const HEAD = 24

export const cellBox = ({ x, y, width, height, lead }: TableShape, row: number, column: number): Box =>
  ({ x: x + lead + column * width, y: y + HEAD + row * height, width, height })

export const tableBox = ({ x, y, width, height, lead }: TableShape, rows: number, columns: number): Box =>
  ({ x, y, width: lead + columns * width, height: HEAD + rows * height })

/** A grid of cells with names along the top and the left. `null` leaves a gap. */
export function Table({ shape, corner, columns, rows, cell, onRows = [], onColumns = [] }: {
  shape: TableShape
  corner?: string
  columns: (string | number)[]
  rows: (string | number)[]
  cell: (row: number, column: number) => { value: string | number; mark: Mark } | null
  /** Names that matter in this step. */
  onRows?: number[]
  onColumns?: number[]
}) {
  const { x, y, width, height, lead } = shape
  return (
    <g transform={`translate(${x} ${y})`}>
      {corner && <text className="table-head table-lead" x={lead - 9} y={HEAD / 2} dy="0.36em">{corner}</text>}
      {columns.map((name, c) => (
        <text key={c} className={onColumns.includes(c) ? 'table-head table-on' : 'table-head'} x={lead + (c + 0.5) * width} y={HEAD / 2} dy="0.36em">{name}</text>
      ))}
      {rows.map((name, r) => (
        <g key={r} transform={`translate(0 ${HEAD + r * height})`}>
          <text className={onRows.includes(r) ? 'table-head table-lead table-on' : 'table-head table-lead'} x={lead - 9} y={height / 2} dy="0.36em">{name}</text>
          {columns.map((_, c) => {
            const item = cell(r, c)
            return item && (
              <g key={c} className={`cell small-cell cell-${item.mark}`} transform={`translate(${lead + c * width} 0)`}>
                <rect x={1.5} y={1.5} width={width - 3} height={height - 3} rx={6} />
                <Value x={width / 2} y={height / 2}>{item.value}</Value>
              </g>
            )
          })}
        </g>
      ))}
    </g>
  )
}
