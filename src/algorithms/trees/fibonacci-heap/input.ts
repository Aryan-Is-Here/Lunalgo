import { heapInput } from '../heaps'
import { fibonacciFrames } from './steps'

export const input = heapInput({
  operations: ['extract', 'insert', 'decrease'],
  initial: {
    operation: 'extract',
    numbers: [23, 7, 41, 3, 18, 52, 24, 38, 30, 26, 46, 17],
    others: [5, 12, 9],
    times: 2,
    changes: [[52, 15], [30, 20], [46, 40], [41, 2]],
  },
  // The smallest key is taken out first. Without that there would be no trees yet.
  ready: (numbers) => numbers.filter((key) => key !== Math.min(...numbers)),
  lively: (value) => fibonacciFrames(value).some((frame) => frame.tag === 'cascade'),
})
