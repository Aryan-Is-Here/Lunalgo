import { describe, expect, test } from 'vitest'
import { input as warshallInput } from '../src/algorithms/dynamic-programming/floyd-warshall/input'
import { floydWarshallFrames } from '../src/algorithms/dynamic-programming/floyd-warshall/steps'
import { input as knapsackInput } from '../src/algorithms/dynamic-programming/knapsack/input'
import { knapsackFrames } from '../src/algorithms/dynamic-programming/knapsack/steps'
import { input as lcsInput } from '../src/algorithms/dynamic-programming/longest-common-subsequence/input'
import { lcsFrames } from '../src/algorithms/dynamic-programming/longest-common-subsequence/steps'
import { input as chainInput } from '../src/algorithms/dynamic-programming/matrix-chain/input'
import { matrixChainFrames } from '../src/algorithms/dynamic-programming/matrix-chain/steps'
import { input as tourInput } from '../src/algorithms/dynamic-programming/travelling-salesman/input'
import { tourFrames } from '../src/algorithms/dynamic-programming/travelling-salesman/steps'
import type { Graph } from '../src/algorithms/graph'

const times = <T>(count: number, make: () => T) => Array.from({ length: count }, make)
const errorOf = (result: { ok: boolean; error?: string }) => (result.ok ? null : result.error)
const subsets = <T>(items: T[]) => Array.from({ length: 2 ** items.length }, (_, mask) => items.filter((_, i) => mask & (1 << i)))
const sum = (numbers: number[]) => numbers.reduce((total, x) => total + x, 0)

describe('0/1 knapsack', () => {
  test('packs the best set, and the walk back finds it', () => {
    const heavy = { items: [{ value: 50, weight: 12 }], capacity: 3 }
    for (const bag of [knapsackInput.initial, heavy, ...times(200, () => knapsackInput.random())]) {
      const { best, packed } = knapsackFrames(bag).at(-1)!.state
      const top = Math.max(...subsets(bag.items).filter((set) => sum(set.map((x) => x.weight)) <= bag.capacity).map((set) => sum(set.map((x) => x.value))))
      expect(best.at(-1)!.at(-1)).toBe(top)
      expect(sum(packed.map((i) => bag.items[i].value))).toBe(top)
      expect(sum(packed.map((i) => bag.items[i].weight))).toBeLessThanOrEqual(bag.capacity)
    }
  })

  test('explains bad input', () => {
    const error = (items: string, capacity = '9') => errorOf(knapsackInput.parse({ items, capacity }))
    expect(error('6/30')).toContain('weight 30 is out of range')
    expect(error('6/3 7')).toContain('only has 7')
    expect(error('6/3', '50')).toContain('1 to 12')
    expect(error('6/3', '')).toContain('one whole number')
  })
})

describe('longest common subsequence', () => {
  const inside = (small: string, large: string) => {
    let at = 0
    for (const character of large) if (character === small[at]) at++
    return at === small.length
  }

  test('no common subsequence is longer', () => {
    for (const { a, b } of [lcsInput.initial, { a: 'ABC', b: 'XYZ' }, { a: 'A', b: 'A' }, ...times(120, () => lcsInput.random())]) {
      const { shared, length } = lcsFrames({ a, b }).at(-1)!.state
      expect(inside(shared, a) && inside(shared, b)).toBe(true)
      expect(length.at(-1)!.at(-1)).toBe(shared.length)
      expect(shared.length).toBe(Math.max(...subsets([...a]).map((part) => part.join('')).filter((part) => inside(part, b)).map((part) => part.length)))
    }
  })

  test('explains bad input', () => {
    expect(lcsInput.parse({ a: ' abc ', b: 'c1' })).toEqual({ ok: true, value: { a: 'ABC', b: 'C1' } })
    expect(errorOf(lcsInput.parse({ a: '', b: 'A' }))).toContain('first is empty')
    expect(errorOf(lcsInput.parse({ a: 'A', b: 'A-B' }))).toContain('“-”')
    expect(errorOf(lcsInput.parse({ a: 'ABCDEFGHIJ', b: 'A' }))).toContain('10 characters')
  })
})

describe('matrix chain', () => {
  /** Multiplies any two neighbors first, then whatever is left. */
  function cheapest(p: number[]): number {
    if (p.length < 3) return 0
    return Math.min(...p.slice(1, -1).map((_, i) => p[i] * p[i + 1] * p[i + 2] + cheapest(p.filter((_, at) => at !== i + 1))))
  }

  test('no order takes fewer multiplications', () => {
    for (const p of [chainInput.initial, [2, 3, 4], ...times(60, () => chainInput.random())]) {
      const { cost, split, brackets } = matrixChainFrames(p).at(-1)!.state
      const n = p.length - 1
      expect(cost[1][n]).toBe(cheapest(p))
      expect(brackets).toHaveLength(n - 1)
      // Following the cuts really costs what the table says.
      const price = (i: number, j: number): number => (i === j ? 0 : price(i, split[i][j]!) + price(split[i][j]! + 1, j) + p[i - 1] * p[split[i][j]!] * p[j])
      expect(price(1, n)).toBe(cost[1][n])
    }
  })

  test('matches the textbook example, with (n³ - n) / 6 cuts', () => {
    const frames = matrixChainFrames([30, 35, 15, 5, 10, 20, 25])
    expect(frames.at(-1)!.state.cost[1][6]).toBe(15125)
    expect(frames.at(-1)!.counts['splits tried']).toBe(35)
    expect(frames.at(-1)!.message).toContain('((A1 (A2 A3)) ((A4 A5) A6))')
  })
})

describe('Floyd-Warshall', () => {
  /** One start at a time, checking every edge V - 1 times. */
  function distances({ n, edges }: Graph, start: number) {
    const d = Array<number>(n).fill(Infinity)
    d[start] = 0
    for (let round = 1; round < n; round++) for (const { u, v, w } of edges) d[v] = Math.min(d[v], d[u] + w)
    return d
  }

  test('finds the distance between every pair', () => {
    for (const graph of [warshallInput.initial, ...times(200, () => warshallInput.random())]) {
      const { d } = floydWarshallFrames(graph).at(-1)!.state
      d.forEach((row, start) => expect(row.map((x) => x ?? Infinity)).toEqual(distances(graph, start)))
    }
  })

  test('the marked way really is that long', () => {
    for (const graph of times(60, () => warshallInput.random())) {
      for (const { state, tag } of floydWarshallFrames(graph)) {
        if (tag !== 'better') continue
        const legs = state.way.map((i) => graph.edges[i])
        expect(sum(legs.map((leg) => leg.w))).toBe(state.d[state.i!][state.j!])
        expect([legs[0].u, legs.at(-1)!.v]).toEqual([state.i, state.j])
        legs.slice(1).forEach((leg, i) => expect(leg.u).toBe(legs[i].v))
      }
    }
  })

  test('turns away loops with a negative total', () => {
    expect(errorOf(warshallInput.parse({ edges: 'A>B 2, B>C -5, C>A 1' }))).toContain('negative total')
    expect(warshallInput.parse({ edges: 'A>B 2, B>C -5, C>A 3' }).ok).toBe(true)
  })
})

describe('travelling salesman', () => {
  function shortest({ n, edges }: Graph) {
    const d = (a: number, b: number) => edges.find((e) => (e.u === a && e.v === b) || (e.u === b && e.v === a))!.w
    const go = (at: number, left: number[]): number => (left.length ? Math.min(...left.map((next) => d(at, next) + go(next, left.filter((x) => x !== next)))) : d(at, 0))
    return go(0, Array.from({ length: n - 1 }, (_, i) => i + 1))
  }

  test('no round trip is shorter, and the one shown has that length', () => {
    const three = tourInput.parse({ edges: 'A-B 3, C-B 4, A-C 5' })
    if (!three.ok) throw new Error(three.error)
    for (const graph of [tourInput.initial, three.value, ...times(150, () => tourInput.random())]) {
      const { way, tours } = tourFrames(graph).at(-1)!.state
      const best = shortest(graph)
      expect(Math.min(...tours.filter((t) => t !== null))).toBe(best)
      expect([...way].sort((a, b) => a - b)).toEqual([0, ...Array.from({ length: graph.n }, (_, i) => i)])
      expect(sum(way.slice(1).map((city, i) => graph.edges.find((e) => (e.u === city && e.v === way[i]) || (e.v === city && e.u === way[i]))!.w))).toBe(best)
    }
  })

  test('needs a distance for every pair', () => {
    expect(errorOf(tourInput.parse({ edges: 'A-B 3, B-C 4, A-C 5, C-D 1, A-D 2' }))).toContain('B-D is missing')
    expect(errorOf(tourInput.parse({ edges: 'A-B 3' }))).toContain('at least 3')
  })
})
