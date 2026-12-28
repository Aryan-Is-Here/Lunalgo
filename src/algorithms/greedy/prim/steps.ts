import { recorder } from '../../../engine/recorder'
import { letter, listed, plural } from '../../../engine/text'
import type { Frame } from '../../../engine/types'
import { edgeName, type StartInput } from '../../graph'
import { heapOrder, type HeapGraphState } from '../heapGraph'

export function primFrames({ n, edges, start }: StartInput): Frame<HeapGraphState>[] {
  const counts = { 'edges looked at': 0, 'taken from the heap': 0 }
  const { frames, push } = recorder<HeapGraphState>()
  const best = Array<number | null>(n).fill(null)
  const via = Array<number | null>(n).fill(null)
  const heap: HeapGraphState['heap'] = []
  const done: number[] = []
  let total = 0

  const show = (tag: string, message: string, state: Partial<HeapGraphState> = {}) => {
    const { current = null, looking = null, neighbor = null } = state
    push({
      state: { n, edges, best, via, heap, done, current, looking, neighbor },
      vars: { u: current === null ? null : letter(current), v: neighbor === null ? null : letter(neighbor), w: looking === null ? null : edges[looking].w, weight: total },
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
  show('start', `Start from ${letter(start)}. A key is the cheapest edge found so far that leads from the tree to a vertex. For the others, nothing is known yet.`)

  while (heap.length) {
    const { key, vertex: u } = heap.shift()!
    counts['taken from the heap']++
    show('pop', `Take the smallest key out of the heap: ${letter(u)}, with ${key}.`, { current: u })
    if (done.includes(u)) {
      show('stale', `${letter(u)} joined the tree earlier, through a cheaper edge. This entry is out of date, so ignore it.`, { current: u })
      continue
    }
    done.push(u)
    total += key
    const edge = via[u]
    show('add', edge === null ? `${letter(u)} is the first vertex of the tree.` : `Add ${letter(u)} to the tree, along ${edgeName(edges[edge], false)}. The tree now weighs ${total}.`, { current: u })

    for (const [i, { u: a, v: b, w }] of edges.entries()) {
      if (a !== u && b !== u) continue
      const v = a === u ? b : a
      counts['edges looked at']++
      const known = best[v]
      const inTree = done.includes(v)
      const wins = !inTree && (known === null || w < known)
      show('look', inTree
        ? `${letter(v)} is in the tree already.`
        : known === null
          ? `${letter(v)} can be reached for ${w}. Nothing led to it before.`
          : wins ? `${letter(v)} can be reached for ${w}, which beats ${known}.` : `${letter(v)} can be reached for ${w}, but ${known} is at least as good.`, { current: u, looking: i, neighbor: v })
      if (!wins) continue
      best[v] = w
      via[v] = i
      add(w, v)
      show('better', `The key of ${letter(v)} becomes ${w}, coming from ${letter(u)}. Put it into the heap.`, { current: u, looking: i, neighbor: v })
    }
  }

  const missing = best.flatMap((key, v) => (key === null ? [letter(v)] : []))
  show('done', missing.length
    ? `The heap is empty. No edge leads from ${letter(start)} to ${listed(missing)}, so the tree covers only its own part, for ${total}.`
    : `The heap is empty. ${plural(n - 1, 'edge')} connect${n === 2 ? 's' : ''} all ${n} vertices, for a total weight of ${total}. That is a minimum spanning tree.`)
  return frames
}
