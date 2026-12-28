import { parseNumbers, randomInt, randomNumbers } from '../../../engine/input'
import type { InputSpec } from '../../../engine/types'

export type QuickSortInput = { numbers: number[]; pivot: 'first' | 'last' }

const pivotOf = (text: string | undefined) => (text === 'first' ? 'first' : 'last')

export const input: InputSpec<QuickSortInput> = {
  fields: [
    { id: 'pivot', label: 'Pivot', hint: '', options: [{ value: 'last', label: 'Last item as pivot' }, { value: 'first', label: 'First item as pivot' }] },
    { id: 'numbers', label: 'Your numbers', hint: '1 to 12 whole numbers' },
  ],
  initial: { numbers: [35, 12, 81, 6, 47, 23, 64, 19, 40], pivot: 'last' },
  format: ({ numbers, pivot }) => ({ numbers: numbers.join(', '), pivot }),
  parse: ({ numbers, pivot }) => {
    const result = parseNumbers(numbers, { min: 1, max: 12, low: -99, high: 999 })
    return result.ok ? { ok: true, value: { numbers: result.value, pivot: pivotOf(pivot) } } : result
  },
  random: (now) => ({
    numbers: randomNumbers(randomInt(7, 11), 1, 99),
    pivot: now ? pivotOf(now.pivot) : Math.random() < 0.5 ? 'first' : 'last',
  }),
}
