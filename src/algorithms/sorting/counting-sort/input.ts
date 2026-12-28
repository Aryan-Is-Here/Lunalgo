import { parseNumbers, randomInt, randomNumbers } from '../../../engine/input'
import type { InputSpec } from '../../../engine/types'

export const input: InputSpec<number[]> = {
  fields: [{ id: 'numbers', label: 'Your numbers', hint: '1 to 12 whole numbers from 0 to 9' }],
  initial: [4, 1, 3, 4, 7, 0, 3, 1, 4, 6],
  format: (numbers) => ({ numbers: numbers.join(', ') }),
  parse: ({ numbers }) => parseNumbers(numbers, { min: 1, max: 12, low: 0, high: 9 }),
  random: () => randomNumbers(randomInt(7, 12), 0, randomInt(4, 9)),
}
