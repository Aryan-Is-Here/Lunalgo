import { randomInt } from '../../../engine/input'
import { graphInput, randomGraph, randomSize, type Graph, type GraphRules } from '../../graph'

export const treeRules: GraphRules = { directed: false, vertices: 7, edges: 12, low: 1, high: 99 }

const [A, B, C, D, E, F, G] = [0, 1, 2, 3, 4, 5, 6]
export const example: Graph = {
  n: 7,
  edges: [
    { u: A, v: B, w: 7 }, { u: A, v: D, w: 5 }, { u: B, v: C, w: 8 }, { u: B, v: D, w: 9 }, { u: B, v: E, w: 7 }, { u: C, v: E, w: 5 },
    { u: D, v: E, w: 15 }, { u: D, v: F, w: 6 }, { u: E, v: F, w: 8 }, { u: E, v: G, w: 9 }, { u: F, v: G, w: 11 },
  ],
}
export const randomTreeGraph = () => randomGraph(randomSize(5, 7, [2, 4], () => randomInt(1, 20)))

export const input = graphInput(treeRules, example, randomTreeGraph)
