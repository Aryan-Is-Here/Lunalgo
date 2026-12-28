import { parseNumbers, randomInt } from '../../../engine/input'
import type { InputSpec } from '../../../engine/types'

export type SearchInput = { form: 'recursive' | 'iterative'; numbers: number[]; target: number }

const LOW = -99
const HIGH = 999
const formOf = (text: string | undefined) => (text === 'iterative' ? 'iterative' : 'recursive')
const sort = (numbers: number[]) => [...numbers].sort((x, y) => x - y)

export const input: InputSpec<SearchInput> = {
  fields: [
    { id: 'form', label: 'Form', hint: '', options: [{ value: 'recursive', label: 'Recursive' }, { value: 'iterative', label: 'Iterative' }] },
    { id: 'numbers', label: 'Your numbers', hint: '1 to 16 whole numbers, sorted for you' },
    { id: 'target', label: 'Find', hint: 'one number', short: true },
  ],
  initial: { form: 'recursive', numbers: [3, 8, 12, 17, 21, 26, 34, 39, 45, 52, 58, 63, 71, 80, 94], target: 58 },
  format: ({ form, numbers, target }) => ({ form, numbers: numbers.join(', '), target: `${target}` }),
  parse: ({ form, numbers, target }) => {
    const list = parseNumbers(numbers, { min: 1, max: 16, low: LOW, high: HIGH })
    if (!list.ok) return list
    if (!/^\s*[+-]?\d+\s*$/.test(target)) return { ok: false, error: 'The number to find has to be one whole number.' }
    const value = Number(target) || 0
    if (value < LOW || value > HIGH) return { ok: false, error: `The number to find has to be from ${LOW} to ${HIGH}.` }
    return { ok: true, value: { form: formOf(form), numbers: sort(list.value), target: value } }
  },
  random: (now) => {
    const numbers = new Set<number>()
    const size = randomInt(10, 16)
    while (numbers.size < size) numbers.add(randomInt(1, 99))
    const list = sort([...numbers])
    return {
      form: now ? formOf(now.form) : Math.random() < 0.5 ? 'recursive' : 'iterative',
      numbers: list,
      // Usually in the list, sometimes not.
      target: Math.random() < 0.75 ? list[randomInt(0, size - 1)] : randomInt(1, 99),
    }
  },
}
