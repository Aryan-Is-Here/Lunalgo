import { describe, expect, test } from 'vitest'
import { knapsackFrames } from '../src/algorithms/dynamic-programming/knapsack/steps'
import { bellmanFordFrames } from '../src/algorithms/greedy/bellman-ford/steps'
import { fractionalFrames } from '../src/algorithms/greedy/fractional-knapsack/steps'
import { jobFrames } from '../src/algorithms/greedy/job-sequencing/steps'
import { heapFrames } from '../src/algorithms/sorting/heap-sort/steps'
import { bTreeFrames } from '../src/algorithms/trees/b-tree/steps'
import { binomialFrames } from '../src/algorithms/trees/binomial-heap/steps'
import { fibonacciFrames } from '../src/algorithms/trees/fibonacci-heap/steps'
import type { HeapInput } from '../src/algorithms/trees/heaps'
import { redBlackFrames } from '../src/algorithms/trees/red-black-tree/steps'

/** What a run says, for inputs small or odd enough to need wording of their own. */
const said = (frames: { message: string }[]) => frames.map((frame) => frame.message).join('\n')

test('0/1 knapsack reaches the same value whatever order the items come in', () => {
  const orders = <T>(items: T[]): T[][] => (items.length ? items.flatMap((item, i) => orders(items.toSpliced(i, 1)).map((rest) => [item, ...rest])) : [[]])
  const items = [{ value: 30, weight: 4 }, { value: 14, weight: 3 }, { value: 16, weight: 5 }, { value: 9, weight: 2 }, { value: 9, weight: 1 }]
  const values = orders(items).map((list) => knapsackFrames({ items: list, capacity: 8 }).at(-1)!.state.best.at(-1)!.at(-1))
  expect(values).toHaveLength(120)
  expect(new Set(values)).toEqual(new Set([53]))
})

test('Bellman-Ford doesn’t rule out a negative cycle that the start can’t reach', () => {
  // C and D form one, but no edge leads there from A.
  const edges = [{ u: 0, v: 1, w: 1 }, { u: 2, v: 3, w: -5 }, { u: 3, v: 2, w: 1 }]
  const text = said(bellmanFordFrames({ n: 4, edges, start: 0 }))
  expect(text).toContain('so no negative cycle can be reached from A.')
  expect(text).not.toContain('there is no negative cycle')
  expect(said(bellmanFordFrames({ n: 4, edges, start: 2 }))).toContain('is a negative cycle')
})

test('the last item left behind has nothing after it', () => {
  const items = [{ value: 9, weight: 3 }, { value: 4, weight: 2 }, { value: 1, weight: 2 }]
  expect(said(fractionalFrames({ items, capacity: 5 }))).toContain('The bag is full, so C stays behind.')
  expect(said(fractionalFrames({ items, capacity: 3 }))).toContain('so B and everything after it stay behind.')
})

test('a job says “too” only after another slot was taken', () => {
  const due = (...deadlines: number[]) => said(jobFrames(deadlines.map((deadline, i) => ({ profit: 9 - i, deadline }))))
  expect(due(1, 1)).toContain('Slot 1 is taken by A. B can’t')
  expect(due(1, 2, 2)).toContain('Slot 1 is taken by A too. C can’t')
})

test('taking the only item out of a heap leaves nothing', () => {
  const text = said(heapFrames({ operation: 'extract', numbers: [5], at: 0, key: 9 }))
  expect(text).toContain('Return 5. Nothing is left')
  expect(text).not.toContain('still a heap')
  expect(said(heapFrames({ operation: 'extract', numbers: [5, 7], at: 0, key: 9 }))).toContain('Return 7. What remains is still a heap')
})

describe('trees and heaps with a single key', () => {
  const heap = (operation: HeapInput['operation'], numbers: number[], times = 1): HeapInput => ({ operation, numbers, others: [], times, changes: [] })

  test('count it as one', () => {
    const tree = { operation: 'insert' as const, numbers: [5], remove: [], t: 2 }
    for (const text of [redBlackFrames(tree), bTreeFrames(tree), fibonacciFrames(heap('insert', [5])), fibonacciFrames(heap('extract', [5]))].map(said)) {
      expect(text).not.toMatch(/All 1 |each is still|every one/)
    }
  })

  test('don’t compare one tree with others', () => {
    expect(said(fibonacciFrames(heap('extract', [5, 7])))).toContain('1 tree is left, so its root 7 is the new minimum.')
    expect(said(binomialFrames(heap('extract', [5, 7])))).toContain('There is only one tree, so its root 5 is the smallest key.')
  })

  test('say what a binomial heap merges when the smallest key has no children', () => {
    const text = said(binomialFrames(heap('extract', [7, 9, 5])))
    expect(text).toContain('Take out 5. It has no children, so there is nothing to add to the rest.')
    expect(text).toContain('Merging with an empty heap')
    expect(text).not.toContain('nothing else changes')
    expect(said(binomialFrames(heap('extract', [5])))).toContain('Take out 5. It was the last key.')
  })
})
