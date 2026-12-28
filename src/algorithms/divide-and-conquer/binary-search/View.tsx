import type { ViewProps } from '../../../engine/types'
import { BAR, CELL, CellRow, RangeBars, Value, type Mark, type Pointer } from '../../../views/CellRow'
import type { Box } from '../../../views/layout'
import { ZoomPane } from '../../../views/ZoomPane'
import type { SearchState } from './steps'

const TOP = 84
const BARS = CELL + 42

export function BinarySearchView({ frame, frames }: ViewProps<SearchState>) {
  const { a, target, lo, hi, mid, found, calls } = frame.state
  const width = a.length * CELL
  const rows = frames.at(-1)!.state.calls.length
  const content: Box = { x: -10, y: -TOP, width: width + 20, height: TOP + BARS + rows * BAR }
  const from = Math.min(Math.max(0, lo), a.length - 1)
  const focus: Box = lo <= hi
    ? { x: from * CELL, y: -TOP, width: (hi - from + 1) * CELL, height: TOP + BARS }
    : { x: Math.max(0, from - 1) * CELL, y: -TOP, width: CELL * 2, height: TOP + BARS }

  const mark = (i: number): Mark => {
    if (i === mid) return found ? 'done' : 'active'
    return i < lo || i > hi ? 'gone' : 'plain'
  }
  const pointers: Pointer[] = [{ at: lo, label: 'lo' }, ...(mid === null ? [] : [{ at: mid, label: 'mid' }]), { at: hi, label: 'hi' }]
    .filter((p) => p.at >= 0 && p.at < a.length)

  return (
    <ZoomPane content={content} target={focus} label="The sorted list, with the part still being searched as bars below it">
      <g transform={`translate(${width / 2} ${-TOP + 4})`}>
        <text className="row-label" x={-4} y={CELL / 2} dy="0.34em">target</text>
        <g className={`cell cell-${found ? 'done' : 'pivot'}`} transform="translate(8 0)">
          <rect x={2} y={2} width={CELL - 4} height={CELL - 4} rx={8} />
          <Value x={CELL / 2} y={CELL / 2}>{target}</Value>
        </g>
      </g>
      <RangeBars bars={calls} y={BARS} />
      <CellRow x={0} y={0} firstIndex={0} cells={a.map((value, i) => ({ value, mark: mark(i) }))} pointers={pointers} />
    </ZoomPane>
  )
}
