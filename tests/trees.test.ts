import { describe, expect, test } from 'vitest'
import { input as bInput } from '../src/algorithms/trees/b-tree/input'
import { bTreeFrames, type BTreeState } from '../src/algorithms/trees/b-tree/steps'
import { input as binomialInput } from '../src/algorithms/trees/binomial-heap/input'
import { binomialFrames, type BinomialState } from '../src/algorithms/trees/binomial-heap/steps'
import { input as fibonacciInput } from '../src/algorithms/trees/fibonacci-heap/input'
import { fibonacciFrames, type FibonacciState } from '../src/algorithms/trees/fibonacci-heap/steps'
import type { HeapInput, HeapOperation } from '../src/algorithms/trees/heaps'
import type { HeapNode } from '../src/algorithms/trees/HeapTrees'
import type { TreeInput, TreeOperation } from '../src/algorithms/trees/keys'
import { input as redInput } from '../src/algorithms/trees/red-black-tree/input'
import { redBlackFrames, type RedBlackState } from '../src/algorithms/trees/red-black-tree/steps'
import type { Frame, InputSpec } from '../src/engine/types'

const sorted = (list: number[]) => [...list].sort((a, b) => a - b)
const without = (list: number[], gone: number[]) => sorted(list.filter((x) => !gone.includes(x)))
const errorOf = (result: { ok: boolean; error?: string }) => (result.ok ? null : result.error)
const some = <Input>(spec: InputSpec<Input>, operation: string, count = 80) =>
  Array.from({ length: count }, () => spec.random({ ...spec.format(spec.initial), operation }))

describe('red-black tree', () => {
  /** Keys in order. Throws if a rule is broken. */
  function check({ nodes, root }: RedBlackState) {
    const by = new Map(nodes.map((node) => [node.id, node]))
    const keys: number[] = []
    const blacks = (id: number | null, parentRed: boolean): number => {
      if (id === null) return 1
      const node = by.get(id)!
      expect(node.red && parentRed).toBe(false)
      const left = blacks(node.left, node.red)
      keys.push(node.key)
      expect(blacks(node.right, node.red)).toBe(left)
      return left + (node.red ? 0 : 1)
    }
    blacks(root, true)
    expect(keys).toEqual(sorted(keys))
    expect(keys).toHaveLength(nodes.length)
    return keys
  }

  test('keeps every rule after each insertion', () => {
    for (const value of [redInput.initial, ...some(redInput, 'insert')]) {
      for (let i = 1; i <= value.numbers.length; i++) {
        const numbers = value.numbers.slice(0, i)
        expect(check(redBlackFrames({ ...value, numbers }).at(-1)!.state)).toEqual(sorted(numbers))
      }
    }
  })

  test('keeps every rule after each deletion', () => {
    for (const value of [{ ...redInput.initial, operation: 'delete' as TreeOperation }, ...some(redInput, 'delete')]) {
      const { numbers } = value
      for (let i = 1; i <= numbers.length; i++) {
        const remove = [...value.remove, ...numbers.filter((x) => !value.remove.includes(x))].slice(0, i)
        expect(check(redBlackFrames({ ...value, remove }).at(-1)!.state)).toEqual(without(numbers, remove))
      }
    }
  })

  test('never rotates more often than promised', () => {
    const turns = (value: TreeInput) => redBlackFrames(value).at(-1)!.counts.rotations
    for (const { numbers, remove, t } of some(redInput, 'delete')) {
      expect(turns({ operation: 'insert', numbers, remove, t })).toBeLessThanOrEqual(2 * numbers.length)
      expect(turns({ operation: 'delete', numbers, remove: [remove[0]], t })).toBeLessThanOrEqual(3)
    }
  })

  test('explains input it can’t use', () => {
    const parse = (values: object) => errorOf(redInput.parse({ ...redInput.format(redInput.initial), ...values }))
    expect(parse({ numbers: '4, 9, 4' })).toContain('4 is in the list twice')
    expect(parse({ numbers: '4, 100' })).toContain('100 is out of range')
    expect(parse({ numbers: '4, 9', operation: 'delete', remove: '5' })).toContain('5 is not one of your keys')
    expect(parse({ numbers: '4, 9', operation: 'insert', remove: '5' })).toBeNull()
  })
})

describe('B-tree', () => {
  function check({ nodes, root }: BTreeState, t: number) {
    const by = new Map(nodes.map((node) => [node.id, node]))
    const keys: number[] = []
    const depth = (id: number): number => {
      const { keys: own, kids } = by.get(id)!
      expect(own.length).toBeLessThanOrEqual(2 * t - 1)
      if (id !== root) expect(own.length).toBeGreaterThanOrEqual(t - 1)
      if (!kids.length) return keys.push(...own), 1
      expect(kids).toHaveLength(own.length + 1)
      const depths = kids.map((kid, i) => {
        const deep = depth(kid)
        if (i < own.length) keys.push(own[i])
        return deep
      })
      expect(new Set(depths).size).toBe(1)
      return depths[0] + 1
    }
    depth(root)
    expect(keys).toEqual(sorted(keys))
    return keys
  }

  test.each([2, 3])('keeps every rule with t = %i', (t) => {
    for (const value of [bInput.initial, ...some(bInput, 'insert')]) {
      for (let i = 1; i <= value.numbers.length; i++) {
        const numbers = value.numbers.slice(0, i)
        expect(check(bTreeFrames({ ...value, t, operation: 'insert', numbers }).at(-1)!.state, t)).toEqual(sorted(numbers))
      }
      const order = [...value.remove, ...value.numbers.filter((x) => !value.remove.includes(x))]
      for (let i = 1; i <= order.length; i++) {
        const remove = order.slice(0, i)
        expect(check(bTreeFrames({ ...value, t, operation: 'delete', remove }).at(-1)!.state, t)).toEqual(without(value.numbers, remove))
      }
    }
  })
})

/** The keys under some roots. Throws if a child is smaller than its parent. */
function keysOf(nodes: HeapNode[], roots: number[]) {
  const by = new Map(nodes.map((node) => [node.id, node]))
  const walk = (id: number): number[] => {
    const { key, kids } = by.get(id)!
    for (const kid of kids) expect(by.get(kid)!.key).toBeGreaterThan(key)
    return [key, ...kids.flatMap(walk)]
  }
  return sorted(roots.flatMap(walk))
}
/** The keys that should remain. */
function left({ operation, numbers, others, times, changes }: HeapInput, start = 0) {
  if (operation === 'insert') return sorted(numbers)
  if (operation === 'merge') return sorted([...numbers, ...others])
  if (operation === 'extract') return sorted(numbers).slice(times)
  let keys = sorted(numbers).slice(start)
  for (const [from, to] of changes) keys = keys.map((key) => (key === from ? to : key))
  return sorted(keys)
}

describe('binomial heap', () => {
  function check(state: BinomialState) {
    const by = new Map(state.nodes.map((node) => [node.id, node]))
    const perfect = (id: number, order: number) => {
      const { kids } = by.get(id)!
      expect(kids).toHaveLength(order)
      kids.forEach(perfect)
    }
    expect(Object.keys(state.rows)).toEqual(['heap'])
    const heap = state.rows.heap!
    heap.forEach((id, k) => id !== null && perfect(id, k))
    return keysOf(state.nodes, heap.filter((id) => id !== null))
  }

  test.each<HeapOperation>(['insert', 'merge', 'extract', 'decrease'])('%s leaves a proper heap with the right keys', (operation) => {
    for (const value of [{ ...binomialInput.initial, operation }, ...some(binomialInput, operation, 200)]) {
      const frames = binomialFrames(value)
      expect(check(frames.at(-1)!.state)).toEqual(left(value))
      if (operation === 'extract') {
        expect(frames.filter((frame) => frame.tag === 'min').map((frame) => frame.vars.min)).toEqual(sorted(value.numbers).slice(0, value.times))
      }
    }
  })

  test('never loses or repeats a key on the way', () => {
    for (const value of some(binomialInput, 'merge', 40)) {
      for (const { state } of binomialFrames(value)) {
        expect(sorted(state.nodes.map((node) => node.key))).toEqual(left(value))
      }
    }
  })
})

describe('Fibonacci heap', () => {
  function check(state: FibonacciState) {
    const keys = keysOf(state.nodes, state.roots)
    const min = state.nodes.find((node) => node.id === state.min)
    expect(min?.key).toBe(keys[0])
    for (const node of state.nodes) if (node.marked) expect(state.roots).not.toContain(node.id)
    return keys
  }

  test.each<HeapOperation>(['insert', 'extract', 'decrease'])('%s leaves a proper heap with the right keys', (operation) => {
    for (const value of [{ ...fibonacciInput.initial, operation }, ...some(fibonacciInput, operation, 200)]) {
      const frames: Frame<FibonacciState>[] = fibonacciFrames(value)
      const { state } = frames.at(-1)!
      expect(check(state)).toEqual(left(value, 1))
      if (operation === 'extract') {
        const degrees = state.roots.map((id) => state.nodes.find((node) => node.id === id)!.kids.length)
        expect(new Set(degrees).size).toBe(degrees.length)
        expect(frames.filter((frame) => frame.tag === 'min').slice(1).map((frame) => frame.vars.min)).toEqual(sorted(value.numbers).slice(0, value.times))
      }
    }
  })

  test('the first example of lowering keys shows a cascading cut', () => {
    const tags = new Set(fibonacciFrames({ ...fibonacciInput.initial, operation: 'decrease' }).map((frame) => frame.tag))
    for (const tag of ['cut', 'mark', 'cascade', 'newMin']) expect([...tags]).toContain(tag)
  })
})

test('heaps explain input they can’t use', () => {
  const parse = (values: object) => errorOf(fibonacciInput.parse({ ...fibonacciInput.format(fibonacciInput.initial), operation: 'decrease', numbers: '5, 20, 30', ...values }))
  expect(parse({ changes: '20>7' })).toBeNull()
  expect(parse({ changes: '20 7, 7 3' })).toBeNull()
  expect(parse({ changes: '20>7, 20>3' })).toContain('20 was lowered already')
  expect(parse({ changes: '5>1' })).toContain('5 is the smallest key')
  expect(parse({ changes: '40>1' })).toContain('40 is not in the heap')
  expect(parse({ changes: '20>25' })).toContain('25 is not smaller than 20')
  expect(parse({ changes: '30>20' })).toContain('20 is in the heap already')
  expect(parse({ changes: '30' })).toContain('needs a key and a new key')
  expect(parse({ operation: 'extract', times: '4' })).toContain('from 1 to 3')
  const merge = (others: string) => errorOf(binomialInput.parse({ ...binomialInput.format(binomialInput.initial), operation: 'merge', numbers: '5, 20', others }))
  expect(merge('7, 20')).toContain('20 is in both heaps')
  expect(merge('7')).toBeNull()
})
