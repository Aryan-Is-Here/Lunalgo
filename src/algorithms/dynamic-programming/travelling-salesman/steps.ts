import { recorder } from '../../../engine/recorder'
import { letter, listed } from '../../../engine/text'
import type { Frame } from '../../../engine/types'
import type { Edge, Graph } from '../../graph'

export type TourState = {
  n: number
  edges: Edge[]
  /** By set, then by the city the way ends in. A set is a number with one bit per city. */
  best: (number | null)[][]
  /** The whole round trip, by the last city before going home. */
  tours: (number | null)[]
  /** The cell in this step. */
  set: number | null
  end: number | null
  /** The cell it builds on. */
  before: { set: number; end: number } | null
  /** The way drawn, as cities in order. Its last leg is the new one. */
  way: number[]
  /** Cells on the shortest tour, found while walking back. */
  walk: { set: number; end: number }[]
}

export const members = (set: number, n: number) => Array.from({ length: n }, (_, i) => i).filter((i) => (set >> i) & 1)

export function tourFrames({ n, edges }: Graph): Frame<TourState>[] {
  const counts = { 'ways compared': 0 }
  const { frames, push } = recorder<TourState>()
  const d = Array.from({ length: n }, () => Array<number>(n).fill(0))
  for (const { u, v, w } of edges) d[u][v] = d[v][u] = w
  const all = 2 ** n - 1
  const best = Array.from({ length: all + 1 }, () => Array<number | null>(n).fill(null))
  const from = best.map((row) => row.map(() => 0))
  const tours = Array<number | null>(n).fill(null)
  const walk: TourState['walk'] = []

  const show = (tag: string, message: string, state: Partial<TourState> = {}, i: number | null = null, c: number | null = null) => {
    const { set = null, end = null } = state
    push({
      state: { n, edges, best, tours, set, end, before: null, way: [], walk, ...state },
      vars: { S: set === null ? null : members(set, n).map(letter).join(''), j: end === null ? null : letter(end), i: i === null ? null : letter(i), c },
      counts,
      tag,
      message,
    })
  }
  /** The best way that ends in `end` after visiting `set`. */
  const wayTo = (set: number, end: number): number[] => (end === 0 ? [0] : [...wayTo(set ^ (1 << end), from[set][end]), end])
  const through = (cities: number[]) => (cities.length ? ` through ${listed(cities.map(letter))}` : '')

  best[1][0] = 0
  show('start', `Start in A. Each cell will hold the shortest way from A that visits exactly the cities of its row and ends in the city of its column.`)
  for (let S = 3; S <= all; S += 2) {
    for (let j = 1; j < n; j++) {
      if (!((S >> j) & 1)) continue
      const rest = S ^ (1 << j)
      const between = members(rest, n).filter((city) => city !== 0)
      for (let i = 0; i < n; i++) {
        const so = best[rest][i]
        if (so === null) continue
        counts['ways compared']++
        const c = so + d[i][j]
        const known = best[S][j]
        const wins = known === null || c < known
        const state = { set: S, end: j, before: { set: rest, end: i }, way: [...wayTo(rest, i), j] }
        show('try', i === 0
          ? `From A straight to ${letter(j)}: ${c}.`
          : `A to ${letter(j)}${through(between)}, with ${letter(i)} last: ${so} so far, plus ${d[i][j]} from ${letter(i)} to ${letter(j)}, makes ${c}.${known === null ? '' : wins ? ` That beats ${known}.` : ` That doesn’t beat ${known}.`}`, state, i, c)
        if (!wins) continue
        best[S][j] = c
        from[S][j] = i
        show('better', `Keep ${c} as the shortest way to ${letter(j)}${through(between)}${i === 0 || between.length < 2 ? '' : ' so far'}.`, state, i, c)
      }
    }
  }

  let last = 1
  for (let j = 1; j < n; j++) {
    const whole = best[all][j]! + d[j][0]
    tours[j] = whole
    const leader = tours[last]!
    if (whole < leader) last = j
    // The code starts with city 1 as the best and compares the others with it.
    if (j === 1) continue
    show('close', `Now go home. Ending in ${letter(j)}: ${best[all][j]} + ${d[j][0]} back to A makes ${whole}. ${whole < leader ? `That beats ${leader}.` : `${leader} is still the shortest.`}`,
      { set: all, end: j, way: [...wayTo(all, j), 0] }, null, whole)
  }

  const tour = [...wayTo(all, last), 0]
  for (let S = all, j = last; j !== 0;) {
    const i = from[S][j]
    walk.push({ set: S, end: j })
    show('trace', `${S === all ? `The shortest tour is ${tours[last]} long and comes home from ${letter(j)}. ` : ''}The way to ${letter(j)} came from ${letter(i)}.`, { set: S, end: j, way: tour.slice(tour.indexOf(j)) }, i)
    S ^= 1 << j
    j = i
  }
  show('done', `The shortest round trip is ${tour.map(letter).join('–')}, with length ${tours[last]}. The other way around is just as long.`, { way: tour })
  return frames
}
