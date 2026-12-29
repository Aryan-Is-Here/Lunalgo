import { heapInput } from '../heaps'

export const input = heapInput({
  operations: ['insert', 'merge', 'extract', 'decrease'],
  initial: {
    operation: 'insert',
    numbers: [12, 5, 20, 8, 30, 3, 17],
    others: [25, 9, 14, 6, 41],
    times: 2,
    changes: [[30, 2], [20, 4]],
  },
  ready: (numbers) => numbers,
})
