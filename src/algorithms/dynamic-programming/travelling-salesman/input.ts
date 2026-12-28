import { randomInt } from '../../../engine/input'
import { letter } from '../../../engine/text'
import { graphInput, type Graph } from '../../graph'

const CITIES = 5

/** Distances between all pairs, in the order A-B, A-C, ... */
function full(n: number, weight: (i: number) => number): Graph {
  const edges = []
  for (let u = 0; u < n; u++) for (let v = u + 1; v < n; v++) edges.push({ u, v, w: weight(edges.length) })
  return { n, edges }
}

const base = graphInput(
  {
    directed: false, vertices: CITIES, edges: (CITIES * (CITIES - 1)) / 2, low: 1, high: 99,
    check: ({ n, edges }) => {
      if (n < 3) return 'A round trip needs at least 3 cities.'
      for (let u = 0; u < n; u++) {
        for (let v = u + 1; v < n; v++) {
          if (!edges.some((e) => (e.u === u && e.v === v) || (e.u === v && e.v === u))) return `Every pair of cities needs a distance. ${letter(u)}-${letter(v)} is missing.`
        }
      }
      return null
    },
  },
  full(4, (i) => [10, 15, 20, 35, 25, 30][i]),
  () => full(randomInt(4, CITIES), () => randomInt(5, 40)),
)

export const input = {
  ...base,
  fields: [{ id: 'edges', label: 'Your distances', hint: 'between all pairs of 3 to 5 cities. A-B 10 means A and B are 10 apart' }],
}
