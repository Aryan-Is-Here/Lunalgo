import type { CSSProperties } from 'react'

export const CELL = 46

/**
 * plain: not settled. active: part of this step. done: settled.
 * stale: about to be overwritten. gone: already moved elsewhere.
 */
export type Mark = 'plain' | 'active' | 'done' | 'stale' | 'gone'
export type Cell = { value: string | number; mark: Mark }
export type Pointer = { at: number; label: string }
/** Slides one cell's value in from where it was, given as an offset. */
export type Arrival = { at: number; dx: number; dy: number; key: string | number }

/** A run of array cells with their indexes above and named pointers below. */
export function CellRow({ x, y, cells, firstIndex, pointers = [], arrival }: {
  x: number
  y: number
  cells: Cell[]
  firstIndex: number
  pointers?: Pointer[]
  arrival?: Arrival
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {cells.map((cell, i) => {
        const arriving = arrival?.at === i
        return (
          <g key={i} className={`cell cell-${cell.mark}`} transform={`translate(${i * CELL} 0)`}>
            <text className="cell-index" x={CELL / 2} y={-7}>{firstIndex + i}</text>
            <rect x={2} y={2} width={CELL - 4} height={CELL - 4} rx={8} />
            <text
              key={arriving ? arrival.key : 'still'}
              className={arriving ? 'cell-value arrives' : 'cell-value'}
              style={arriving ? ({ '--dx': `${arrival.dx}px`, '--dy': `${arrival.dy}px` } as CSSProperties) : undefined}
              x={CELL / 2}
              y={CELL / 2}
              dy="0.36em"
            >
              {cell.value}
            </text>
          </g>
        )
      })}
      {pointers.map((p) => (
        <g key={p.label} className="pointer" transform={`translate(${p.at * CELL + CELL / 2} ${CELL + 3})`}>
          <path d="M0 0 6 9H-6Z" />
          <text y={24}>{p.label}</text>
        </g>
      ))}
    </g>
  )
}
