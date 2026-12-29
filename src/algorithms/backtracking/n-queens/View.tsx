import type { Frame, ViewProps } from '../../../engine/types'
import type { SearchTree } from '../search'
import { SearchView } from '../SearchView'
import type { QueensState } from './steps'

const SIZE = 44
const EDGE = 22
type State = QueensState & { tree: SearchTree }

const middle = (i: number) => (i + 0.5) * SIZE

function Queen({ row, col, look }: { row: number; col: number; look: string }) {
  return (
    <path
      className={look}
      transform={`translate(${middle(col)} ${middle(row)})`}
      d="M-13 12V7L-16 -7L-7 0L0 -13L7 0L16 -7L13 7V12Z"
      strokeLinejoin="round"
    />
  )
}

function Board({ frame }: { frame: Frame<State> }) {
  const { n, queen, at, attackers } = frame.state
  const side = Array.from({ length: n }, (_, i) => i)
  const placed = at !== null && queen[at[0]] === at[1]
  return (
    <>
      {side.map((i) => (
        <g key={i}>
          <text className={at?.[1] === i ? 'table-head table-on' : 'table-head'} x={middle(i)} y={-9}>{i}</text>
          <text className={at?.[0] === i ? 'table-head table-lead table-on' : 'table-head table-lead'} x={-8} y={middle(i)} dy="0.36em">{i}</text>
        </g>
      ))}
      {side.flatMap((r) => side.map((c) => (
        <g key={`${r} ${c}`} className={`square square-${at?.[0] === r && at[1] === c ? 'active' : (r + c) % 2 ? 'dark' : 'light'}`}>
          <rect x={c * SIZE} y={r * SIZE} width={SIZE} height={SIZE} />
        </g>
      )))}
      <rect className="board-frame" width={n * SIZE} height={n * SIZE} rx={4} />
      {at && attackers.map((r) => <path key={r} className="attack" d={`M${middle(queen[r])} ${middle(r)}L${middle(at[1])} ${middle(at[0])}`} />)}
      {queen.map((c, r) => <Queen key={r} row={r} col={c} look={attackers.includes(r) ? 'queen-pivot' : placed && r === at[0] ? 'queen queen-on' : 'queen'} />)}
    </>
  )
}

export function QueensView(props: ViewProps<State>) {
  const size = props.frame.state.n * SIZE
  return (
    <SearchView
      {...props}
      name="The board"
      box={{ x: -EDGE, y: -EDGE, width: size + EDGE + 4, height: size + EDGE + 4 }}
      board={(frame) => <Board frame={frame} />}
      level={(depth) => `row ${depth - 1}`}
    />
  )
}
