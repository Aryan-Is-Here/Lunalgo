import type { ViewProps } from '../../../engine/types'
import { CELL, CellRow, Value, type Mark } from '../../../views/CellRow'
import type { Box } from '../../../views/layout'
import { ZoomPane } from '../../../views/ZoomPane'
import { bucketRange, type BucketSortState, type Slot } from './steps'

const STEP = CELL + 12
const TOP = 104

/** The list on top, and one bucket per item below it. */
export function BucketSortView({ frame, frames }: ViewProps<BucketSortState>) {
  const { a, phase, moved, buckets, active, key, comparing, slides } = frame.state
  const n = a.length
  const depth = Math.max(...frames.at(-1)!.state.buckets!.map((items) => items.length))
  const width = n * STEP
  const left = (width - n * CELL) / 2

  const place = ({ bucket, at }: Slot) =>
    bucket === null ? { x: left + at * CELL, y: 0 } : { x: bucket * STEP + 6, y: TOP + at * CELL }
  const slideTo = (bucket: number | null, at: number) => {
    const slide = slides.find((s) => s.to.bucket === bucket && s.to.at === at)
    if (!slide) return undefined
    const [from, to] = [place(slide.from), place(slide.to)]
    return { at, dx: from.x - to.x, dy: from.y - to.y, key: `${bucket}-${moved}-${frame.counts.shifts}` }
  }

  const content: Box = { x: -6, y: -20, width: width + 12, height: TOP + depth * CELL + 34 }
  const inList = slides.map((s) => (s.from.bucket === null ? s.from : s.to)).find((s) => s.bucket === null)
  const column: Box = { x: (active ?? 0) * STEP, y: TOP - 24, width: STEP, height: depth * CELL + 36 }
  const target: Box = inList
    ? {
        x: Math.min(place(inList).x, column.x),
        y: -20,
        width: Math.max(place(inList).x + CELL, column.x + STEP) - Math.min(place(inList).x, column.x),
        height: TOP + depth * CELL + 34,
      }
    : active === null ? { x: left, y: -20, width: n * CELL, height: CELL + 40 } : column

  const markList = (i: number): Mark => {
    if (phase === 'scatter') return i < moved ? 'gone' : 'plain'
    return i >= moved ? 'gone' : inList?.at === i ? 'active' : 'done'
  }
  const markItem = (bucket: number, at: number): Mark => {
    if (bucket !== active) return phase === 'done' || (phase === 'gather' && active !== null && bucket < active) ? 'gone' : 'plain'
    if (frame.tag === 'gather') return at <= slides[0].from.at ? 'gone' : 'done'
    if (at === key) return 'pivot'
    return at === comparing || slides.some((s) => s.to.bucket === bucket && s.to.at === at) ? 'active' : 'plain'
  }
  const arrival = inList && phase === 'gather' ? slideTo(null, inList.at) : undefined

  return (
    <ZoomPane content={content} target={target} label="The list, with its buckets below">
      {buckets!.map((items, bucket) => {
        const [low, high] = bucketRange(bucket, n)
        return (
          <g key={bucket}>
            <g className={`cell cell-${bucket === active ? 'active' : 'plain'}`}>
              <text className="cell-index" x={bucket * STEP + STEP / 2} y={TOP - 10}>{low === high ? low : `${low}–${high}`}</text>
              <path className="bucket" d={`M${bucket * STEP + 3} ${TOP - 2}V${TOP + depth * CELL + 4}H${(bucket + 1) * STEP - 3}V${TOP - 2}`} />
              <text className="cell-index" x={bucket * STEP + STEP / 2} y={TOP + depth * CELL + 20}>{bucket}</text>
            </g>
            {items.map((value, at) => (
              <g key={at} className={`cell cell-${markItem(bucket, at)}`} transform={`translate(${place({ bucket, at }).x} ${place({ bucket, at }).y})`}>
                <rect x={2} y={2} width={CELL - 4} height={CELL - 4} rx={8} />
                <Value x={CELL / 2} y={CELL / 2} arrival={slideTo(bucket, at)}>{value}</Value>
              </g>
            ))}
          </g>
        )
      })}
      <CellRow x={left} y={0} firstIndex={0} cells={a.map((value, i) => ({ value, mark: markList(i) }))} arrivals={arrival ? [arrival] : []} />
    </ZoomPane>
  )
}
