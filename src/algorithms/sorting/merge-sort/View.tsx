import { useMemo } from 'react'
import type { ViewProps } from '../../../engine/types'
import { CELL, CellRow, type Arrival, type Cell, type Mark, type Pointer } from '../../../views/CellRow'
import { layoutTree, surround, type Box } from '../../../views/layout'
import { ZoomPane } from '../../../views/ZoomPane'
import type { Call, MergeSortState } from './steps'

/** Room above a row for its indexes and below it for pointers. */
const ABOVE = 20
const BELOW = 30

const padded = (box: Box): Box => ({ ...box, y: box.y - ABOVE, height: box.height + ABOVE + BELOW })

/** The recursion as a tree: each call shows the slice of the array it is sorting. */
export function MergeSortView({ frame, frames }: ViewProps<MergeSortState>) {
  // Lay out the finished tree once, so boxes never shift as calls appear.
  const boxes = useMemo(
    () => layoutTree(
      frames.at(-1)!.state.calls.map((c) => ({ id: c.id, parent: c.parent, width: c.values.length * CELL })),
      { height: CELL, rowGap: 62, gap: 26 },
    ),
    [frames],
  )
  const content = useMemo(() => padded(surround(boxes.values())), [boxes])

  const { calls, active, merge } = frame.state
  const box = (id: string) => boxes.get(id)!
  const cellBox = (id: string, i: number): Box => {
    const row = box(id)
    return { ...row, x: row.x + Math.min(i * CELL, row.width - CELL), width: CELL }
  }
  const target = padded(
    merge
      ? surround([cellBox(merge.parent, merge.i + merge.j), cellBox(merge.left, merge.i), cellBox(merge.right, merge.j)])
      : box(active),
  )

  const cellsOf = (call: Call): { cells: Cell[]; pointers?: Pointer[]; arrivals?: Arrival[] } => {
    const paint = (mark: (i: number) => Mark) => call.values.map((value, i) => ({ value, mark: mark(i) }))

    if (merge && call.id === merge.parent) {
      const written = merge.i + merge.j
      const arrival = merge.moved && {
        at: written - 1,
        dx: box(merge[merge.moved.from]).x + merge.moved.index * CELL - (box(call.id).x + (written - 1) * CELL),
        dy: box(merge.left).y - box(call.id).y,
        key: written,
      }
      return {
        cells: paint((i) => (i >= written ? 'stale' : i === written - 1 && merge.moved ? 'active' : 'done')),
        pointers: written < call.values.length ? [{ at: written, label: 'k' }] : [],
        arrivals: arrival ? [arrival] : [],
      }
    }
    if (merge && (call.id === merge.left || call.id === merge.right)) {
      const [taken, label] = call.id === merge.left ? [merge.i, 'i'] : [merge.j, 'j']
      return {
        cells: paint((i) => (i < taken ? 'gone' : i === taken && merge.comparing ? 'active' : 'done')),
        pointers: taken < call.values.length ? [{ at: taken, label }] : [],
      }
    }
    if (call.status === 'spent') return { cells: paint(() => 'gone') }
    if (call.status === 'done') return { cells: paint(() => 'done') }
    return { cells: paint(() => (call.id === active ? 'active' : 'plain')) }
  }

  // Once a half is copied out, it is an array of its own that counts from 0.
  const copied = (call: Call) => call.status === 'spent' || call.id === merge?.left || call.id === merge?.right

  return (
    <ZoomPane content={content} target={target} label="Merge sort as a tree of calls">
      {calls.map((call) => {
        if (!call.parent) return null
        const from = box(call.parent)
        const to = box(call.id)
        const [x1, y1, x2, y2] = [from.x + from.width / 2, from.y + CELL + 2, to.x + to.width / 2, to.y - ABOVE]
        return <path key={call.id} className={call.status === 'spent' ? 'edge edge-gone' : 'edge'} d={`M${x1} ${y1}L${x2} ${y2}`} />
      })}
      {calls.map((call) => (
        <CellRow key={call.id} x={box(call.id).x} y={box(call.id).y} firstIndex={copied(call) ? 0 : call.lo} {...cellsOf(call)} />
      ))}
    </ZoomPane>
  )
}
