import { randomInt } from '../../../engine/input'
import type { InputSpec } from '../../../engine/types'
import { graphInput, randomGraph, type Graph } from '../../graph'
import { followable, LONGEST } from '../search'
import { cycleFrames } from './steps'

const edge = (name: string) => ({ u: name.charCodeAt(0) - 65, v: name.charCodeAt(1) - 65, w: 0 })
const initial: Graph = { n: 6, edges: ['AB', 'AD', 'BC', 'BE', 'BF', 'CD', 'CE', 'CF', 'DF'].map(edge) }

export const input: InputSpec<Graph> = graphInput(
  {
    directed: false, weighted: false, vertices: 7, edges: 14, low: 0, high: 0,
    check: (graph) => {
      if (graph.n < 3) return 'A cycle needs at least 3 vertices.'
      return followable(() => cycleFrames(graph)) ? null : `Trying every path here takes more than ${LONGEST} steps. Use fewer edges.`
    },
  },
  initial,
  () => {
    for (;;) {
      const n = randomInt(5, 6)
      const graph = randomGraph({ n, edges: randomInt(n + 1, 2 * n - 2), weight: () => 0 })
      if (followable(() => cycleFrames(graph))) return graph
    }
  },
)
