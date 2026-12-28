import katex from 'katex'
import { describe, expect, test } from 'vitest'
import { derive, read as open } from '../src/solver'
import { num } from '../src/solver/fraction'
import { compare, growthTex, lnAt, type Growth } from '../src/solver/growth'
import { solve } from '../src/solver/model'
import { parseGuess } from '../src/solver/parse'
import { lnCalls, makePlan, subject, substitution } from '../src/solver/substitution'
import type { Step } from '../src/solver/types'
import { read, textbook } from './recurrences'

const render = (tex: string) => katex.renderToString(tex, { throwOnError: true, strict: 'error' })

function checkWriting(steps: Step[]) {
  for (const step of steps) {
    const math = [...(step.tex ?? []), ...step.text.split('$').filter((_, i) => i % 2)]
    expect(step.text.split('$').length % 2, step.text).toBe(1)
    for (const tex of math) expect(() => render(tex), tex).not.toThrow()
    expect(`${step.text} ${math.join(' ')}`).not.toMatch(/NaN|undefined|Infinity|null|\[object|\{\}\^/)
  }
}

describe.each(textbook)('%s', (text, expected) => {
  const solved = open(text)
  if (!solved.ok) throw new Error(solved.error)
  const { recurrence, methods } = solved.value

  test.each(methods)('%s', (method) => {
    const result = derive(recurrence, method)
    if (!result.applies) {
      expect(result.reason).toMatch(/\.$/)
      const other = derive(recurrence, result.instead)
      expect(other.applies).toBe(true)
      return
    }
    checkWriting(result.steps)
    const answers = result.steps.filter((s) => s.mark === 'answer')
    expect(answers).toHaveLength(1)
    expect(answers[0].tex!.join()).toContain(`\\Theta\\!\\left(${expected}\\right)`)
  })
})

const lnPlus = (a: number, b: number) => { const top = Math.max(a, b); return top === -Infinity ? top : top + Math.log(Math.exp(a - top) + Math.exp(b - top)) }

describe('constants in the proofs really close the inequality', () => {
  test.each(textbook)('%s', (text) => {
    const r = read(text)
    const { calls, f, answer } = subject(r)
    const plan = makePlan(calls, f, answer)
    const { target, h } = plan
    if (!h) return
    const quick = Boolean(h.rate || h.fact)
    const samples = calls.divides ? (quick ? [3, 4, 5] : [200, 1000, 5000]) : [1e3, 1e4, 1e5].map(Math.log)

    for (const ln of samples) {
      const work = lnAt(h, ln)
      const near = 1e-9 + Math.abs(lnAt(target, ln)) * 1e-14
      const exactF = f.reduce((sum, t) => sum + num(t.c) * Math.exp(lnAt(t.g, ln) - work), 0)
      if (ln > 8 || f.length === 1) {
        expect(exactF).toBeLessThanOrEqual(plan.fHigh + 1e-9)
        expect(exactF).toBeGreaterThanOrEqual(plan.fLow - 1e-9)
      }
      if (plan.kind === 'strengthen') {
        // d·(Σ calls of the subtracted term) ≥ d·(the term) + f
        const m = plan.minus!
        expect(lnCalls(calls, m, ln) + near).toBeGreaterThanOrEqual(lnPlus(lnAt(m, ln), Math.log(plan.fHigh / plan.upper) + work))
        expect(lnCalls(calls, target, ln)).toBeCloseTo(lnAt(target, ln), calls.divides ? 6 : 4)
      } else {
        // Compared as shares of the target, where the sliver is what matters.
        const upper = lnPlus(lnCalls(calls, target, ln), Math.log(plan.fHigh / plan.upper) + work)
        expect(upper).toBeLessThanOrEqual(lnAt(target, ln) + near)
        if (plan.kind === 'balance') {
          const lower = lnPlus(lnCalls(calls, target, ln), Math.log(plan.fLow / plan.lower) + work)
          expect(lower).toBeGreaterThanOrEqual(lnAt(target, ln) - near)
        }
      }
    }
  })
})

describe('guesses', () => {
  const verdict = (recurrence: string, guess: string) => {
    const g = parseGuess(guess)
    if (!g.ok) throw new Error(g.error)
    const result = substitution(read(recurrence), g.value)
    if (!result.applies) throw new Error('should apply')
    checkWriting(result.steps)
    if (result.steps.some((s) => s.mark === 'answer')) return 'exact'
    return result.steps.some((s) => s.text.includes('true upper bound') || s.text.includes('very loose')) ? 'too large' : 'too small'
  }

  test.each([
    ['2T(n/2) + n', 'n log n', 'exact'],
    ['2T(n/2) + n', 'n', 'too small'],
    ['2T(n/2) + n', 'n^2', 'too large'],
    ['2T(n/2) + n', 'n log^2 n', 'too large'],
    ['2T(n/2) + n', '2^n', 'too large'],
    ['2T(n/2) + n', '1', 'too small'],
    ['4T(n/2) + n', 'n^2 / log n', 'too small'],
    ['7T(n/2) + n^2', 'n^2.81', 'too large'],
    ['7T(n/2) + n^2', 'n^2.8', 'too small'],
    ['7T(n/2) + n^2', 'n^(log_2 7)', 'exact'],
    ['T(n-1) + n', 'n', 'too small'],
    ['T(n-1) + n', 'n^2', 'exact'],
    ['T(n-1) + T(n-2) + 1', '2^n', 'too large'],
    ['T(n-1) + T(n-2) + 1', '1.5^n', 'too small'],
    ['T(n-1) + T(n-2) + 1', 'n^5', 'too small'],
    ['T(sqrt(n)) + 1', 'log log n', 'exact'],
    ['T(sqrt(n)) + 1', 'log n', 'too large'],
    ['T(sqrt(n)) + 1', '2^n', 'too large'],
    ['2T(sqrt(n)) + log n', 'log n', 'too small'],
    ['nT(n-1) + n', '2^n', 'too small'],
    ['nT(n-1) + n', 'n!', 'exact'],
    ['nT(n-1) + n', 'n n!', 'too large'],
    ['(n-1)T(n-1) + n', '(n-1)!', 'exact'],
    ['(n-1)T(n-1) + n', 'n!', 'too large'],
    ['T(n/3) + T(2n/3) + n', 'n', 'too small'],
    ['T(n/2) + 1/n', '1', 'exact'],
  ])('%s with %s is %s', (recurrence, guess, expected) => {
    expect(verdict(recurrence, guess)).toBe(expected)
  })

  test('the verdict always agrees with the growth of the answer', () => {
    const guesses = ['1', 'log log n', 'log n', 'sqrt(n)', 'n', 'n log n', 'n log log n', 'n^2', 'n^3', '2^n', 'n 2^n', '3^n', 'n!', 'n/log n']
    for (const [text] of textbook) {
      const answer: Growth = solve(read(text)).growth
      if (!derive(read(text), 'substitution').applies) continue
      for (const guess of guesses) {
        const g = parseGuess(guess)
        if (!g.ok) throw new Error(g.error)
        const side = compare(g.value, answer)
        expect(verdict(text, guess), `${text} with ${guess}, answer ${growthTex(answer)}`).toBe(side === 0 ? 'exact' : side > 0 ? 'too large' : 'too small')
      }
    }
  })
})
