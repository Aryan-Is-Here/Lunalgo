import { parseNumbers, randomInt, shuffled } from '../../engine/input'
import type { FieldValues, InputSpec, Parsed } from '../../engine/types'

export const LOW = 1
export const HIGH = 99

/** Different whole numbers, from small ones that are easy to compare by eye. */
export const randomKeys = (count: number) => shuffled(Array.from({ length: HIGH }, (_, i) => i + 1)).slice(0, count)

/** Reads a list in which every number may appear only once. */
export function parseKeys(text: string, max: number): Parsed<number[]> {
  const keys = parseNumbers(text, { min: 1, max, low: LOW, high: HIGH })
  if (!keys.ok) return keys
  const twice = keys.value.find((key, i) => keys.value.indexOf(key) !== i)
  return twice === undefined ? keys : { ok: false, error: `${twice} is in the list twice. Use every key only once.` }
}

export type TreeOperation = 'insert' | 'delete'
/** `remove` and `t` are kept even when they aren’t used. */
export type TreeInput = { operation: TreeOperation; numbers: number[]; remove: number[]; t: number }

const operationOf = (values: FieldValues): TreeOperation => (values.operation === 'delete' ? 'delete' : 'insert')
const REMOVE = 5

/** Input for a search tree: keys to insert one after another, or a finished tree and the keys to take out. */
export function treeInput({ max, degrees, initial }: { max: number; degrees?: number[]; initial: TreeInput }): InputSpec<TreeInput> {
  const degreeOf = (values: FieldValues) => degrees?.find((t) => `${t}` === values.t) ?? initial.t
  const some = (numbers: number[]) => shuffled(numbers).slice(0, Math.min(numbers.length, randomInt(3, REMOVE)))
  return {
    fields: [
      { id: 'operation', label: 'Operation', hint: '', options: [{ value: 'insert', label: 'Insert' }, { value: 'delete', label: 'Delete' }] },
      ...(degrees ? [{ id: 't', label: 'Minimum degree', hint: '', options: degrees.map((t) => ({ value: `${t}`, label: `t = ${t}` })) }] : []),
      { id: 'numbers', label: 'Your keys', hint: `1 to ${max} different numbers up to ${HIGH}, inserted in this order` },
      { id: 'remove', label: 'Delete', hint: `up to ${REMOVE} of them, in this order`, shown: (values) => operationOf(values) === 'delete' },
    ],
    initial,
    format: ({ operation, numbers, remove, t }) => ({ operation, numbers: numbers.join(', '), remove: remove.join(', '), ...(degrees ? { t: `${t}` } : {}) }),
    parse: (values) => {
      const operation = operationOf(values)
      const numbers = parseKeys(values.numbers, max)
      if (!numbers.ok) return numbers
      const remove = parseKeys(values.remove, REMOVE)
      const missing = remove.ok ? remove.value.find((key) => !numbers.value.includes(key)) : undefined
      const usable = remove.ok && missing === undefined
      if (operation === 'delete' && !remove.ok) return remove
      if (operation === 'delete' && !usable) return { ok: false, error: `${missing} is not one of your keys, so it can’t be deleted.` }
      return { ok: true, value: { operation, numbers: numbers.value, remove: usable ? remove.value : numbers.value.slice(0, 3), t: degreeOf(values) } }
    },
    random: (now) => {
      const numbers = randomKeys(randomInt(max - 4, max))
      return {
        operation: now ? operationOf(now) : Math.random() < 0.5 ? 'insert' : 'delete',
        numbers,
        remove: some(numbers),
        t: now || !degrees ? degreeOf(now ?? {}) : degrees[randomInt(0, degrees.length - 1)],
      }
    },
    adapt: (values) => {
      const numbers = parseKeys(values.numbers, max)
      const keys = numbers.ok ? numbers.value : initial.numbers
      return { operation: operationOf(values), numbers: keys, remove: some(keys), t: degreeOf(values) }
    },
  }
}
