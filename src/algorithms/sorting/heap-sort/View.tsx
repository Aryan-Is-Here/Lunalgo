import { useMemo } from 'react'
import type { ViewProps } from '../../../engine/types'
import { CELL, CellRow, swapped, type Mark, type Pointer } from '../../../views/CellRow'
import { DISC, Disc } from '../../../views/Disc'
import { surround, type Box } from '../../../views/layout'
import { ZoomPane } from '../../../views/ZoomPane'
import type { HeapState } from './steps'

const LEVEL = 72
const parent = (i: number) => Math.floor((i - 1) / 2)

/** The same items twice: as a tree, and as the array that stores it. */
export function HeapView({ frame, frames }: ViewProps<HeapState>) {
  const { a, size, at, comparing, swap, out } = frame.state
  const { width, level, row } = useMemo(() => {
    const most = Math.max(...frames.map((f) => f.state.a.length))
    const level = (i: number) => Math.floor(Math.log2(i + 1))
    const width = Math.max(most * CELL, 2 ** level(most - 1) * 54)
    return { width, level, row: DISC + level(most - 1) * LEVEL + DISC + 48 }
  }, [frames])

  const place = (i: number) => {
    const across = 2 ** level(i)
    return { x: ((i + 1 - across + 0.5) * width) / across, y: DISC + level(i) * LEVEL }
  }
  const around = (i: number): Box => ({ x: place(i).x - 34, y: place(i).y - 30, width: 68, height: 60 })
  const left = (width - a.length * CELL) / 2
  const content: Box = { x: -34, y: -8, width: width + 68, height: row + CELL + 40 }
  const focus = [...comparing, ...(swap ?? []), ...(at === null ? [] : [at])].filter((i) => i < Math.max(size, 1))
  const target = surround([...(focus.length ? focus : [0]).map(around), { x: left, y: row - 20, width: a.length * CELL, height: CELL + 50 }])

  // The item just taken off the heap stays in the tree for one step, so the swap can be seen.
  const shown = swap ? Math.max(size, ...swap.map((i) => i + 1)) : size
  const nodes = a.slice(0, shown)
  const mark = (i: number): Mark => {
    if (i >= size) return 'done'
    if (a[i] === null) return 'stale'
    if (swap?.includes(i)) return 'active'
    if (i === at) return 'pivot'
    return comparing.includes(i) ? 'active' : 'plain'
  }
  const slide = (i: number) => {
    if (!swap?.includes(i) || swap[0] === swap[1]) return undefined
    const [from, to] = [place(i === swap[0] ? swap[1] : swap[0]), place(i)]
    return { dx: from.x - to.x, dy: from.y - to.y, key: frame.counts.swaps }
  }

  const { i, l, r } = frame.vars as Record<string, number | null | undefined>
  const pointers: Pointer[] = []
  for (const [label, position] of Object.entries({ i, l, r, parent: frame.vars.parent as number | null | undefined })) {
    if (typeof position === 'number') pointers.push({ at: position, label })
  }

  return (
    <ZoomPane content={content} target={target} label="The heap as a tree, with its array below">
      {nodes.map((_, i) => {
        if (i === 0) return null
        const [from, to] = [place(parent(i)), place(i)]
        return <path key={i} className={i >= size ? 'edge edge-gone' : 'edge'} d={`M${from.x} ${from.y}L${to.x} ${to.y}`} />
      })}
      {nodes.map((value, i) => <Disc key={i} {...place(i)} value={value ?? '?'} mark={mark(i)} tag={i} arrival={slide(i)} />)}
      {out !== null && (
        <g transform={`translate(${width - 24} ${DISC})`}>
          <text className="row-label" x={-DISC - 10} dy="0.34em">top</text>
          <Disc x={0} y={0} value={out} mark="done" />
        </g>
      )}
      <CellRow
        x={left}
        y={row}
        firstIndex={0}
        cells={a.map((value, index) => ({ value: value ?? '?', mark: mark(index) }))}
        pointers={pointers}
        arrivals={swap ? swapped(...swap, frame.counts.swaps) : []}
      />
    </ZoomPane>
  )
}
