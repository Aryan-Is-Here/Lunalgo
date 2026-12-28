import { randomInt } from '../../../engine/input'
import { randomDirected, randomSize, startInput } from '../../graph'

export const input = startInput(
  { directed: true, vertices: 6, edges: 11, low: -99, high: 99 },
  {
    n: 5,
    edges: [
      { u: 1, v: 3, w: 4 }, { u: 3, v: 4, w: 3 }, { u: 2, v: 1, w: -3 }, { u: 0, v: 2, w: 5 },
      { u: 0, v: 1, w: 6 }, { u: 4, v: 1, w: 2 }, { u: 2, v: 4, w: 7 },
    ],
    start: 0,
  },
  () => randomDirected(randomSize(4, 6, [1, 4], () => randomInt(-5, 12)), 0.3),
)
