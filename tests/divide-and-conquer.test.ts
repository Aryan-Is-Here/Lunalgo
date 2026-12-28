import { describe, expect, test } from 'vitest'
import { input as searchInput } from '../src/algorithms/divide-and-conquer/binary-search/input'
import { binarySearchFrames } from '../src/algorithms/divide-and-conquer/binary-search/steps'
import { HIGH, WIDE, input as hullInput, type Point } from '../src/algorithms/divide-and-conquer/convex-hull/input'
import { cross, quickHullFrames } from '../src/algorithms/divide-and-conquer/convex-hull/steps'
import { input as strassenInput, type Matrix } from '../src/algorithms/divide-and-conquer/strassen/input'
import { strassenFrames } from '../src/algorithms/divide-and-conquer/strassen/steps'
import { randomInt, randomNumbers } from '../src/engine/input'

const errorOf = (result: { ok: boolean; error?: string }) => (result.ok ? null : result.error)

describe('binary search', () => {
  describe.each(['recursive', 'iterative'] as const)('%s', (form) => {
    test('finds what is there, reports what isn’t, and stays within log n + 1 looks', () => {
      for (let size = 1; size <= 16; size++) {
        for (let round = 0; round < 25; round++) {
          const numbers = randomNumbers(size, 0, 40).sort((x, y) => x - y)
          for (const target of [numbers[0], numbers[size - 1], ...randomNumbers(5, -1, 41)]) {
            const frames = binarySearchFrames({ form, numbers, target })
            const hit = frames.find((frame) => frame.state.found)
            expect(Boolean(hit)).toBe(numbers.includes(target))
            if (hit) expect(numbers[hit.state.mid!]).toBe(target)
            expect(frames.at(-1)!.counts['items checked']).toBeLessThanOrEqual(Math.floor(Math.log2(size)) + 1)
            // What was ruled out never holds the target.
            for (const { state } of frames) {
              if (!numbers.includes(target)) break
              expect(numbers.slice(state.lo, state.hi + 1)).toContain(target)
            }
          }
        }
      }
    })
  })

  test('the recursion hands the answer back through every call', () => {
    const { state } = binarySearchFrames(searchInput.initial).at(-1)!
    expect([state.lo, state.hi]).toEqual([0, 14])
    expect(state.calls.every((call) => call.mark === 'done')).toBe(true)
  })

  test('sorts typed numbers and explains a bad target', () => {
    const parse = (numbers: string, target: string) => searchInput.parse({ form: 'iterative', numbers, target })
    expect(parse('9 -1 4', '4')).toEqual({ ok: true, value: { form: 'iterative', numbers: [-1, 4, 9], target: 4 } })
    expect(errorOf(parse('1 2', ''))).toContain('one whole number')
    expect(errorOf(parse('1 2', '5000'))).toContain('to 999')
  })
})

/** Row by row, the way it is taught first. */
const naive = (A: Matrix, B: Matrix) => A.map((row) => B[0].map((_, j) => row.reduce((sum, x, k) => sum + x * B[k][j], 0)))

describe('Strassen', () => {
  const inputs = [...Array.from({ length: 150 }, () => strassenInput.random()), ...Array.from({ length: 50 }, () => {
    const matrix = () => Array.from({ length: 4 }, () => randomNumbers(4, -9, 9))
    return { size: 4 as const, A: matrix(), B: matrix() }
  })]

  test('agrees with row by column, using 7 multiplications per split', () => {
    for (const value of inputs) {
      const last = strassenFrames(value).at(-1)!
      expect(last.state.panels).toHaveLength(1)
      expect(last.state.panels[0].C).toEqual(naive(value.A, value.B))
      // 18 additions of quarters per call: 18 for 2 × 2, and 18 · 4 + 7 · 18 for 4 × 4.
      expect(last.counts).toEqual(value.size === 2 ? { multiplications: 7, additions: 18 } : { multiplications: 49, additions: 198 })
    }
  })

  test('explains bad input', () => {
    const error = (A: string) => errorOf(strassenInput.parse({ size: '2', A, B: '1 2; 3 4' }))
    expect(error('1 2; 3')).toContain('has 4 numbers. A has 3')
    expect(error('1 2 3; 4')).toContain('2 rows of 2')
    expect(error('1 2 3 x')).toContain('“x”')
    expect(error('1 2 3 10')).toContain('10 is out of range')
    expect(error('1 2 3 4')).toBeNull()
  })
})

/** Monotone chain, corners only. */
function chain(points: Point[]) {
  const sorted = [...points].sort((p, q) => p.x - q.x || p.y - q.y)
  const half = (list: Point[]) => {
    const out: Point[] = []
    for (const r of list) {
      while (out.length > 1 && cross(out.at(-2)!, out.at(-1)!, r) >= 0) out.pop()
      out.push(r)
    }
    return out.slice(0, -1)
  }
  return [...half(sorted), ...half(sorted.reverse())]
}

describe('QuickHull', () => {
  const crowd = (size: number, wide: number, high: number) => {
    const points = new Map<string, Point>()
    for (let i = 0; i < size * 3 && points.size < size; i++) {
      const point = { x: randomInt(0, wide), y: randomInt(0, high) }
      points.set(`${point.x},${point.y}`, point)
    }
    return [...points.values()]
  }
  const cases = [
    [{ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 2 }], [{ x: 3, y: 0 }, { x: 3, y: 5 }, { x: 3, y: 9 }],
    ...Array.from({ length: 200 }, () => hullInput.random()),
    ...Array.from({ length: 300 }, () => crowd(randomInt(6, 14), WIDE, HIGH)),
    // Small grids are full of ties and points in a row.
    ...Array.from({ length: 400 }, () => crowd(12, 4, 3)),
  ]

  test('finds the same corners, in the same order, as monotone chain', () => {
    for (const points of cases) {
      const { state } = quickHullFrames(points).at(-1)!
      expect(state.corners.map((i) => state.points[i])).toEqual(chain(points))
      const drawn = state.edges.map(([p]) => p)
      if (state.corners.length > 2) expect(drawn).toEqual(state.corners)
    }
  })

  test('never drops a corner', () => {
    for (const points of cases) {
      const { state } = quickHullFrames(points).at(-1)!
      expect(state.dropped.filter((i) => state.corners.includes(i))).toEqual([])
      expect(new Set([...state.dropped, ...state.corners]).size).toBe(points.length)
    }
  })

  test('reads points in many styles and explains bad ones', () => {
    const parse = (points: string) => hullInput.parse({ points })
    const value = [{ x: 1, y: 2 }, { x: 3, y: 4 }, { x: 5, y: 0 }]
    for (const text of ['(1, 2) (3, 4) (5, 0)', '1,2 3,4 5,0', '1 2; 3 4; 5 0; 1 2']) expect(parse(text)).toEqual({ ok: true, value })
    expect(errorOf(parse('1 2 3'))).toContain('no partner')
    expect(errorOf(parse('1 2 3 4'))).toContain('at least 3')
    expect(errorOf(parse('1 2 3 4 5 99'))).toContain('off the grid')
    expect(errorOf(parse('(a, 2)'))).toContain('“a”')
  })
})
