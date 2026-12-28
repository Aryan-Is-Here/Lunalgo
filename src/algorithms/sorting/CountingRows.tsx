import type { ViewProps } from '../../engine/types'
import { CELL, CellRow, type Cell, type Mark, type Pointer } from '../../views/CellRow'
import type { Box } from '../../views/layout'
import { ZoomPane } from '../../views/ZoomPane'
import type { CountingState } from './counting'

const ROW = 124

/** Three rows, as in the code: the list, the counters and the output. */
export function CountingRows({ frame, frames }: ViewProps<CountingState>) {
  const { a, count, b, phase, reading, key, spot, digit } = frame.state
  const counters = Math.max(1, ...frames.map((f) => f.state.count?.length ?? 0))
  const digits = digit === null ? 0 : `${Math.max(...a)}`.length

  const show = (value: number): Pick<Cell, 'value' | 'digit'> =>
    digit === null ? { value } : { value: `${value}`.padStart(digits, '0'), digit: digits - 1 - digit }
  const markA = (i: number): Mark => {
    if (phase === 'done') return 'done'
    if (i === reading) return 'active'
    return phase === 'place' && reading !== null && i > reading ? 'gone' : 'plain'
  }
  const markCount = (i: number): Mark => (i === key ? 'active' : phase === 'add' && key !== null && i === key - 1 ? 'pivot' : 'plain')

  const cell = (i: number, row: number): Box => ({ x: i * CELL, y: row * ROW - 22, width: CELL, height: CELL + 50 })
  const width = Math.max(a.length, counters) * CELL
  const content: Box = { x: -74, y: -22, width: width + 84, height: ROW * 2 + CELL + 50 }
  const boxes = [...(reading === null ? [] : [cell(reading, 0)]), ...(key === null ? [] : [cell(key, 1)]), ...(spot === null ? [] : [cell(spot, 2)])]
  const row = { start: 0, count: 1, add: 1, place: 2, copied: 0, done: 0 }[phase]
  const target = boxes.length
    ? {
        x: Math.min(...boxes.map((box) => box.x)),
        y: Math.min(...boxes.map((box) => box.y)),
        width: Math.max(...boxes.map((box) => box.x)) - Math.min(...boxes.map((box) => box.x)) + CELL,
        height: Math.max(...boxes.map((box) => box.y)) - Math.min(...boxes.map((box) => box.y)) + CELL + 50,
      }
    : { x: -74, y: row * ROW - 22, width: 74 + CELL * 3, height: CELL + 50 }

  const name = digit === null ? 'v' : 'd'
  const pointers: Pointer[] = key === null ? [] : [{ at: key, label: name }]
  return (
    <ZoomPane content={content} target={target} label="The list, its counters and the output, in rows">
      <CellRow x={0} y={0} firstIndex={0} label="a" cells={a.map((value, i) => ({ ...show(value), mark: markA(i) }))} pointers={reading === null ? [] : [{ at: reading, label: 'i' }]} />
      {count && <CellRow x={0} y={ROW} firstIndex={0} label="count" cells={count.map((value, i) => ({ value, mark: markCount(i) }))} pointers={pointers} />}
      {b && (
        <CellRow
          x={0}
          y={ROW * 2}
          firstIndex={0}
          label="b"
          cells={b.map((value, i) => (value === null ? { value: '', mark: 'stale' } : { ...show(value), mark: i === spot ? 'active' : 'done' }))}
          arrivals={spot === null || reading === null ? [] : [{ at: spot, dx: (reading - spot) * CELL, dy: -ROW * 2, key: reading }]}
        />
      )}
    </ZoomPane>
  )
}
