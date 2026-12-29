import { parseNumber, parseNumbers, randomInt, randomNumbers, shuffled } from '../../../engine/input'
import type { InputSpec } from '../../../engine/types'

export type SubsetInput = { numbers: number[]; target: number }

const HIGH = 99

export const input: InputSpec<SubsetInput> = {
  fields: [
    { id: 'numbers', label: 'Your numbers', hint: `1 to 7 whole numbers from 1 to ${HIGH}` },
    { id: 'target', label: 'Target', hint: 'the sum', short: true },
  ],
  initial: { numbers: [5, 10, 12, 13, 15], target: 28 },
  format: ({ numbers, target }) => ({ numbers: numbers.join(', '), target: `${target}` }),
  parse: (values) => {
    const numbers = parseNumbers(values.numbers, { min: 1, max: 7, low: 1, high: HIGH })
    if (!numbers.ok) return numbers
    const target = parseNumber('The target', values.target, 1, 7 * HIGH)
    return target.ok ? { ok: true, value: { numbers: numbers.value, target: target.value } } : target
  },
  random: () => {
    const numbers = randomNumbers(randomInt(4, 6), 2, 20)
    // Usually a sum that exists. Now and then any number.
    const some = shuffled(numbers).slice(0, randomInt(2, 3)).reduce((sum, x) => sum + x, 0)
    return { numbers, target: Math.random() < 0.85 ? some : randomInt(10, 40) }
  },
}
