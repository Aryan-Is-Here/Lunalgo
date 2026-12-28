import { parseNumbers, randomInt, randomNumbers } from '../../../engine/input'
import type { InputSpec } from '../../../engine/types'

export const input: InputSpec<number[]> = {
  fields: [{ id: 'numbers', label: 'Your numbers', hint: '1 to 12 whole numbers' }],
  initial: [38, 27, 43, 3, 9, 82, 10, 27],
  format: (numbers) => ({ numbers: numbers.join(', ') }),
  parse: ({ numbers }) => parseNumbers(numbers, { min: 1, max: 12, low: -99, high: 999 }),
  random: () => randomNumbers(randomInt(6, 10), 1, 99),
}
