import { useState, type ReactNode } from 'react'
import type { SearchTree, Try } from './search'
import type { Frame, ViewProps } from '../../engine/types'
import { layoutTree, surround, type Box } from '../../views/layout'
import { ZoomPane } from '../../views/ZoomPane'

const HEIGHT = 40
const ROW_GAP = 26
const NAMES = 64

/** Vertices of a graph on the board stand closer together, so that they stay large. */
export const BOARD_RING = { rx: 118, ry: 118 }

type Marked = 'active' | 'pivot' | 'done' | 'gone' | 'cut'

/** How each choice is drawn, given where the search stands. */
function marksOf({ tries, fates, at }: SearchTree): Marked[] {
  const path = new Set<number>()
  for (let i: number | null = at < 0 ? null : at; i !== null; i = tries[i].parent) path.add(i)
  return [...fates].map((fate, i) => {
    if (fate === 'x') return 'cut'
    if (path.has(i)) return fates[at] === '*' ? 'done' : i === at ? 'active' : 'pivot'
    return fate === '*' || fate === '+' ? 'done' : 'gone'
  })
}

type Layout = { spots: { x: number; y: number }[]; depths: number[]; content: Box }
const layouts = new WeakMap<Try[], Layout>()

/** Where every choice of the whole run goes, so that nothing moves while the tree grows. */
function layoutSearch(tries: Try[], fates: string): Layout {
  const known = layouts.get(tries)
  if (known) return known
  const boxes = layoutTree(
    tries.map(({ parent }, i) => ({ id: `${i}`, parent: parent === null ? null : `${parent}`, width: fates[i] === 'x' ? 26 : 40 })),
    { height: HEIGHT, rowGap: ROW_GAP, gap: 6 },
  )
  const spots = tries.map((_, i) => {
    const { x, y, width } = boxes.get(`${i}`)!
    return { x: x + width / 2, y: y + HEIGHT / 2 }
  })
  const depths: number[] = []
  for (const { parent } of tries) depths.push(parent === null ? 0 : depths[parent] + 1)
  const { x, y, width, height } = surround(boxes.values())
  const layout = { spots, depths, content: { x: x - NAMES, y: y - 6, width: width + NAMES + 8, height: height + 20 } }
  layouts.set(tries, layout)
  return layout
}

/**
 * The problem itself on one side, and the tree of everything tried on the other.
 * Clicking a choice in the tree shows the board as it was, and offers to jump there.
 */
export function SearchView<State extends { tree: SearchTree }>({ frame, frames, seek, name, box, board, level }: ViewProps<State> & {
  /** What the board shows. */
  name: string
  box: Box
  board: (frame: Frame<State>) => ReactNode
  /** What is decided at each depth of the tree. */
  level: (depth: number) => string
}) {
  const { tree } = frame.state
  const { tries, at } = tree
  const [picked, setPicked] = useState<{ choice: number; from: Frame<State> } | null>(null)
  // Moving on by any means closes it.
  const choice = picked?.from === frame ? picked.choice : null
  const step = choice === null ? null : tries[choice].step
  const shown = step === null ? frame : frames[step]

  const { spots, depths, content } = layoutSearch(tries, frames.at(-1)!.state.tree.fates)
  const marks = marksOf(tree)
  const around = (i: number) => ({ x: spots[i].x - 60, y: spots[i].y - 40, width: 120, height: 80 + ROW_GAP })
  const target = at < 0 ? content : surround([around(at), ...(tries[at].parent === null ? [] : [around(tries[at].parent)])])
  const deepest = Math.max(...depths.slice(0, marks.length))

  return (
    <div className="search">
      <div className="board">
        <svg viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`} role="img" aria-label={name}>{board(shown)}</svg>
        {step !== null && (
          <p className="board-past">
            Step {step + 1}
            <button type="button" onClick={() => seek?.(step)}>Go there</button>
            <button type="button" onClick={() => setPicked(null)}>Close</button>
          </p>
        )}
      </div>
      <ZoomPane content={content} target={target} label="State space tree, with every choice tried so far" readable={0.6} readableWide={0.5}>
        {Array.from({ length: deepest }, (_, i) => (
          <text key={i} className="table-head table-lead" x={content.x + NAMES - 12} y={(i + 1) * (HEIGHT + ROW_GAP) + HEIGHT / 2} dy="0.36em">{level(i + 1)}</text>
        ))}
        {marks.map((mark, i) => {
          const { parent, note } = tries[i]
          if (parent === null) return null
          const [from, to] = [spots[parent], spots[i]]
          const kind = mark === 'cut' || mark === 'gone' ? 'gone' : mark === 'done' ? 'done' : 'pivot'
          return (
            <g key={i} className={`branch branch-${kind}`}>
              <path d={`M${from.x} ${from.y}L${to.x} ${to.y}`} />
              {note && <text x={from.x + (to.x - from.x) * 0.5} y={from.y + (to.y - from.y) * 0.5} dy="0.36em">{note}</text>}
            </g>
          )
        })}
        {marks.map((mark, i) => {
          const { x, y } = spots[i]
          const now = i === at ? ' now' : ''
          return (
            <g key={i} className={`cell choice cell-${mark}${now}${i === choice ? ' choice-open' : ''}`} transform={`translate(${x} ${y})`} onClick={() => setPicked(i === choice ? null : { choice: i, from: frame })}>
              {mark === 'cut' ? (
                <>
                  <circle r={10} />
                  <path d="M-4 -4L4 4M4 -4L-4 4" />
                  <text className="cell-index" y={20}>{tries[i].label}</text>
                </>
              ) : (
                <>
                  <circle r={17} />
                  <text className="cell-value" dy="0.36em">{tries[i].label}</text>
                </>
              )}
            </g>
          )
        })}
      </ZoomPane>
    </div>
  )
}

/** What the marks in the tree mean. The same for every search. */
export const searchLegend = [
  { mark: 'active', label: 'Now' },
  { mark: 'pivot', label: 'Path so far' },
  { mark: 'cut', label: 'Ruled out' },
  { mark: 'gone', label: 'Given up' },
  { mark: 'done', label: 'Solution' },
]
