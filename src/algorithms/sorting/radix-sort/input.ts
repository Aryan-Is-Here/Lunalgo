import { parseNumbers, randomInt, randomNumbers } from '../../../engine/input'
import type { InputSpec } from '../../../engine/types'

export const input: InputSpec<number[]> = {
  fields: [{ id: 'numbers', label: 'Your numbers', hint: '1 to 12 whole numbers from 0 to 999' }],
  initial: [170, 45, 75, 290, 802, 24, 2, 66],
  format: (numbers) => ({ numbers: numbers.join(', ') }),
  parse: ({ numbers }) => parseNumbers(numbers, { min: 1, max: 12, low: 0, high: 999 }),
  random: () => randomNumbers(randomInt(6, 10), 1, 999),
}
