import { Value, type Arrival, type Mark } from './CellRow'

export const DISC = 21

/** One node of a tree drawn as a circle. `tag` is a small note beside it, such as its array index. */
export function Disc({ x, y, value, mark, tag, arrival }: {
  x: number
  y: number
  value: string | number
  mark: Mark
  tag?: string | number
  arrival?: Omit<Arrival, 'at'>
}) {
  return (
    <g className={`cell cell-${mark}`} transform={`translate(${x} ${y})`}>
      <circle r={DISC} />
      <Value arrival={arrival}>{value}</Value>
      {tag !== undefined && <text className="cell-index" x={DISC + 5} y={-DISC + 6}>{tag}</text>}
    </g>
  )
}
