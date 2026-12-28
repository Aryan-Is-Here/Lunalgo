import katex from 'katex'
import { describe, expect, test } from 'vitest'
import { sections } from '../src/algorithms/catalog'
import { read } from '../src/solver'
import { costSteps } from '../src/solver/costs'
import { growthTex } from '../src/solver/growth'
import { examples, linkFor, links, surprises } from '../src/solver/links'
import { solve } from '../src/solver/model'
import { parseGuess } from '../src/solver/parse'
import { checkGuess, growthTable, levelShape, short } from '../src/solver/values'
import { read as open, textbook } from './recurrences'

const render = (tex: string) => katex.renderToString(tex, { throwOnError: true, strict: 'error' })
const answer = (text: string) => {
  const result = read(text)
  if (!result.ok) throw new Error(`${text}: ${result.error}`)
  return growthTex(result.value.answer.growth)
}

describe('links from algorithm pages', () => {
  const ids = sections.flatMap((s) => s.entries.map((e) => e.id))

  test('point at real algorithms, and every finished one has a link', () => {
    for (const id of Object.keys(links)) expect(ids).toContain(id)
    for (const entry of sections.flatMap((s) => s.entries)) if (entry.load) expect(linkFor(entry.id), entry.id).toBeDefined()
    expect(linkFor('constructor')).toBeUndefined()
    expect(linkFor(null)).toBeUndefined()
  })

  test.each([
    ['merge-sort', ['n\\,\\log n']],
    ['quick-sort', ['n^{2}', 'n\\,\\log n']],
    ['heap-sort', ['\\log n']],
    ['convex-hull', ['n^{2}', 'n\\,\\log n']],
    ['binary-search', ['\\log n']],
    ['strassen', ['n^{\\log_{2} 7}']],
    ['n-queens', ['n!']],
    ['sudoku', ['9^{n}']],
    ['subset-sum', ['2^{n}']],
    ['graph-coloring', ['3^{n}']],
    ['hamiltonian-cycle', ['(n-1)!']],
  ])('%s has the textbook cost', (id, expected) => {
    expect(links[id].items.flatMap((item) => ('recurrence' in item ? answer(item.recurrence) : []))).toEqual(expected)
  })

  test('label the cases when there are several', () => {
    for (const { items } of Object.values(links)) if (items.length > 1) for (const item of items) expect(item.label).toBeTruthy()
  })
})

test('every example and random recurrence can be solved', () => {
  expect(new Set(surprises).size).toBe(surprises.length)
  for (const text of [...examples, ...surprises]) expect(() => answer(text)).not.toThrow()
  const forms = new Set(examples.map((text) => open(text).shape.form))
  expect([...forms].sort()).toEqual(['divide', 'factorial', 'linear', 'root', 'subtract', 'uneven'])
})

test('cost derivations render and fill in one line per step', () => {
  for (const item of Object.values(links).flatMap((l) => l.items)) {
    if (!('cost' in item)) continue
    const steps = costSteps(item.cost)
    expect(steps.filter((s) => s.mark === 'answer')).toHaveLength(1)
    expect(steps.at(-1)!.row).toBe(item.cost.lines.length)
    for (const step of steps) {
      expect(step.text.split('$').length % 2).toBe(1)
      for (const tex of [...(step.tex ?? []), ...step.text.split('$').filter((_, i) => i % 2)]) expect(() => render(tex), tex).not.toThrow()
    }
  }
})

describe('numbers beside a derivation', () => {
  test('short numbers', () => {
    expect([1, 3, 0.5, 1.018, 25, 13529].map((x) => short(Math.log(x)))).toEqual(['1', '3', '0.50', '1.02', '25', '13529'])
    expect(short(100 * Math.LN10)).toBe('1.0 \\cdot 10^{100}')
    expect(short(-Infinity)).toBe('0')
  })

  test('T(n-1) + T(n-2) with no extra work is Fibonacci', () => {
    const { rows } = growthTable(open('T(n-1) + T(n-2)'))
    expect(rows.slice(0, 5).map((r) => r.value)).toEqual(['2', '3', '5', '13', '55'])
    expect(rows.at(-1)!.ratio).toBe('1.6180')
  })

  test.each(textbook)('%s', (text) => {
    const r = open(text)
    const shape = levelShape(r)
    if (shape) {
      expect(Math.max(...shape.bars.map((b) => b.share))).toBe(1)
      for (const bar of shape.bars) if (bar.label !== 'all') expect(() => render(bar.label), bar.label).not.toThrow()
    }
    const guesses = ['n', '2^n', 'log n'].map((guess) => {
      const parsed = parseGuess(guess)
      if (!parsed.ok) throw new Error(parsed.error)
      return parsed.value
    })
    for (const guess of [solve(r).growth, ...guesses]) {
      const check = checkGuess(r, guess)
      expect(check.rows.length, text).toBeGreaterThan(0)
      for (const row of check.rows) expect(() => { render(row.n); render(row.ratio) }).not.toThrow()
    }
  })
})
