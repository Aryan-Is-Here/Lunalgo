import { parseNumber, parsePairs, randomInt, shuffled } from '../../engine/input'
import type { FieldValues, InputSpec, Parsed } from '../../engine/types'
import { HIGH, LOW, parseKeys, randomKeys } from './keys'

export type HeapOperation = 'insert' | 'merge' | 'extract' | 'decrease'
/** Everything after `numbers` is kept even when the operation doesn’t use it. */
export type HeapInput = {
  operation: HeapOperation
  numbers: number[]
  /** The second heap of a merge. */
  others: number[]
  /** How often to take out the smallest key. */
  times: number
  /** Which key to lower, and to what. One after another. */
  changes: [number, number][]
}

const MAX = 12
const OTHERS = 8
const TIMES = 3
const CHANGES = 5
const names: Record<HeapOperation, string> = { insert: 'Insert', merge: 'Merge', extract: 'Extract min', decrease: 'Decrease key' }

/** Checks each change against the keys as they are by then. */
function problemWith(changes: [number, number][], numbers: number[], ready: number[]) {
  const now = new Set(ready)
  for (const [from, to] of changes) {
    if (!now.has(from)) {
      if (ready.includes(from)) return `${from} was lowered already, so it is not in the heap anymore.`
      if (numbers.includes(from)) return `${from} is the smallest key. It gets taken out first, so that the others form trees.`
      return `${from} is not in the heap, so it can’t be lowered.`
    }
    if (to >= from) return `${to} is not smaller than ${from}. A key can only be lowered.`
    if (now.has(to)) return `${to} is in the heap already. Use every key only once.`
    now.delete(from)
    now.add(to)
  }
  return null
}

/**
 * Input for a heap. `ready` gives the keys that can be lowered, since some heaps
 * have already lost one by then. `lively` tells whether a random run shows enough.
 */
export function heapInput({ operations, initial, ready, lively = () => true }: {
  operations: HeapOperation[]
  initial: HeapInput
  ready: (numbers: number[]) => number[]
  lively?: (input: HeapInput) => boolean
}): InputSpec<HeapInput> {
  const operationOf = (values?: FieldValues) => operations.find((o) => o === values?.operation) ?? operations[0]
  const uses = (operation: HeapOperation) => (values: FieldValues) => operationOf(values) === operation

  function rest(numbers: number[]): Pick<HeapInput, 'others' | 'times' | 'changes'> {
    const free = shuffled(Array.from({ length: HIGH }, (_, i) => i + 1).filter((key) => !numbers.includes(key)))
    const changes: [number, number][] = []
    const now = ready(numbers)
    for (const from of shuffled(now).slice(0, randomInt(3, 4))) {
      const to = free.find((key) => key < from && !changes.some(([, used]) => used === key))
      if (to !== undefined) changes.push([from, to])
    }
    return { others: free.slice(0, randomInt(3, 7)), times: Math.min(numbers.length, randomInt(2, TIMES)), changes }
  }

  function complete(operation: HeapOperation, numbers?: number[]): HeapInput {
    let value: HeapInput
    let tries = 0
    do {
      const keys = numbers ?? randomKeys(operation === 'merge' ? randomInt(3, 7) : randomInt(8, MAX))
      value = { operation, numbers: keys, ...rest(keys) }
    } while (operation === 'decrease' && tries++ < 30 && (!value.changes.length || !lively(value)))
    return value
  }

  return {
    fields: [
      { id: 'operation', label: 'Operation', hint: '', options: operations.map((value) => ({ value, label: names[value] })) },
      { id: 'numbers', label: 'Your keys', hint: `1 to ${MAX} different numbers up to ${HIGH}` },
      ...(operations.includes('merge') ? [{ id: 'others', label: 'Second heap', hint: `1 to ${OTHERS} other numbers`, shown: uses('merge') }] : []),
      { id: 'times', label: 'Times', hint: `1 to ${TIMES}`, short: true, shown: uses('extract') },
      { id: 'changes', label: 'Lower', hint: `up to ${CHANGES} keys, like 40>5`, shown: uses('decrease') },
    ],
    initial,
    format: ({ operation, numbers, others, times, changes }) => ({
      operation, numbers: numbers.join(', '), times: `${times}`, changes: changes.map(([from, to]) => `${from}>${to}`).join(', '), others: others.join(', '),
    }),
    parse: (values): Parsed<HeapInput> => {
      const fail = (error: string): Parsed<HeapInput> => ({ ok: false, error })
      const operation = operationOf(values)
      const numbers = parseKeys(values.numbers, MAX)
      if (!numbers.ok) return numbers
      const keys = numbers.value
      const spare = rest(keys)

      const others = parseKeys(values.others, OTHERS)
      const shared = others.ok ? others.value.find((key) => keys.includes(key)) : undefined
      if (operation === 'merge' && !others.ok) return others
      if (operation === 'merge' && shared !== undefined) return fail(`${shared} is in both heaps. Use every key only once.`)

      const times = parseNumber('How many times', values.times, 1, Math.min(TIMES, keys.length))
      if (operation === 'extract' && !times.ok) return times

      const key = { low: LOW, high: HIGH }
      const changes = parsePairs(values.changes, [{ name: 'key', ...key }, { name: 'new key', low: 0, high: HIGH }], { max: CHANGES, example: '40>5', thing: 'change' })
      const problem = changes.ok ? problemWith(changes.value, keys, ready(keys)) : null
      if (operation === 'decrease' && !changes.ok) return changes
      if (operation === 'decrease' && problem) return fail(problem)

      return {
        ok: true,
        value: {
          operation,
          numbers: keys,
          others: others.ok && shared === undefined ? others.value : spare.others,
          times: times.ok ? times.value : spare.times,
          changes: changes.ok && !problem ? changes.value : spare.changes,
        },
      }
    },
    random: (now) => complete(now ? operationOf(now) : operations[randomInt(0, operations.length - 1)]),
    adapt: (values) => {
      const numbers = parseKeys(values.numbers, MAX)
      const value = complete(operationOf(values), numbers.ok ? numbers.value : initial.numbers)
      // Too few keys to lower any of them.
      return value.operation === 'decrease' && !value.changes.length ? { ...initial, operation: 'decrease' } : value
    },
  }
}
