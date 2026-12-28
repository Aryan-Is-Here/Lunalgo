import { randomInt } from '../../../engine/input'
import { letter } from '../../../engine/text'
import { graphInput, randomDirected, randomSize, type Graph } from '../../graph'

/** A vertex on a loop with a negative total, if there is one. */
function trapped({ n, edges }: Graph): number {
  const d = Array<number>(n).fill(0)
  for (let round = 1; round < n; round++) for (const { u, v, w } of edges) d[v] = Math.min(d[v], d[u] + w)
  return edges.find(({ u, v, w }) => d[u] + w < d[v])?.v ?? -1
}

export const input = graphInput(
  {
    directed: true, vertices: 5, edges: 12, low: -20, high: 99,
    check: (graph) => {
      const v = trapped(graph)
      return v < 0 ? null : `A loop near ${letter(v)} has a negative total, so its distances would shrink forever. Bellman-Ford shows how to detect that.`
    },
  },
  { n: 4, edges: [{ u: 0, v: 1, w: 3 }, { u: 0, v: 3, w: 7 }, { u: 1, v: 0, w: 8 }, { u: 1, v: 2, w: 2 }, { u: 2, v: 0, w: 5 }, { u: 2, v: 3, w: 1 }, { u: 3, v: 0, w: 2 }] },
  () => {
    for (;;) {
      const graph = randomDirected(randomSize(4, 5, [2, 3], () => randomInt(-2, 12)), 0.4)
      if (trapped(graph) < 0) return graph
    }
  },
)
