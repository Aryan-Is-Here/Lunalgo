import { parseNumbers, randomInt } from '../../../engine/input'
import type { InputSpec } from '../../../engine/types'

export const input: InputSpec<number[]> = {
  fields: [{ id: 'sizes', label: 'Your sizes', hint: '3 to 7 numbers from 1 to 50. 30, 35, 15 means a 30×35 and a 35×15 matrix' }],
  initial: [30, 35, 15, 5, 10, 20],
  format: (sizes) => ({ sizes: sizes.join(', ') }),
  parse: ({ sizes }) => parseNumbers(sizes, { min: 3, max: 7, low: 1, high: 50 }),
  random: () => Array.from({ length: randomInt(5, 7) }, () => randomInt(1, 10) * 5),
}
