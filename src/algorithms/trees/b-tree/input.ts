import { treeInput } from '../keys'

export const input = treeInput({
  max: 16,
  degrees: [2, 3],
  initial: { operation: 'insert', numbers: [10, 20, 5, 6, 12, 30, 7, 17, 25, 40, 3, 50], remove: [6, 20, 12], t: 2 },
})
