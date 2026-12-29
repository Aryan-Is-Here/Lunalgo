import { describe, expect, test } from 'vitest'
import { input as coloringInput, type ColoringInput } from '../src/algorithms/backtracking/graph-coloring/input'
import { coloringFrames } from '../src/algorithms/backtracking/graph-coloring/steps'
import { input as cycleInput } from '../src/algorithms/backtracking/hamiltonian-cycle/input'
import { cycleFrames } from '../src/algorithms/backtracking/hamiltonian-cycle/steps'
import { queensFrames } from '../src/algorithms/backtracking/n-queens/steps'
import type { SearchTree } from '../src/algorithms/backtracking/search'
import { input as subsetInput } from '../src/algorithms/backtracking/subset-sum/input'
import { subsetFrames } from '../src/algorithms/backtracking/subset-sum/steps'
import { input as sudokuInput, related, type SudokuInput } from '../src/algorithms/backtracking/sudoku/input'
import { sudokuFrames } from '../src/algorithms/backtracking/sudoku/steps'
import type { Graph } from '../src/algorithms/graph'
import type { Frame } from '../src/engine/types'

const times = <T>(count: number, make: () => T) => Array.from({ length: count }, make)
const errorOf = (result: { ok: boolean; error?: string }) => (result.ok ? null : result.error)

function* orders(items: number[]): Generator<number[]> {
  if (!items.length) yield []
  for (const [i, item] of items.entries()) for (const rest of orders(items.toSpliced(i, 1))) yield [item, ...rest]
}
function* words(length: number, letters: number): Generator<number[]> {
  if (!length) yield []
  else for (const rest of words(length - 1, letters)) for (let x = 1; x <= letters; x++) yield [...rest, x]
}

/** Rules every search tree has to keep, whatever the problem. */
function checkTree(frames: Frame<{ tree: SearchTree }>[], solutions: number) {
  const { tries } = frames[0].state.tree
  const last = frames.at(-1)!.state.tree.fates
  expect(last.length).toBe(tries.length)
  expect([...last].filter((fate) => fate === '*')).toHaveLength(solutions)
  tries.forEach(({ parent, step }, i) => {
    if (parent !== null) expect(parent).toBeLessThan(i)
    // The step a click jumps to shows that very choice.
    if (i) expect(frames[step].state.tree.at).toBe(i)
    if ('x*'.includes(last[i])) expect(tries.some((t) => t.parent === i)).toBe(false)
  })
  let before = ''
  for (const { state: { tree } } of frames) {
    expect(tree.fates.length).toBeGreaterThanOrEqual(before.length)
    // A choice that was ruled out or given up never comes back.
    ;[...before].forEach((fate, i) => { if ('x-*'.includes(fate)) expect(tree.fates[i]).toBe(fate) })
    before = tree.fates
  }
}

describe('N-Queens', () => {
  test.each([1, 2, 3, 4, 5, 6, 7])('%i queens', (n) => {
    const frames = queensFrames(n)
    const first = [...orders(times(n, () => 0).map((_, i) => i))].find((q) => q.every((c, r) => q.slice(0, r).every((d, s) => Math.abs(c - d) !== r - s)))
    expect(frames.at(-1)!.state.queen).toEqual(first ?? [])
    checkTree(frames, first ? 1 : 0)
  })
})

describe('sudoku', () => {
  const complete = ({ size, cells }: { size: 4 | 9; cells: string }) =>
    [...cells].every((x, i) => x !== '0' && related(size, i).every((j) => cells[j] !== x))

  test('fills every cell by the rules and keeps the given ones', () => {
    for (const puzzle of [sudokuInput.initial, ...times(40, () => sudokuInput.random())]) {
      const frames = sudokuFrames(puzzle)
      const { state } = frames.at(-1)!
      expect(complete(state)).toBe(true)
      ;[...puzzle.cells].forEach((x, i) => { if (x !== '0') expect(state.cells[i]).toBe(x) })
      checkTree(frames, 1)
    }
  })

  test('each cell has as many related cells as it should', () => {
    for (let i = 0; i < 81; i++) expect(related(9, i)).toHaveLength(20)
    for (let i = 0; i < 16; i++) expect(related(4, i)).toHaveLength(7)
  })

  test('proves that a puzzle has no solution', () => {
    const hopeless: SudokuInput = { size: 4, cells: '1230000400000000' }
    const frames = sudokuFrames(hopeless)
    expect(frames.at(-1)!.message).toContain('no solution')
    expect(frames.at(-1)!.state.cells).toBe(hopeless.cells)
    checkTree(frames, 0)
  })

  test('explains bad input', () => {
    const error = (grid: string, size = '4') => errorOf(sudokuInput.parse({ size, grid }))
    expect(error('1... .... .... ....')).toBeNull()
    expect(error('1...')).toContain('4 cells')
    expect(error('5... .... .... ....')).toContain('“5”')
    expect(error('1..1 .... .... ....')).toContain('twice in row 0')
    expect(error('1... 1... .... ....')).toContain('twice in column 0')
    expect(error('1... .1.. .... ....')).toContain('twice in the box')
    expect(error('.'.repeat(80) + '1', '9')).toContain('more than')
  })
})

describe('subset sum', () => {
  test('finds exactly the subsets that brute force finds', () => {
    const inputs = [subsetInput.initial, { numbers: [3, 3, 3], target: 6 }, { numbers: [5], target: 5 }, { numbers: [5], target: 9 }, { numbers: [1, 2, 3, 4, 5, 6, 7], target: 14 }, ...times(150, () => subsetInput.random())]
    for (const { numbers, target } of inputs) {
      const all = Array.from({ length: 2 ** numbers.length }, (_, mask) => numbers.filter((_, i) => mask & (1 << i))).filter((set) => set.reduce((a, b) => a + b, 0) === target)
      const frames = subsetFrames({ numbers, target })
      expect(frames.at(-1)!.state.found.map(String).sort()).toEqual(all.map(String).sort())
      checkTree(frames, all.length)
    }
  })

  test('explains bad input', () => {
    const error = (numbers: string, target = '9') => errorOf(subsetInput.parse({ numbers, target }))
    expect(error('1, 2')).toBeNull()
    expect(error('1, 0')).toContain('out of range')
    expect(error('1, 2', 'x')).toContain('one whole number')
    expect(error('1 2 3 4 5 6 7 8')).toContain('up to 7')
  })
})

const joined = ({ edges }: Graph, a: number, b: number) => edges.some(({ u, v }) => (u === a && v === b) || (u === b && v === a))

describe('graph coloring', () => {
  test('finds a coloring exactly when there is one', () => {
    const triangle: ColoringInput = { n: 3, edges: [{ u: 0, v: 1, w: 0 }, { u: 1, v: 2, w: 0 }, { u: 0, v: 2, w: 0 }], colors: 2 }
    for (const input of [coloringInput.initial, triangle, { ...triangle, colors: 3 }, { ...triangle, colors: 4 }, ...times(120, () => coloringInput.random())]) {
      const works = (color: number[]) => input.edges.every(({ u, v }) => color[u] !== color[v])
      const possible = [...words(input.n, input.colors)].some(works)
      const frames = coloringFrames(input)
      const { color } = frames.at(-1)!.state
      expect(frames.at(-1)!.tag).toBe(possible ? 'solved' : 'stuck')
      if (possible) expect(works(color) && color.every((c) => c >= 1 && c <= input.colors)).toBe(true)
      checkTree(frames, possible ? 1 : 0)
    }
  })

  test('reads edges without weights and explains bad input', () => {
    const read = (edges: string, colors = '3') => coloringInput.parse({ edges, colors })
    expect(read('a-b, BC  c–a')).toEqual({ ok: true, value: { n: 3, edges: [{ u: 0, v: 1, w: 0 }, { u: 1, v: 2, w: 0 }, { u: 2, v: 0, w: 0 }], colors: 3 } })
    expect(errorOf(read('A-B 4'))).toContain('two letters, like A-B')
    expect(errorOf(read('A-B, B-A'))).toContain('twice')
    expect(errorOf(read('A-H'))).toContain('A to G')
    expect(errorOf(read('A-B', '5'))).toContain('1 to 4')
  })
})

describe('Hamiltonian cycle', () => {
  test('finds a cycle exactly when there is one', () => {
    for (const graph of [cycleInput.initial, ...times(150, () => cycleInput.random())]) {
      const rest = Array.from({ length: graph.n - 1 }, (_, i) => i + 1)
      const works = (order: number[]) => [0, ...order].every((v, i) => joined(graph, v, order[i] ?? 0))
      const possible = [...orders(rest)].some(works)
      const frames = cycleFrames(graph)
      const { path } = frames.at(-1)!.state
      if (possible) {
        expect(path).toHaveLength(graph.n + 1)
        expect(new Set(path).size).toBe(graph.n)
        expect(works(path.slice(1, -1))).toBe(true)
      } else expect(frames.at(-1)!.message).toContain('no Hamiltonian cycle')
      checkTree(frames, possible ? 1 : 0)
    }
  })

  test('refuses what nobody could follow', () => {
    expect(errorOf(cycleInput.parse({ edges: 'A-B' }))).toContain('at least 3')
    // Everything joined except to G, which hangs on by one edge.
    expect(errorOf(cycleInput.parse({ edges: 'AB AC AD AE BC BD BE CD CE DE AF BF CF AG' }))).toContain('more than')
  })
})
