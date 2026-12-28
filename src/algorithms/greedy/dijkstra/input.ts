import { randomInt } from '../../../engine/input'
import { randomDirected, randomSize, startInput } from '../../graph'

export const input = startInput(
  { directed: true, vertices: 7, edges: 13, low: 0, high: 99, tooLow: 'Dijkstra needs weights of 0 or more. For negative ones, use Bellman-Ford.' },
  {
    n: 6,
    edges: [
      { u: 0, v: 1, w: 7 }, { u: 0, v: 2, w: 9 }, { u: 0, v: 5, w: 14 }, { u: 1, v: 2, w: 1 }, { u: 1, v: 3, w: 15 },
      { u: 2, v: 3, w: 11 }, { u: 2, v: 5, w: 2 }, { u: 3, v: 4, w: 6 }, { u: 5, v: 4, w: 9 },
    ],
    start: 0,
  },
  () => randomDirected(randomSize(5, 7, [2, 5], () => randomInt(1, 20)), 0.2),
)
