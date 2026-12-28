import { describe, expect, test } from 'vitest'
import { growthTex, lnAt } from '../src/solver/growth'
import { classify, recurrenceTex, solve, type Recurrence } from '../src/solver/model'
import { parseGuess, parseRecurrence } from '../src/solver/parse'
import { read, textbook } from './recurrences'
import { num, type Frac } from '../src/solver/fraction'

const errorOf = (text: string) => {
  const parsed = parseRecurrence(text)
  if (!parsed.ok) return parsed.error
  const result = classify(parsed.value)
  return result.ok ? null : result.error
}

describe('answers', () => {
  test.each(textbook)('%s', (text, expected) => {
    expect(growthTex(solve(read(text)).growth)).toBe(expected)
  })
})

const lnSum = (values: number[]) => {
  const top = Math.max(...values)
  return top === -Infinity ? top : top + Math.log(values.reduce((sum, v) => sum + Math.exp(v - top), 0))
}

/** ln T(n) at a few growing sizes, by running the recurrence itself. */
function run({ shape, f }: Recurrence): [lnN: number, lnT: number][] {
  const lnF = (lnN: number) => {
    const total = f.map((t) => ({ sign: Math.sign(t.c.n), ln: Math.log(Math.abs(num(t.c))) + lnAt(t.g, lnN) }))
    const up = lnSum(total.filter((t) => t.sign > 0).map((t) => t.ln))
    const down = lnSum(total.filter((t) => t.sign < 0).map((t) => t.ln))
    return down === -Infinity ? up : down >= up ? -Infinity : up + Math.log1p(-Math.exp(down - up))
  }
  const out: [number, number][] = []
  if (shape.form === 'divide' || shape.form === 'root') {
    // n = b^i, or n = 2^(r^i)
    const [a, b] = shape.form === 'root' ? [shape.a, shape.r] : [shape.parts[0].a, num((shape.parts[0] as { b: Frac }).b)]
    const heavy = shape.form === 'divide' && f[0] && (f[0].g.rate || f[0].g.fact)
    const steps = shape.form === 'root' ? (f[0]?.g.k.num ? 9 : 400) : heavy ? 9 : Math.floor(200000 / Math.max(1, b / 3))
    let ln = 0
    for (let i = 1; i <= steps; i++) {
      const lnN = shape.form === 'divide' ? i * Math.log(b) : b ** i * Math.LN2
      ln = lnSum([Math.log(a) + ln, lnF(lnN)])
      if (i === Math.floor(steps / 10) || i === steps || i === steps - 1) out.push([lnN, ln])
    }
    return heavy || (shape.form === 'root' && f[0]?.g.k.num) ? out.slice(-2) : [out[0], out.at(-1)!]
  }
  if (shape.form === 'uneven') {
    // Few distinct sizes ever come up, so remember them and go up to n = 2^160.
    const seen = new Map<number, number>()
    const T = (lnN: number): number => {
      if (lnN < Math.LN2 - 1e-9) return 0
      const key = Math.round(lnN * 1e6)
      if (!seen.has(key)) seen.set(key, lnSum([lnF(lnN), ...shape.parts.map((p) => Math.log(p.a) + T(lnN - Math.log(num(p.b))))]))
      return seen.get(key)!
    }
    return [40, 160].map((bits) => [bits * Math.LN2, T(bits * Math.LN2)])
  }
  const size = 2 ** 17
  const T = new Float64Array(size + 1)
  for (let n = 3; n <= size; n++) {
    const parts: number[] = [lnF(Math.log(n))]
    if (shape.form === 'factorial') parts.push(Math.log(shape.count === 'n' ? n : n - 1) + T[n - 1])
    else if (shape.form === 'subtract' || shape.form === 'linear') for (const p of shape.parts) parts.push(Math.log(p.a) + T[Math.max(1, n - p.b)])
    T[n] = lnSum(parts)
  }
  return [2 ** 12, size].map((n) => [Math.log(n), T[n]])
}

describe('answers match the recurrence when it is run', () => {
  test.each(textbook)('%s', (text) => {
    const r = read(text)
    const { growth } = solve(r)
    const samples = run(r)
    const [early, late] = samples.map(([lnN, lnT]) => lnT - lnAt(growth, lnN))
    // A missing or extra log factor would shift this by at least 0.3. The
    // second part allows for rounding in the running total of huge values.
    expect(Math.abs(late - early)).toBeLessThan(0.12 + Math.abs(samples[1][1]) * 1e-9)
  })
})

describe('input', () => {
  const tex = (text: string) => recurrenceTex(read(text))

  test('reads the many ways to write the same thing', () => {
    const merge = tex('2T(n/2) + n')
    for (const text of ['T(n) = 2T(n/2) + n', 't(n)=2*t(n/2)+n', 'T(n/2) + T(n/2) + n', 'T(⌊n/2⌋) + T(⌈n/2⌉) + Θ(n)', '2T(0.5n) + O(n)', 'n + 2 T( n / 2 )', '2T(floor(n/2)) + cn']) {
      expect(tex(text), text).toBe(merge)
    }
    const logs = tex('2T(n/2) + n log^2 n')
    for (const text of ['2T(n/2) + n log² n', '2T(n/2) + n (log n)^2', '2T(n/2) + nlg(n)^2', '2T(n/2) + n·ln²n', '2T(n/2) + n*log_10(n)^2', '2T(n/2)+n log n log n']) {
      expect(tex(text), text).toBe(logs)
    }
    expect(tex('T(√n) + 1')).toBe(tex('T(n^(1/2)) + 1'))
    expect(tex('T(n-1) + n²')).toBe(tex('T(n-1) + n^2'))
    expect(tex('7T(n/2) + (n/2)^2')).toContain('\\frac{1}{4}')
    expect(growthTex(read('4T(n/2) + log n^2').lead!.g)).toBe('\\log n')
    expect(growthTex(read('T(n-1) + log 2n').lead!.g)).toBe('\\log n')
    expect(solve(read('T(n-1) + T(0) + n')).growth).toEqual(solve(read('T(n-1) + n')).growth)
  })

  test.each([
    ['', 'Type a recurrence'],
    ['n^2', 'no recursive call'],
    ['2T(n/2) + x', '“x”'],
    ['2T(m/2) + n', '“m”'],
    ['2T(n/2 + n', '“)” is missing'],
    ['2T(n/2)) + n', 'without a matching'],
    ['2T(n/2) +', 'stops too early'],
    ['T(n) + 1', 'get smaller'],
    ['T(2n) + 1', 'get smaller'],
    ['T(n+1) + 1', 'get smaller'],
    ['T(n/2)T(n/2)', 'multiplied'],
    ['T(T(n/2))', 'inside another call'],
    ['nT(n/2) + n', 'number of calls'],
    ['0.5T(n/2) + n', '1/2 of a call'],
    ['T(n/2) + T(n-1)', 'different ways'],
    ['2T(n/2) - n', 'can’t be negative'],
    ['2T(n/2 - 1) + n', 'Mixing division'],
    ['2T(n/2) + log log n', 'log log n'],
    ['2T(n/2) + n^n', 'positive number can be raised'],
    ['2T(n/2) + 1/0', 'divides by zero'],
    ['S(n) = 2T(n/2)', '“S”'],
    ['T(n-1) = 2T(n/2)', 'left side'],
    ['T(n/2) + 99999999', 'too large'],
    ['T(n/2) + (n+1)/(n+2)', 'Dividing by a sum'],
    ['T()', 'nothing between'],
    ['2T(n/2) + (2n)^0.5', 'irrational constant'],
  ])('explains %s', (text, part) => {
    const error = errorOf(text)
    expect(error).toContain(part)
    expect(error).toContain('Try 2T(n/2) + n')
  })

  test('never throws on scrambled input', () => {
    const pieces = ['T', '(', ')', 'n', '/', '2', '+', '-', '^', 'log', 'sqrt', '!', '*', '3', '=', ' ', '999999', '0', '.', 'O']
    let seed = 7
    const next = () => (seed = (seed * 48271) % 2147483647)
    for (let i = 0; i < 20000; i++) {
      const text = Array.from({ length: 1 + (next() % 12) }, () => pieces[next() % pieces.length]).join('')
      expect(() => { const p = parseRecurrence(text); if (p.ok) classify(p.value); parseGuess(text) }, text).not.toThrow()
    }
  })

  test('reads guesses', () => {
    const guess = (text: string) => { const g = parseGuess(text); return g.ok ? growthTex(g.value) : g.error }
    expect(guess('O(n log n)')).toBe('n\\,\\log n')
    expect(guess('T(n) = 3n^2 + n')).toBe('n^{2}')
    expect(guess('n log log n')).toBe('n\\,\\log\\log n')
    expect(guess('n^(log_2 7)')).toBe('n^{\\log_{2} 7}')
    expect(guess('T(n/2)')).toContain('without T')
  })
})
