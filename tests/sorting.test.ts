import { describe, expect, test } from 'vitest'
import { bucketRange, bucketSortFrames } from '../src/algorithms/sorting/bucket-sort/steps'
import { countingSortFrames } from '../src/algorithms/sorting/counting-sort/steps'
import { input as heapInput, type HeapInput } from '../src/algorithms/sorting/heap-sort/input'
import { heapFrames } from '../src/algorithms/sorting/heap-sort/steps'
import { quickSortFrames } from '../src/algorithms/sorting/quick-sort/steps'
import { radixSortFrames } from '../src/algorithms/sorting/radix-sort/steps'
import { randomInt, randomNumbers } from '../src/engine/input'

const sorted = (a: (number | null)[]) => [...(a as number[])].sort((x, y) => x - y)
const lists = (low: number, high: number) => [
  [low], [high, low], [low, high], [5, 5, 5], Array(12).fill(low), [1, 2, 3, 4, 5, 6, 7, 8], [8, 7, 6, 5, 4, 3, 2, 1],
  ...Array.from({ length: 200 }, (_, i) => randomNumbers(1 + (i % 12), low, high)),
  ...Array.from({ length: 50 }, () => randomNumbers(12, 0, 3)),
]

describe('quick sort', () => {
  describe.each(['first', 'last'] as const)('%s pivot', (pivot) => {
    test('sorts, and settles every position', () => {
      for (const numbers of lists(-99, 999)) {
        const { state } = quickSortFrames({ numbers, pivot }).at(-1)!
        expect(state.a).toEqual(sorted(numbers))
        expect(state.settled.every(Boolean)).toBe(true)
        expect(state.calls.every((call) => call.mark === 'done')).toBe(true)
      }
    })

    test('a settled item never moves again, and the sides are what they claim', () => {
      for (const numbers of lists(-99, 999)) {
        for (const { state, vars } of quickSortFrames({ numbers, pivot })) {
          const final = sorted(numbers)
          state.settled.forEach((done, i) => { if (done) expect(state.a[i]).toBe(final[i]) })
          for (const { from, to, label } of state.sides) {
            const p = vars.pivot as number
            const holds = { '<': (x: number) => x < p, '≤': (x: number) => x <= p, '>': (x: number) => x > p, '≥': (x: number) => x >= p }[label[0]]!
            expect(state.a.slice(from, to + 1).every(holds)).toBe(true)
          }
        }
      }
    })

    test('a sorted list is the worst case', () => {
      const last = quickSortFrames({ numbers: [1, 2, 3, 4, 5, 6, 7, 8], pivot }).at(-1)!
      expect(last.counts.comparisons).toBe(28)
    })
  })
})

const isHeap = (a: (number | null)[]) => a.every((x, i) => i === 0 || (a[Math.floor((i - 1) / 2)] as number) >= (x as number))

describe('heap', () => {
  const heaps = (operation: HeapInput['operation']) =>
    [1, 2, 3, ...Array.from({ length: 200 }, () => randomInt(1, 12))].map((n) => heapInput.adapt!({ operation, numbers: randomNumbers(n, -99, 99).join(' ') }))
  const end = (value: HeapInput) => heapFrames(value).at(-1)!.state

  test('heap sort sorts', () => {
    for (const value of heaps('sort')) expect(end(value).a).toEqual(sorted(value.numbers))
  })

  test('build heap gives a heap of the same items', () => {
    for (const value of heaps('build')) {
      const { a } = end(value)
      expect(isHeap(a)).toBe(true)
      expect(sorted(a)).toEqual(sorted(value.numbers))
    }
  })

  test('max-heapify at the top finishes the heap, wherever it starts', () => {
    for (const value of heaps('heapify')) {
      const { a } = end(value)
      expect(isHeap(a)).toBe(true)
      expect(sorted(a)).toEqual(sorted(value.numbers))
      const at = randomInt(0, value.numbers.length - 1)
      expect(sorted(end({ ...value, at }).a)).toEqual(sorted(value.numbers))
    }
  })

  test('extract max returns the largest and leaves a heap of the rest', () => {
    for (const value of heaps('extract')) {
      const { a, out } = end(value)
      expect(out).toBe(Math.max(...value.numbers))
      expect(isHeap(a)).toBe(true)
      expect(sorted([...a, out])).toEqual(sorted(value.numbers))
    }
  })

  test('insert and increase key leave a heap with the new key in it', () => {
    for (const value of heaps('insert')) {
      const { a } = end(value)
      expect(isHeap(a)).toBe(true)
      expect(sorted(a)).toEqual(sorted([...value.numbers, value.key]))
    }
    for (const value of heaps('increase')) {
      const frames = heapFrames(value)
      const before = frames[0].state.a
      const { a } = frames.at(-1)!.state
      expect(isHeap(before) && isHeap(a)).toBe(true)
      expect(sorted(a)).toEqual(sorted(before.with(value.at, value.key)))
    }
  })

  test('explains bad input', () => {
    const error = (values: Record<string, string>) => {
      const result = heapInput.parse({ ...heapInput.format(heapInput.initial), ...values })
      return result.ok ? null : result.error
    }
    expect(error({ operation: 'increase', at: '0', key: '3' })).toContain('a[0] is 61')
    expect(error({ operation: 'increase', at: '9', key: '3' })).toContain('from 0 to 8')
    expect(error({ operation: 'insert', key: 'x' })).toContain('one whole number')
    expect(error({ operation: 'insert', key: '1000' })).toContain('to 999')
    expect(error({ operation: 'sort', key: 'x', at: '' })).toBeNull()
  })
})

describe('counting, radix and bucket sort', () => {
  test('counting sort sorts and reads each item twice', () => {
    for (const a of lists(0, 9)) {
      const last = countingSortFrames(a).at(-1)!
      expect(last.state.a).toEqual(sorted(a))
      expect(last.counts).toEqual({ reads: 2 * a.length, writes: 2 * a.length })
    }
  })

  test('after each radix pass the list is in order by its last digits', () => {
    for (const a of lists(0, 999)) {
      const frames = radixSortFrames(a)
      expect(frames.at(-1)!.state.a).toEqual(sorted(a))
      expect(frames.at(-1)!.counts.passes).toBe(Math.max(...a) ? `${Math.max(...a)}`.length : 0)
      for (const { state } of frames.filter((f) => f.tag === 'copy')) {
        const tail = state.a.map((x) => x % 10 ** (state.digit! + 1))
        expect(tail).toEqual(sorted(tail))
      }
    }
  })

  test('bucket sort sorts, with every item in the right bucket', () => {
    for (const a of lists(0, 99)) {
      const frames = bucketSortFrames(a)
      expect(frames.at(-1)!.state.a).toEqual(sorted(a))
      frames.at(-1)!.state.buckets!.forEach((items, b) => {
        const [low, high] = bucketRange(b, a.length)
        expect(items.every((x) => x >= low && x <= high)).toBe(true)
        expect(items).toEqual(sorted(items))
      })
    }
  })
})
