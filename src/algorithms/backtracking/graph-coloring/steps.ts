import { letter, plural } from '../../../engine/text'
import type { Frame } from '../../../engine/types'
import type { Edge } from '../../graph'
import { search, type SearchTree } from '../search'
import type { ColoringInput } from './input'

export type ColoringState = {
  n: number
  edges: Edge[]
  colors: number
  /** Colors from 1, or 0 for none yet. */
  color: number[]
  /** The vertex in this step, and the color tried on it. */
  at: number | null
  trying: number | null
  /** A neighbor that already has that color. */
  clash: number | null
}

export const colorNames = ['', 'red', 'wine', 'blush', 'white']

export function coloringFrames({ n, edges, colors }: ColoringInput): Frame<ColoringState & { tree: SearchTree }>[] {
  const counts = { 'colors tried': 0, 'colors taken back': 0 }
  const run = search<ColoringState>('–')
  const color = Array<number>(n).fill(0)
  const joined = (u: number, v: number) => edges.some((e) => (e.u === u && e.v === v) || (e.u === v && e.v === u))
  const name = (c: number) => `color ${c} (${colorNames[c]})`

  const show = (tag: string, message: string, at: number | null, trying: number | null = null, clash: number | null = null) =>
    run.push({
      state: { n, edges, colors, color, at, trying, clash },
      vars: { m: colors, v: at === null ? null : letter(at), c: trying },
      counts,
      tag,
      message,
    })

  function paint(v: number): boolean {
    if (v === n) {
      run.solved()
      const used = new Set(color).size
      show('solved', `Every vertex has a color and no two neighbors match. ${used < colors ? `It even gets by with ${plural(used, 'color')}.` : `That took ${plural(counts['colors tried'], 'try', 'tries')}.`}`, null)
      return true
    }
    for (let c = 1; c <= colors; c++) {
      counts['colors tried']++
      run.enter(`${c}`)
      const before = Array.from({ length: v }, (_, u) => u).filter((u) => joined(u, v))
      const clash = before.find((u) => color[u] === c) ?? null
      if (clash !== null) {
        run.cut()
        show('check', `${letter(v)} can’t have ${name(c)}. Its neighbor ${letter(clash)} already does.`, v, c, clash)
        run.leave()
        continue
      }
      show('check', before.length ? `No neighbor of ${letter(v)} has ${name(c)}, so it fits.` : `No neighbor of ${letter(v)} has a color yet, so ${name(c)} fits.`, v, c)
      color[v] = c
      run.keep()
      show('paint', `Give ${letter(v)} ${name(c)}.${v + 1 < n ? ` Then go on to ${letter(v + 1)}.` : ''}`, v, c)
      if (paint(v + 1)) return true
      color[v] = 0
      counts['colors taken back']++
      run.leave()
      show('remove', `Take ${name(c)} off ${letter(v)} again. ${c < colors ? 'Try the next color.' : 'That was the last color.'}`, v, c)
    }
    show('stuck', v === 0
      ? `Every way has been tried. ${plural(colors, 'color is', 'colors are')} not enough for this graph.`
      : `No color is left for ${letter(v)}. Go back to ${letter(v - 1)}.`, v)
    return false
  }

  show('start', `Color the vertices with at most ${plural(colors, 'color')}, so that no edge joins two of the same color. Go through them in order, from A to ${letter(n - 1)}.`, null)
  paint(0)
  return run.finish()
}
