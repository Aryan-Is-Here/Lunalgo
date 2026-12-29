import { useMemo } from 'react'
import type { Frame, ViewProps } from '../../../engine/types'
import type { Mark } from '../../../views/CellRow'
import type { SearchTree } from '../search'
import { SearchView } from '../SearchView'
import { boxOf } from './input'
import type { SudokuState } from './steps'

const SIZE = 40
const EDGE = 22
type State = SudokuState & { tree: SearchTree }

function Board({ frame, given }: { frame: Frame<State>; given: string }) {
  const { size, cells, at, digit, clash } = frame.state
  const box = boxOf(size)
  const side = Array.from({ length: size }, (_, i) => i)
  const middle = (i: number) => (i + 0.5) * SIZE
  const [row, column] = at === null ? [-1, -1] : [Math.floor(at / size), at % size]
  const mark = (i: number): Mark => (i === at ? 'active' : i === clash ? 'pivot' : given[i] !== '0' ? 'plain' : cells[i] === '0' ? 'stale' : 'done')
  return (
    <>
      {side.map((i) => (
        <g key={i}>
          <text className={column === i ? 'table-head table-on' : 'table-head'} x={middle(i)} y={-9}>{i}</text>
          <text className={row === i ? 'table-head table-lead table-on' : 'table-head table-lead'} x={-8} y={middle(i)} dy="0.36em">{i}</text>
        </g>
      ))}
      {[...cells].map((x, i) => (
        <g key={i} className={`cell cell-${mark(i)}`} transform={`translate(${(i % size) * SIZE} ${Math.floor(i / size) * SIZE})`}>
          <rect x={2.5} y={2.5} width={SIZE - 5} height={SIZE - 5} rx={6} />
          <text className={given[i] !== '0' ? 'cell-value given' : 'cell-value'} x={SIZE / 2} y={SIZE / 2} dy="0.36em">{x !== '0' ? x : i === at && frame.tag !== 'remove' ? digit ?? '?' : ''}</text>
        </g>
      ))}
      {side.slice(1).filter((i) => i % box === 0).map((i) => <path key={i} className="board-frame" d={`M${i * SIZE} 0V${size * SIZE}M0 ${i * SIZE}H${size * SIZE}`} />)}
      <rect className="board-frame" width={size * SIZE} height={size * SIZE} rx={6} />
    </>
  )
}

export function SudokuView(props: ViewProps<State>) {
  const { size } = props.frame.state
  const given = props.frames[0].state.cells
  const empty = useMemo(() => [...given].flatMap((x, i) => (x === '0' ? [i] : [])), [given])
  return (
    <SearchView
      {...props}
      name="The grid"
      box={{ x: -EDGE, y: -EDGE, width: size * SIZE + EDGE + 3, height: size * SIZE + EDGE + 3 }}
      board={(frame) => <Board frame={frame} given={given} />}
      level={(depth) => `r${Math.floor(empty[depth - 1] / size)} c${empty[depth - 1] % size}`}
    />
  )
}
