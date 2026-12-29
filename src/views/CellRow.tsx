import type { CSSProperties } from 'react'

export const CELL = 46

/**
 * plain: not settled. active: part of this step. done: settled.
 * pivot: what the others are compared with.
 * stale: about to be overwritten. gone: already moved elsewhere.
 * on: part of this step, but its fill means something else.
 */
export type Mark = 'plain' | 'active' | 'done' | 'pivot' | 'stale' | 'gone' | 'on'
export type Cell = {
  value: string | number
  mark: Mark
  /** The one character of the value that matters now, as in radix sort. */
  digit?: number
}
export type Pointer = { at: number; label: string }
/** Slides one value in from where it was, given as an offset. */
export type Arrival = { at: number; dx: number; dy: number; key: string | number }

/** Both halves of a swap, sliding past each other. */
export const swapped = (x: number, y: number, key: string | number): Arrival[] =>
  x === y ? [] : [{ at: x, dx: (y - x) * CELL, dy: 0, key }, { at: y, dx: (x - y) * CELL, dy: 0, key }]

export function Value({ children, x = 0, y = 0, digit, arrival }: {
  children: string | number
  x?: number
  y?: number
  digit?: number
  arrival?: Omit<Arrival, 'at'>
}) {
  const text = `${children}`
  return (
    <text
      key={arrival ? arrival.key : 'still'}
      className={arrival ? 'cell-value arrives' : 'cell-value'}
      style={arrival ? ({ '--dx': `${arrival.dx}px`, '--dy': `${arrival.dy}px` } as CSSProperties) : undefined}
      x={x}
      y={y}
      dy="0.36em"
    >
      {digit === undefined
        ? text
        : [...text].map((character, i) => <tspan key={i} className={i === digit ? 'digit-on' : 'digit'}>{character}</tspan>)}
    </text>
  )
}

/** Pointers at the same cell share one arrow. */
function gather(pointers: Pointer[]) {
  const by = new Map<number, string[]>()
  for (const { at, label } of pointers) by.set(at, [...(by.get(at) ?? []), label])
  return [...by].map(([at, labels]) => ({ at, label: labels.join(', ') }))
}

/** A run of array cells with their indexes above and named pointers below. */
export function CellRow({ x, y, cells, firstIndex, pointers = [], arrivals = [], label }: {
  x: number
  y: number
  cells: Cell[]
  firstIndex: number
  pointers?: Pointer[]
  arrivals?: Arrival[]
  /** The array's name in the code, on its left. */
  label?: string
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {label && <text className="row-label" x={-12} y={CELL / 2} dy="0.34em">{label}</text>}
      {cells.map((cell, i) => (
        <g key={i} className={`cell cell-${cell.mark}`} transform={`translate(${i * CELL} 0)`}>
          <text className="cell-index" x={CELL / 2} y={-7}>{firstIndex + i}</text>
          <rect x={2} y={2} width={CELL - 4} height={CELL - 4} rx={8} />
        </g>
      ))}
      {/* Values sit above every box, so a sliding one is never covered. */}
      {cells.map((cell, i) => (
        <g key={i} className={`cell cell-${cell.mark}`} transform={`translate(${i * CELL} 0)`}>
          <Value x={CELL / 2} y={CELL / 2} digit={cell.digit} arrival={arrivals.find((a) => a.at === i)}>{cell.value}</Value>
        </g>
      ))}
      {gather(pointers).map((p) => (
        <g key={p.label} className="pointer" transform={`translate(${p.at * CELL + CELL / 2} ${CELL + 3})`}>
          <path d="M0 0 6 9H-6Z" />
          <text y={24}>{p.label}</text>
        </g>
      ))}
    </g>
  )
}

/** A labeled bracket over cells `from` to `to` of a row at `y`. */
export function Span({ from, to, y, label }: { from: number; to: number; y: number; label: string }) {
  const [x1, x2] = [from * CELL + 5, (to + 1) * CELL - 5]
  return (
    <g className="span" transform={`translate(0 ${y})`}>
      <path d={`M${x1} 6V0H${x2}V6`} />
      <text x={(x1 + x2) / 2} y={-6}>{label}</text>
    </g>
  )
}

export const BAR = 26

/**
 * The calls so far as bars under the array, one row per depth. Each bar covers
 * the cells its call works on, so lopsided splits are easy to see.
 */
export type RangeBar = { lo: number; hi: number; row: number; mark: 'open' | 'active' | 'done'; at: number | null }
export function RangeBars({ bars, y }: { bars: RangeBar[]; y: number }) {
  return bars.filter((bar) => bar.lo <= bar.hi).map((bar) => (
    <g key={`${bar.lo}-${bar.hi}-${bar.row}`} className={`bar bar-${bar.mark}`} transform={`translate(0 ${y + bar.row * BAR})`}>
      <rect x={bar.lo * CELL + 3} width={(bar.hi - bar.lo + 1) * CELL - 6} height={BAR - 8} rx={6} />
      {bar.at !== null && <circle cx={(bar.at + 0.5) * CELL} cy={(BAR - 8) / 2} r={5} />}
    </g>
  ))
}
