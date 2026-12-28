import type { ViewProps } from '../../../engine/types'
import { BAR, CELL, CellRow, RangeBars, Span, swapped, type Mark, type Pointer } from '../../../views/CellRow'
import type { Box } from '../../../views/layout'
import { ZoomPane } from '../../../views/ZoomPane'
import type { QuickSortState } from './steps'

const BARS = CELL + 42

export function QuickSortView({ frame, frames }: ViewProps<QuickSortState>) {
  const { a, lo, hi, settled, pivot, i, j, comparing, swap, sides, calls } = frame.state
  const rows = Math.max(...frames.at(-1)!.state.calls.map((call) => call.row)) + 1
  const content: Box = { x: -10, y: -48, width: a.length * CELL + 20, height: 48 + BARS + rows * BAR }
  const from = Math.max(0, Math.min(lo, a.length - 1))
  const target: Box = { x: from * CELL, y: -48, width: Math.max(1, hi - from + 1) * CELL, height: 48 + BARS }

  const mark = (at: number): Mark => {
    if (swap?.includes(at) && !settled[at]) return 'active'
    if (settled[at]) return 'done'
    if (at === pivot) return 'pivot'
    if (comparing && at === j) return 'active'
    return at < lo || at > hi ? 'gone' : 'plain'
  }
  const pointers: Pointer[] = []
  if (pivot !== null) pointers.push({ at: pivot, label: 'pivot' })
  if (i !== null && i >= 0) pointers.push({ at: i, label: 'i' })
  if (j !== null) pointers.push({ at: j, label: 'j' })

  return (
    <ZoomPane content={content} target={target} label="The array, with the calls so far as bars below it">
      <RangeBars bars={calls} y={BARS} />
      {sides.map((side) => <Span key={side.label} {...side} y={-24} />)}
      <CellRow
        x={0}
        y={0}
        firstIndex={0}
        cells={a.map((value, at) => ({ value, mark: mark(at) }))}
        pointers={pointers}
        arrivals={swap ? swapped(...swap, frame.counts.swaps) : []}
      />
    </ZoomPane>
  )
}
