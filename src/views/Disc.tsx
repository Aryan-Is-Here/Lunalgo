import { Value, type Arrival, type Mark } from './CellRow'

export const DISC = 21

/** One node of a tree drawn as a circle. `tag` is a small note beside it, such as its array index. */
export function Disc({ x, y, value, mark, tag, tint, arrival }: {
  x: number
  y: number
  value: string | number
  mark: Mark
  tag?: string | number
  /** One of four fills, for when the color itself is the answer. */
  tint?: number
  arrival?: Omit<Arrival, 'at'>
}) {
  return (
    <g className={tint ? `cell cell-${mark} tint-${tint}` : `cell cell-${mark}`} transform={`translate(${x} ${y})`}>
      <circle r={DISC} />
      <Value arrival={arrival}>{value}</Value>
      {tag !== undefined && <text className="cell-index" x={DISC + 5} y={-DISC + 6}>{tag}</text>}
    </g>
  )
}
