import { parseNumbers, randomInt, randomNumbers } from '../../../engine/input'
import type { InputSpec } from '../../../engine/types'

export const input: InputSpec<number[]> = {
  fields: [{ id: 'numbers', label: 'Your numbers', hint: '1 to 12 whole numbers from 0 to 99' }],
  initial: [78, 17, 39, 26, 72, 94, 21, 12, 23, 68],
  format: (numbers) => ({ numbers: numbers.join(', ') }),
  parse: ({ numbers }) => parseNumbers(numbers, { min: 1, max: 12, low: 0, high: 99 }),
  random: () => randomNumbers(randomInt(8, 12), 0, 99),
}
