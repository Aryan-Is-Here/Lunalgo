import { describe, expect, test } from 'vitest'
import { parseGraph, randomDirected, randomGraph, type Graph } from '../src/algorithms/graph'
import { input as activityInput, type Activity } from '../src/algorithms/greedy/activity-selection/input'
import { activityFrames } from '../src/algorithms/greedy/activity-selection/steps'
import { input as bellmanInput } from '../src/algorithms/greedy/bellman-ford/input'
import { bellmanFordFrames } from '../src/algorithms/greedy/bellman-ford/steps'
import { input as dijkstraInput } from '../src/algorithms/greedy/dijkstra/input'
import { dijkstraFrames } from '../src/algorithms/greedy/dijkstra/steps'
import { input as fractionalInput } from '../src/algorithms/greedy/fractional-knapsack/input'
import { fractionalFrames } from '../src/algorithms/greedy/fractional-knapsack/steps'
import { countSymbols, input as huffmanInput } from '../src/algorithms/greedy/huffman-coding/input'
import { huffmanFrames } from '../src/algorithms/greedy/huffman-coding/steps'
import { input as jobInput, type Job } from '../src/algorithms/greedy/job-sequencing/input'
import { jobFrames } from '../src/algorithms/greedy/job-sequencing/steps'
import { input as treeInput } from '../src/algorithms/greedy/kruskal/input'
import { kruskalFrames } from '../src/algorithms/greedy/kruskal/steps'
import { primFrames } from '../src/algorithms/greedy/prim/steps'
import { randomInt } from '../src/engine/input'
import { blocked, crossing, layoutGraph } from '../src/views/graph'

const times = <T>(count: number, make: () => T) => Array.from({ length: count }, make)
const errorOf = (result: { ok: boolean; error?: string }) => (result.ok ? null : result.error)
const subsets = <T>(items: T[]) => Array.from({ length: 2 ** items.length }, (_, mask) => items.filter((_, i) => mask & (1 << i)))
const sum = (numbers: number[]) => numbers.reduce((total, x) => total + x, 0)

describe('activity selection', () => {
  const cases = [activityInput.initial, ...times(150, () => activityInput.random())]
  const compatible = (list: Activity[]) => {
    const sorted = [...list].sort((a, b) => a.start - b.start)
    return sorted.every((x, i) => i === 0 || x.start >= sorted[i - 1].finish)
  }

  test('fits as many as any other choice', () => {
    for (const activities of cases) {
      const { rows, chosen, rejected } = activityFrames(activities).at(-1)!.state
      const picked = rows.filter((row) => chosen.includes(row.name))
      expect(compatible(picked)).toBe(true)
      expect(picked.length).toBe(Math.max(...subsets(activities).filter(compatible).map((set) => set.length)))
      expect(chosen.length + rejected.length).toBe(activities.length)
    }
  })

  test('explains bad input', () => {
    const parse = (activities: string) => activityInput.parse({ activities })
    expect(parse('1-4, 3–5; (0, 6)')).toEqual({ ok: true, value: [{ start: 1, finish: 4 }, { start: 3, finish: 5 }, { start: 0, finish: 6 }] })
    expect(errorOf(parse('5-5'))).toContain('has to come after')
    expect(errorOf(parse('1-4 5'))).toContain('only has 5')
    expect(errorOf(parse('1-40'))).toContain('finish 40 is out of range')
    expect(errorOf(parse('one-two'))).toContain('“one”')
    expect(errorOf(parse(' '))).toContain('at least one')
  })
})

test('fractional knapsack packs the most valuable bag', () => {
  for (const { items, capacity } of [fractionalInput.initial, ...times(200, () => fractionalInput.random())]) {
    // At most one item needs cutting, so try every set of whole items with a piece of one more.
    let best = 0
    for (const whole of subsets(items)) {
      const room = capacity - sum(whole.map((item) => item.weight))
      if (room < 0) continue
      const pieces = items.filter((item) => !whole.includes(item)).map((item) => item.value * Math.min(1, room / item.weight))
      best = Math.max(best, sum(whole.map((item) => item.value)) + Math.max(0, ...pieces))
    }
    const { packed, items: sorted } = fractionalFrames({ items, capacity }).at(-1)!.state
    expect(sum(packed.map(({ name, take }) => { const item = sorted.find((x) => x.name === name)!; return (item.value * take) / item.weight }))).toBeCloseTo(best, 6)
    expect(sum(packed.map((p) => p.take))).toBe(Math.min(capacity, sum(items.map((item) => item.weight))))
  }
})

describe('Huffman coding', () => {
  /** The fewest bits any prefix code needs: try all code lengths that satisfy Kraft's inequality. */
  function fewest(counts: number[]) {
    const sorted = [...counts].sort((a, b) => b - a)
    let best = Infinity
    const go = (i: number, length: number, room: number, bits: number) => {
      if (bits >= best) return
      if (i === sorted.length) { best = bits; return }
      for (let l = length; l < sorted.length; l++) if (room >= 2 ** -l) go(i + 1, l, room - 2 ** -l, bits + l * sorted[i])
    }
    go(0, 1, 1, 0)
    return best
  }

  test('no prefix code is shorter', () => {
    for (const value of [huffmanInput.initial, { text: 'a:1 b:1 c:2 d:3 e:5 f:8 g:13 h:21' }, { text: 'ab' }, ...times(150, () => huffmanInput.random())]) {
      const counts = countSymbols(value.text)
      const { codes } = huffmanFrames(value).at(-1)!.state
      const list = Object.values(codes)
      expect(list).toHaveLength(counts.length)
      for (const code of list) for (const other of list) if (code !== other) expect(other.startsWith(code)).toBe(false)
      expect(sum(counts.map(({ symbol, count }) => count * codes[symbol].length))).toBe(fewest(counts.map((c) => c.count)))
    }
  })

  test('reads text or counts, and explains bad input', () => {
    const parse = (text: string) => huffmanInput.parse({ text })
    expect(countSymbols('banana')).toEqual([{ symbol: 'a', count: 3 }, { symbol: 'b', count: 1 }, { symbol: 'n', count: 2 }])
    expect(countSymbols('b:2, a=7')).toEqual([{ symbol: 'a', count: 7 }, { symbol: 'b', count: 2 }])
    expect(errorOf(parse('aaaa'))).toContain('2 different')
    expect(errorOf(parse('abcdefghi'))).toContain('9 different')
    expect(errorOf(parse('a:0 b:4'))).toContain('from 1 to 999')
    expect(errorOf(parse('a:1 a:4'))).toContain('twice')
    expect(errorOf(parse('naïve'))).toContain('“ï”')
  })
})

test('job sequencing earns as much as any other plan', () => {
  // A set of jobs can be done in time if, sorted by deadline, job number i is due at i or later.
  const possible = (jobs: Job[]) => [...jobs].sort((a, b) => a.deadline - b.deadline).every((job, i) => job.deadline >= i + 1)
  for (const jobs of [jobInput.initial, ...times(200, () => jobInput.random())]) {
    const { state, vars } = jobFrames(jobs).at(-1)!
    expect(vars.profit).toBe(Math.max(...subsets(jobs).filter(possible).map((set) => sum(set.map((job) => job.profit)))))
    const done = state.slots!.filter((name) => name !== null)
    expect(done.length + state.dropped.length).toBe(jobs.length)
    state.slots!.forEach((name, i) => { if (name !== null) expect(state.jobs.find((job) => job.name === name)!.deadline).toBeGreaterThan(i) })
  }
})

describe('minimum spanning trees', () => {
  /** Tries every set of n - 1 edges. */
  function lightest({ n, edges }: Graph) {
    let best = Infinity
    for (const set of subsets(edges)) {
      if (set.length !== n - 1) continue
      const group = Array.from({ length: n }, (_, v) => v)
      for (const { u, v } of set) {
        const [from, to] = [group[u], group[v]]
        group.forEach((g, i) => { if (g === from) group[i] = to })
      }
      if (new Set(group).size === 1) best = Math.min(best, sum(set.map((edge) => edge.w)))
    }
    return best
  }

  test('Kruskal and Prim find the lightest one, from any start', () => {
    for (const graph of [treeInput.initial, ...times(80, () => treeInput.random())]) {
      const best = lightest(graph)
      expect(kruskalFrames(graph).at(-1)!.vars.weight).toBe(best)
      for (let start = 0; start < graph.n; start++) expect(primFrames({ ...graph, start }).at(-1)!.vars.weight).toBe(best)
    }
  })

  test('cope with a graph in two parts', () => {
    const parsed = treeInput.parse({ edges: 'a-b 4, C D: 7, d-e (2), ce 1' })
    if (!parsed.ok) throw new Error(parsed.error)
    expect(kruskalFrames(parsed.value).at(-1)!.message).toContain('2 separate parts')
    expect(kruskalFrames(parsed.value).at(-1)!.vars.weight).toBe(7)
    expect(primFrames({ ...parsed.value, start: 1 }).at(-1)!.message).toContain('C, D and E')
  })
})

describe('shortest paths', () => {
  /** All pairs, by trying every vertex as a stop in between. */
  function all({ n, edges }: Graph) {
    const d = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : Infinity)))
    for (const { u, v, w } of edges) d[u][v] = Math.min(d[u][v], w)
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j])
    return d
  }

  test('Dijkstra finds every distance, from any start', () => {
    for (const graph of [dijkstraInput.initial, ...times(120, () => dijkstraInput.random())]) {
      const d = all(graph)
      for (let start = 0; start < graph.n; start++) {
        const { best, done } = dijkstraFrames({ ...graph, start }).at(-1)!.state
        expect(best.map((x) => x ?? Infinity)).toEqual(d[start])
        expect(new Set(done).size).toBe(done.length)
      }
    }
  })

  test('Bellman-Ford finds every distance, or a real negative cycle', () => {
    let cycles = 0
    for (const graph of [bellmanInput.initial, ...times(300, () => bellmanInput.random())]) {
      const d = all(graph)
      for (let start = 0; start < graph.n; start++) {
        const { history, cycle } = bellmanFordFrames({ ...graph, start }).at(-1)!.state
        const trapped = d.some((row, v) => row[v] < 0 && d[start][v] < Infinity)
        expect(cycle.length > 0).toBe(trapped)
        if (trapped) {
          cycles++
          expect(sum(cycle.map((i) => graph.edges[i].w))).toBeLessThan(0)
          cycle.forEach((edge, i) => expect(graph.edges[edge].v).toBe(graph.edges[cycle[(i + 1) % cycle.length]].u))
        } else expect(history.at(-1)!.map((x) => x ?? Infinity)).toEqual(d[start])
      }
    }
    expect(cycles).toBeGreaterThan(20)
  })
})

describe('graphs', () => {
  test('are read in many styles', () => {
    const rules = { directed: true, vertices: 7, edges: 12, low: -99, high: 99 }
    const value = { n: 3, edges: [{ u: 0, v: 1, w: 4 }, { u: 1, v: 2, w: -2 }] }
    for (const text of ['A>B 4, B>C -2', 'a->b:4 b->c:-2', 'A→B 4; B→C (-2)', 'AB4 BC-2', 'A B 4\nB C -2']) expect(parseGraph(text, rules)).toEqual({ ok: true, value })
  })

  test('explain what is wrong', () => {
    const error = (edges: string) => errorOf(treeInput.parse({ edges }))
    expect(error('A-B 4, B-C')).toContain('“B-C”')
    expect(error('')).toContain('at least one')
    expect(error('A-A 4')).toContain('same place')
    expect(error('A-B 4, B-A 5')).toContain('twice')
    expect(error('A-Z 4')).toContain('A to G')
    expect(error('A-B 400')).toContain('1 to 99')
    expect(errorOf(dijkstraInput.parse({ edges: 'A>B -4', start: 'A' }))).toContain('Bellman-Ford')
    expect(errorOf(dijkstraInput.parse({ edges: 'A>B 4', start: 'C' }))).toContain('A to B')
    expect(dijkstraInput.parse({ edges: 'A>B 4, B>A 5', start: 'b' }).ok).toBe(true)
  })

  test('are drawn without crossings, and with readable weights', () => {
    for (const make of [randomGraph, randomDirected]) {
      for (let i = 0; i < 60; i++) {
        const n = randomInt(3, 7)
        const { edges } = make({ n, edges: n + randomInt(0, 4), weight: () => 1 })
        const { spots, labels } = layoutGraph(n, edges)
        edges.forEach((edge, k) => {
          expect(blocked(spots, edge)).toBe(false)
          for (const other of edges.slice(0, k)) expect(crossing(spots, edge, other)).toBe(false)
          for (const label of labels.slice(0, k)) expect(Math.hypot(label.x - labels[k].x, label.y - labels[k].y)).toBeGreaterThan(18)
          for (const spot of spots) expect(Math.hypot(spot.x - labels[k].x, spot.y - labels[k].y)).toBeGreaterThan(30)
        })
      }
    }
  })
})
