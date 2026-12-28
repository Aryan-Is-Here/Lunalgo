import { recorder } from '../../../engine/recorder'
import { letter, listed } from '../../../engine/text'
import type { Frame } from '../../../engine/types'
import type { StartInput } from '../../graph'
import { heapOrder, type HeapGraphState } from '../heapGraph'

export function dijkstraFrames({ n, edges, start }: StartInput): Frame<HeapGraphState>[] {
  const counts = { 'edges looked at': 0, 'taken from the heap': 0 }
  const { frames, push } = recorder<HeapGraphState>()
  const best = Array<number | null>(n).fill(null)
  const via = Array<number | null>(n).fill(null)
  const heap: HeapGraphState['heap'] = []
  const done: number[] = []

  const show = (tag: string, message: string, d: number | null = null, state: Partial<HeapGraphState> = {}) => {
    const { current = null, looking = null, neighbor = null } = state
    push({
      state: { n, edges, best, via, heap, done, current, looking, neighbor },
      vars: { u: current === null ? null : letter(current), d, v: neighbor === null ? null : letter(neighbor), w: looking === null ? null : edges[looking].w },
      counts,
      tag,
      message,
    })
  }
  const add = (key: number, vertex: number) => {
    heap.push({ key, vertex })
    heap.sort(heapOrder)
  }

  best[start] = 0
  add(0, start)
  show('start', `The distance from ${letter(start)} to itself is 0. No way to the others is known yet, so they are at ∞.`)

  while (heap.length) {
    const { key: d, vertex: u } = heap.shift()!
    counts['taken from the heap']++
    show('pop', `Take the closest entry out of the heap: ${letter(u)}, at distance ${d}.`, d, { current: u })
    if (d > best[u]!) {
      show('stale', `${letter(u)} was reached in ${best[u]} already. This entry is out of date, so ignore it.`, d, { current: u })
      continue
    }
    done.push(u)
    const out = edges.filter((edge) => edge.u === u).length
    show('settle', `${letter(u)} is settled at ${d}. Any other way there would pass through something at least as far.${out ? '' : ' No edges leave it.'}`, d, { current: u })

    for (const [i, edge] of edges.entries()) {
      if (edge.u !== u) continue
      const { v, w } = edge
      counts['edges looked at']++
      const known = best[v]
      const through = d + w
      const wins = known === null || through < known
      show('look', `Through ${letter(u)}, ${letter(v)} is ${d} + ${w} = ${through} away. ${known === null ? 'That is the first way found.' : wins ? `That beats ${known}.` : `That doesn’t beat ${known}.`}`, d, { current: u, looking: i, neighbor: v })
      if (!wins) continue
      best[v] = through
      via[v] = i
      add(through, v)
      show('better', `The distance to ${letter(v)} becomes ${through}, coming from ${letter(u)}. Put it into the heap.`, d, { current: u, looking: i, neighbor: v })
    }
  }

  const missing = best.flatMap((distance, v) => (distance === null ? [letter(v)] : []))
  show('done', `The heap is empty, so every distance is final. ${missing.length ? `There is no way to ${listed(missing)}.` : `The marked edges are the shortest ways from ${letter(start)}.`}`)
  return frames
}
