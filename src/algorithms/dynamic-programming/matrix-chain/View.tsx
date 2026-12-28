import type { ViewProps } from '../../../engine/types'
import { Value, type Mark } from '../../../views/CellRow'
import { surround, type Box } from '../../../views/layout'
import { cellBox, Table, tableBox, type TableShape } from '../../../views/Table'
import { ZoomPane } from '../../../views/ZoomPane'
import type { MatrixChainState } from './steps'

const WIDTH = 78
const TALL = 44
const STEP = 16

/** The chain on top, with its brackets, and the table of costs below. */
export function MatrixChainView({ frame }: ViewProps<MatrixChainState>) {
  const { p, cost, split, at, k, brackets } = frame.state
  const n = p.length - 1
  const top = (n - 1) * STEP + 6
  const table: TableShape = { x: 0, y: top + TALL + 26, width: WIDTH, height: 42, lead: 40 }
  const left = (i: number) => table.lead + (i - 1) * WIDTH
  const box = surround([{ x: 0, y: 0, width: 10, height: 10 }, tableBox(table, n, n)])
  const content: Box = { x: -4, y: -4, width: box.width + 8, height: box.height + 8 }
  const cell = (i: number, j: number) => cellBox(table, i - 1, j - 1)

  const parts = at && k !== null ? [[at[0], k], [k + 1, at[1]]] : []
  const target = at ? surround([cell(...at), ...parts.map(([i, j]) => cell(i, j)), { x: left(at[0]), y: top, width: (at[1] - at[0] + 1) * WIDTH, height: TALL }]) : content

  const markMatrix = (i: number): Mark => {
    if (!at || i < at[0] || i > at[1]) return 'plain'
    return k === null || i <= k ? 'active' : 'pivot'
  }
  const markCell = (i: number, j: number): Mark => {
    if (at && at[0] === i && at[1] === j) return 'active'
    if (parts.some(([x, y]) => x === i && y === j)) return 'pivot'
    if (cost[i][j] === null) return 'stale'
    return brackets.some(([x, y]) => x === i && y === j) ? 'done' : 'plain'
  }
  // The widest bracket goes on top.
  const height = (i: number, j: number) => top - 8 - brackets.filter(([x, y]) => (x !== i || y !== j) && x >= i && y <= j).reduce((most, [x, y]) => Math.max(most, y - x), 0) * STEP

  return (
    <ZoomPane content={content} target={target} label="The matrices in a row, with the table of costs below">
      {Array.from({ length: n }, (_, at0) => at0 + 1).map((i) => (
        <g key={i} className={`cell small-cell cell-${markMatrix(i)}`} transform={`translate(${left(i)} ${top})`}>
          <rect x={3} y={2} width={WIDTH - 6} height={TALL - 4} rx={8} />
          <Value x={WIDTH / 2} y={TALL / 2 - 8}>{`A${i}`}</Value>
          <text className="cell-value matrix-size" x={WIDTH / 2} y={TALL / 2 + 10} dy="0.36em">{p[i - 1]}×{p[i]}</text>
        </g>
      ))}
      {brackets.map(([i, j]) => (
        <g key={`${i}-${j}`} className="span"><path d={`M${left(i) + 6} ${height(i, j) + 7}V${height(i, j)}H${left(j) + WIDTH - 6}V${height(i, j) + 7}`} /></g>
      ))}
      <Table
        shape={table}
        columns={cost.slice(1).map((_, j) => `A${j + 1}`)}
        rows={cost.slice(1).map((_, i) => `A${i + 1}`)}
        onRows={at ? [at[0] - 1] : []}
        onColumns={at ? [at[1] - 1] : []}
        cell={(row, column) => (column < row ? null : { value: cost[row + 1][column + 1] ?? '', mark: markCell(row + 1, column + 1) })}
      />
      {split.flatMap((line, i) => line.map((cut, j) => cut !== null && (
        <text key={`${i}-${j}`} className={`cut-note cut-note-${markCell(i, j)}`} x={cell(i, j).x + 8} y={cell(i, j).y + 13}>k={cut}</text>
      )))}
    </ZoomPane>
  )
}
