import { recorder } from '../../../engine/recorder'
import { letter, listed, plural } from '../../../engine/text'
import type { Frame } from '../../../engine/types'
import { edgeName, type Edge, type StartInput } from '../../graph'

export type BellmanFordState = {
  n: number
  edges: Edge[]
  /** The distances after each round, with the current one last. Column 0 is the start. */
  history: (number | null)[][]
  /** The edge that gave each distance. */
  via: (number | null)[]
  looking: number | null
  /** The vertex that was just improved. */
  improved: number | null
  /** The edges of a negative cycle, once found. */
  cycle: number[]
  finished: boolean
}

export function bellmanFordFrames({ n, edges, start }: StartInput): Frame<BellmanFordState>[] {
  const counts = { 'edges checked': 0, improvements: 0 }
  const { frames, push } = recorder<BellmanFordState>()
  let dist = Array<number | null>(n).fill(null)
  dist[start] = 0
  const history = [dist]
  const via = Array<number | null>(n).fill(null)
  let round: number | null = null

  const show = (tag: string, message: string, looking: number | null = null, state: Partial<BellmanFordState> = {}) => {
    const edge = looking === null ? null : edges[looking]
    push({
      state: { n, edges, history, via, looking, improved: null, cycle: [], finished: false, ...state },
      vars: { round, u: edge && letter(edge.u), v: edge && letter(edge.v), w: edge && edge.w },
      counts,
      tag,
      message,
    })
  }
  const signed = (w: number) => (w < 0 ? `− ${-w}` : `+ ${w}`)

  show('start', `The distance from ${letter(start)} to itself is 0. No way to the others is known yet, so they are at ∞.`)

  for (round = 1; round < n; round++) {
    dist = [...dist]
    history.push(dist)
    show('round', `Round ${round} of at most ${n - 1}. Check every edge, in the order they are listed.`)
    let changed = false
    for (const [i, edge] of edges.entries()) {
      const { u, v, w } = edge
      counts['edges checked']++
      const [here, known] = [dist[u], dist[v]]
      if (here === null) {
        show('unknown', `${edgeName(edge, true)}: no way to ${letter(u)} is known yet, so this edge can’t help.`, i)
        continue
      }
      const through = here + w
      const wins = known === null || through < known
      show('look', `${edgeName(edge, true)}: ${here} ${signed(w)} = ${through}. ${known === null ? `That is the first way to ${letter(v)}.` : wins ? `That beats ${known} for ${letter(v)}.` : `That doesn’t beat ${known} for ${letter(v)}.`}`, i)
      if (!wins) continue
      dist[v] = through
      via[v] = i
      changed = true
      counts.improvements++
      show('better', `The distance to ${letter(v)} becomes ${through}, coming from ${letter(u)}.`, i, { improved: v })
    }
    if (!changed) {
      show('settled', `Round ${round} changed nothing, so later rounds won’t either. Stop here.`)
      break
    }
  }

  round = null
  const broken = edges.findIndex(({ u, v, w }) => dist[u] !== null && dist[u] + w < dist[v]!)
  if (broken < 0) {
    show('verify', `Check every edge once more. None of them can shorten anything, so no negative cycle can be reached from ${letter(start)}.`)
    const missing = dist.flatMap((distance, v) => (distance === null ? [letter(v)] : []))
    show('done', `The distances are final. ${missing.length ? `There is no way to ${listed(missing)}.` : `The marked edges are the shortest ways from ${letter(start)}.`}`, null, { finished: true })
    return frames
  }

  const edge = edges[broken]
  show('verify', `Check every edge once more. ${edgeName(edge, true)} can still shorten the way to ${letter(edge.v)}, even after ${plural(n - 1, 'round')}.`, broken)
  // Going back n edges is sure to end up inside the cycle.
  via[edge.v] = broken
  let v = edge.v
  for (let i = 0; i < n; i++) v = edges[via[v]!].u
  const cycle: number[] = []
  do {
    cycle.unshift(via[v]!)
    v = edges[via[v]!].u
  } while (v !== edges[cycle.at(-1)!].v)
  const total = cycle.reduce((sum, i) => sum + edges[i].w, 0)
  show('cycle', `${cycle.map((i) => letter(edges[i].u)).join('→')}→${letter(v)} is a negative cycle: each lap adds ${total}. So “shortest” has no meaning here, and the answer is false.`, null, { cycle })
  return frames
}
