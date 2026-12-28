import { parseNumbers, randomInt, randomNumbers } from '../../../engine/input'
import type { FieldValues, InputSpec, Parsed } from '../../../engine/types'
import { heapFrom } from './heap'

export const operations = [
  { value: 'sort', label: 'Heap sort' },
  { value: 'build', label: 'Build heap' },
  { value: 'heapify', label: 'Max-heapify' },
  { value: 'extract', label: 'Extract max' },
  { value: 'insert', label: 'Insert' },
  { value: 'increase', label: 'Increase key' },
] as const
export type Operation = (typeof operations)[number]['value']

/** `at` and `key` are kept even when the operation doesn’t use them. */
export type HeapInput = { operation: Operation; numbers: number[]; at: number; key: number }

const operationOf = (text: string | undefined): Operation => operations.find((o) => o.value === text)?.value ?? 'sort'
const usesPosition = (operation: Operation) => operation === 'heapify' || operation === 'increase'
const usesKey = (operation: Operation) => operation === 'insert' || operation === 'increase'

const LOW = -99
const HIGH = 999
const readNumbers = (text: string) => parseNumbers(text, { min: 1, max: 12, low: LOW, high: HIGH })

function one(name: string, text: string, low: number, high: number): Parsed<number> {
  if (!/^\s*[+-]?\d+\s*$/.test(text)) return { ok: false, error: `${name} has to be one whole number.` }
  const value = Number(text) || 0
  return value < low || value > high ? { ok: false, error: `${name} has to be from ${low} to ${high}.` } : { ok: true, value }
}

function parse(values: FieldValues): Parsed<HeapInput> {
  const operation = operationOf(values.operation)
  const numbers = readNumbers(values.numbers)
  if (!numbers.ok) return numbers

  const last = numbers.value.length - 1
  const at = one('Position', values.at, 0, last)
  if (usesPosition(operation) && !at.ok) return at
  const key = one('Key', values.key, LOW, HIGH)
  if (usesKey(operation) && !key.ok) return key

  const value = { operation, numbers: numbers.value, at: at.ok ? at.value : 0, key: key.ok ? key.value : 0 }
  if (operation === 'increase') {
    const now = heapFrom(value.numbers)[value.at]
    if (value.key < now) return { ok: false, error: `In the heap, a[${value.at}] is ${now}. The new key can’t be smaller than that.` }
  }
  return { ok: true, value }
}

function complete(operation: Operation, numbers: number[]): HeapInput {
  const n = numbers.length
  // Low in the tree, so that there is somewhere to climb. High for sinking.
  const at = operation === 'heapify' ? 0 : randomInt(Math.floor(n / 2), n - 1)
  const key = operation === 'increase' ? Math.min(HIGH, heapFrom(numbers)[at] + randomInt(20, 70)) : randomInt(30, 99)
  return { operation, numbers, at, key }
}

export const input: InputSpec<HeapInput> = {
  fields: [
    { id: 'operation', label: 'Operation', hint: '', options: [...operations] },
    { id: 'numbers', label: 'Your numbers', hint: '1 to 12 whole numbers' },
    { id: 'at', label: 'Position', hint: 'from 0', short: true, shown: (values) => usesPosition(operationOf(values.operation)) },
    { id: 'key', label: 'Key', hint: 'one number', short: true, shown: (values) => usesKey(operationOf(values.operation)) },
  ],
  initial: { operation: 'sort', numbers: [14, 33, 7, 52, 28, 9, 61, 40, 19], at: 0, key: 58 },
  format: ({ operation, numbers, at, key }) => ({ operation, numbers: numbers.join(', '), at: `${at}`, key: `${key}` }),
  parse,
  random: (now) => {
    const operation = now ? operationOf(now.operation) : operations[randomInt(0, operations.length - 1)].value
    return complete(operation, randomNumbers(randomInt(6, 11), 1, 99))
  },
  adapt: (values) => {
    const numbers = readNumbers(values.numbers)
    return complete(operationOf(values.operation), numbers.ok ? numbers.value : input.initial.numbers)
  },
}
