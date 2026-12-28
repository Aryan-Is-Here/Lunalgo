import { describe, expect, test } from 'vitest'
import { input } from '../src/algorithms/sorting/merge-sort/input'
import { mergeSortFrames } from '../src/algorithms/sorting/merge-sort/steps'
import { randomNumbers } from '../src/engine/input'

const cases = [
  [5], [2, 1], [1, 2], [3, 3, 3], [1, 2, 3, 4, 5], [9, 7, 5, 3, 1], [-4, 0, 12, -99, 999],
  input.initial,
  ...Array.from({ length: 200 }, (_, i) => randomNumbers(1 + (i % 12), -99, 99)),
]
const sorted = (a: number[]) => [...a].sort((x, y) => x - y)

describe('merge sort steps', () => {
  test('end with the root sorted', () => {
    for (const a of cases) {
      const root = mergeSortFrames(a).at(-1)!.state.calls[0]
      expect(root.values).toEqual(sorted(a))
      expect(root.status).toBe('done')
    }
  })

  test('sort every call’s own slice', () => {
    for (const a of cases) {
      for (const call of mergeSortFrames(a).at(-1)!.state.calls) {
        expect(call.values).toEqual(sorted(a.slice(call.lo, call.hi + 1)))
      }
    }
  })

  test('make 2n - 1 calls and stay within the comparison bound', () => {
    for (const a of cases) {
      const last = mergeSortFrames(a).at(-1)!
      expect(last.state.calls).toHaveLength(2 * a.length - 1)
      expect(last.counts.comparisons).toBeLessThanOrEqual(a.length * Math.ceil(Math.log2(a.length)))
    }
  })

  test('leave the input and earlier frames untouched', () => {
    const a = [4, 3, 2, 1]
    const frames = mergeSortFrames(a)
    expect(a).toEqual([4, 3, 2, 1])
    expect(frames[0].state.calls).toHaveLength(1)
    expect(frames[0].state.calls[0].values).toEqual([4, 3, 2, 1])
    expect(frames[0].counts).toEqual({ comparisons: 0, writes: 0 })
  })

  test('take from the left on a tie', () => {
    const tie = mergeSortFrames([7, 7]).find((f) => f.state.merge?.moved)!
    expect(tie.state.merge!.moved!.from).toBe('left')
  })

  test('keep the same variable names in every frame', () => {
    const names = new Set(mergeSortFrames(input.initial).map((f) => Object.keys(f.vars).join()))
    expect([...names]).toEqual(['lo,mid,hi,i,j,k'])
  })
})
