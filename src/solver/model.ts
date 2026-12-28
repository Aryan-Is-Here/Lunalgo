import { add, comparePowers, frac, fracInline, isInt, num, ONE, powExact, type Frac } from './fraction'
import {
  approx, compare, compareRates, constantGrowth, growth, growthTex, logReal, looseRate, N, plus, rate, real, same, scaled, zero, one,
  type Arg, type Growth, type Rate, type Real,
} from './growth'
import { type Call, type Expression, type Result, type Term, FORMS } from './parse'

export type Shape =
  /** One call size n/b makes it divide and conquer, several make it uneven. */
  | { form: 'divide' | 'uneven'; parts: { a: number; b: Frac }[] }
  | { form: 'subtract' | 'linear'; parts: { a: number; b: number }[] }
  | { form: 'factorial'; count: 'n' | 'n-1' }
  | { form: 'root'; a: number; r: number }

export type Recurrence = {
  shape: Shape
  f: Term[]
  /** The fastest-growing part of f, or null when there is no extra work. */
  lead: Term | null
  calls: Call[]
  notes: string[]
}

export const formNames: Record<Shape['form'], string> = {
  divide: 'Divide and conquer',
  uneven: 'Uneven split',
  subtract: 'Subtract and conquer',
  linear: 'Fibonacci style',
  factorial: 'Factorial',
  root: 'Square root',
}

export function classify({ calls, f, notes }: Expression): Result<Recurrence> {
  const done = (shape: Shape): Result<Recurrence> => ({ ok: true, value: { shape, f, lead: f[0] ?? null, calls, notes } })
  const fail = (error: string): Result<Recurrence> => ({ ok: false, error: `${error} ${FORMS}` })

  if (calls.some((c) => typeof c.count === 'string')) {
    return calls.length === 1
      ? done({ form: 'factorial', count: calls[0].count as 'n' | 'n-1' })
      : fail('nT(n-1) can’t be combined with other calls.')
  }
  const kinds = new Set(calls.map((c) => c.shrink.type))
  if (kinds.size > 1) return fail('These calls shrink the input in different ways. Use only divisions, only subtractions, or a single root.')

  const parts = calls.map((c) => ({ a: c.count as number, shrink: c.shrink }))
  const [first] = parts
  if (first.shrink.type === 'root') {
    return parts.length === 1 ? done({ form: 'root', a: first.a, r: first.shrink.r }) : fail('Only one kind of root call is supported.')
  }
  if (first.shrink.type === 'div') {
    const list = parts.map((p) => ({ a: p.a, b: (p.shrink as { b: Frac }).b })).sort((x, y) => num(x.b) - num(y.b))
    return done({ form: list.length === 1 ? 'divide' : 'uneven', parts: list })
  }
  const list = parts.map((p) => ({ a: p.a, b: (p.shrink as { b: number }).b })).sort((x, y) => x.b - y.b)
  return done({ form: list.length === 1 ? 'subtract' : 'linear', parts: list })
}

/** n/2, 2n/3 */
export const dividedArg = (b: Frac, v = 'n'): Arg => ({ tex: `\\frac{${b.d === 1 ? '' : b.d}${v}}{${b.n}}`, kind: 'frac' })
export const minusArg = (b: number): Arg => ({ tex: `n-${b}`, kind: 'sum' })
export const rootTex = (r: number) => (r === 2 ? '\\sqrt{n}' : `\\sqrt[${r}]{n}`)

export function callArg(call: Call): Arg {
  const { shrink } = call
  if (shrink.type === 'div') return dividedArg(shrink.b)
  if (shrink.type === 'sub') return minusArg(shrink.b)
  return { tex: rootTex(shrink.r), kind: 'atom' }
}

export function sumTex(terms: Term[], arg: Arg = N): string {
  return terms.map((t, i) => {
    const text = scaled(t.c, t.g, arg)
    return i && !text.startsWith('-') ? `+ ${text}` : text
  }).join(' ') || '0'
}

export function callsTex(calls: Call[], fn = 'T') {
  return calls.map((c) => {
    const count = c.count === 1 ? '' : c.count === 'n-1' ? '(n-1)\\,' : `${c.count}\\,`
    return `${count}${fn}\\!\\left(${callArg(c).tex}\\right)`
  }).join(' + ')
}

export const recurrenceTex = (r: Pick<Recurrence, 'calls' | 'f'>) =>
  `T(n) = ${callsTex(r.calls)}${r.f.length ? ` ${r.f[0].c.n < 0 ? '' : '+'} ${sumTex(r.f)}` : ''}`

// ---------------------------------------------------------------- answers

/**
 * Where the work ends up. `leaves`: in the base cases. `root`: in the first
 * call. `balanced`: spread over the levels, which adds a factor. `converges`:
 * balanced on paper, but the levels shrink fast enough to add up to a constant.
 */
export type Regime = 'leaves' | 'balanced' | 'converges' | 'root'
export type Answer = {
  growth: Growth
  /** The growth of the calls alone, with no extra work. */
  home: Growth
  regime: Regime
}

const plusOne = (x: Real) => plus(x, one)

/** Growth of the sum of (log j)^p over log n levels. */
export function sumOverLevels(p: Real): Growth | null {
  if (same(p, real(frac(-1)))) return growth({ q: one })
  return p.num > -1 ? growth({ p: plusOne(p) }) : null
}

/** Growth of the sum of j^k (log j)^p for j up to n, or null when it converges. */
export function sumOverSteps(k: Real, p: Real): Growth | null {
  if (same(k, real(frac(-1)))) return sumOverLevels(p)
  return k.num > -1 ? growth({ k: plusOne(k), p }) : null
}

const combine = (home: Growth, extra: Growth): Growth => ({
  rate: home.rate, fact: home.fact, k: plus(home.k, extra.k), p: plus(home.p, extra.p), q: plus(home.q, extra.q),
})

const settle = (home: Growth, lead: Growth | null, side: number, sum: () => Growth | null): Answer => {
  if (!lead || side < 0) return { growth: home, home, regime: 'leaves' }
  if (side > 0) return { growth: lead, home, regime: 'root' }
  const extra = sum()
  return extra ? { growth: combine(home, extra), home, regime: 'balanced' } : { growth: home, home, regime: 'converges' }
}

/** Σ aᵢ / bᵢ^k compared with 1, exactly whenever the powers are fractions. */
function weigh(parts: { a: number; b: Frac }[], k: Real): number {
  if (parts.length === 1 && k.frac) return comparePowers(frac(parts[0].a), ONE, parts[0].b, k.frac)
  if (k.frac) {
    const powers = parts.map((p) => powExact(p.b, frac(-k.frac!.n, k.frac!.d)))
    if (powers.every((x) => x !== null)) {
      try {
        const total = powers.reduce<Frac>((sum, x, i) => add(sum, frac(x!.n * parts[i].a, x!.d)), frac(0))
        return Math.sign(num(total) - 1)
      } catch (error) { if (!(error instanceof RangeError)) throw error }
    }
  }
  const gap = parts.reduce((sum, p) => sum + p.a * num(p.b) ** -k.num, 0) - 1
  return Math.abs(gap) < 1e-11 ? 0 : Math.sign(gap)
}

/** The p with Σ aᵢ / bᵢ^p = 1. */
export function balancePoint(parts: { a: number; b: Frac }[]): Real {
  if (parts.length === 1) return logReal(parts[0].b, frac(parts[0].a))
  const excess = (p: number) => parts.reduce((sum, x) => sum + x.a * num(x.b) ** -p, 0) - 1
  let [low, high] = [0, 1]
  while (excess(high) > 0) high *= 2
  for (let i = 0; i < 200; i++) {
    const middle = (low + high) / 2
    if (excess(middle) > 0) low = middle
    else high = middle
  }
  for (let d = 1; d <= 6; d++) {
    const guess = real(frac(Math.round(low * d), d))
    if (Math.abs(guess.num - low) < 1e-9 && weigh(parts, guess) === 0) return guess
  }
  return approx(low)
}

const wholeRoots = (disc: number) => {
  let outside = 1
  let inside = disc
  for (let i = 2; i * i <= inside; i++) while (inside % (i * i) === 0) { inside /= i * i; outside *= i }
  return { outside, inside }
}

/** The largest root of x^d = Σ aᵢ x^(d - bᵢ), which sets the growth. */
export function growthRate(parts: { a: number; b: number }[]): { rate: Rate | null; value: number } {
  if (parts.length === 1) {
    const r = rate(frac(parts[0].a), frac(1, parts[0].b))
    return { rate: r, value: r?.num ?? 1 }
  }
  const excess = (x: number) => parts.reduce((sum, p) => sum + p.a * x ** -p.b, 0) - 1
  let [low, high] = [1, 2]
  while (excess(high) > 0) high *= 2
  for (let i = 0; i < 200; i++) {
    const middle = (low + high) / 2
    if (excess(middle) > 0) low = middle
    else high = middle
  }
  const whole = Math.round(low)
  const exact = parts.reduce((sum, p) => sum + p.a / whole ** p.b, 0) - 1
  if (Math.abs(whole - low) < 1e-9 && Math.abs(exact) < 1e-12) return { rate: rate(frac(whole), ONE), value: whole }

  if (parts.length === 2 && parts[0].b === 1 && parts[1].b === 2) {
    const p = parts[0].a
    const { outside, inside } = wholeRoots(p * p + 4 * parts[1].a)
    const halved = p % 2 === 0 && outside % 2 === 0
    const [left, right] = halved ? [p / 2, outside / 2] : [p, outside]
    const top = `${left}+${right === 1 ? '' : right}\\sqrt{${inside}}`
    return { rate: looseRate(low, `\\left(${halved ? top : `\\frac{${top}}{2}`}\\right)`), value: low }
  }
  return { rate: looseRate(low, `(${approx(low).tex})`), value: low }
}

export function solve({ shape, lead }: Pick<Recurrence, 'shape' | 'lead'>): Answer {
  const f = lead?.g ?? null

  if (shape.form === 'divide' || shape.form === 'uneven') {
    const home = growth({ k: balancePoint(shape.parts) })
    const steep = f ? (f.fact ? 1 : compareRates(f.rate, null)) : 0
    const side = f ? steep || -weigh(shape.parts, f.k) : -1
    return settle(home, f, side, () => sumOverLevels(f!.p))
  }

  if (shape.form === 'subtract' || shape.form === 'linear') {
    const home = growth({ rate: growthRate(shape.parts).rate })
    const side = f ? (f.fact ? 1 : compareRates(f.rate, home.rate)) : -1
    return settle(home, f, side, () => sumOverSteps(f!.k, f!.p))
  }

  if (shape.form === 'factorial') {
    const home = growth({ fact: true, k: shape.count === 'n' ? zero : real(frac(-1)) })
    // Dividing by n! (or (n-1)!) turns this into a plain sum.
    const side = f?.fact ? compareRates(f.rate, null) : -1
    return settle(home, f, side, () => sumOverSteps(shape.count === 'n' ? f!.k : plusOne(f!.k), f!.p))
  }

  if (shape.form !== 'root') throw new Error('Unknown form')

  // With m = log n this is S(m) = aS(m/r) + f(2^m), so log n plays the part of n.
  const p = logReal(frac(shape.r), frac(shape.a))
  const home = growth({ p })
  if (!f) return settle(home, f, -1, () => null)
  const steep = f.fact ? 1 : compareRates(f.rate, null) || Math.sign(f.k.num)
  const side = steep || -weigh([{ a: shape.a, b: frac(shape.r) }], f.p)
  return settle(home, f, side, () => growth({ q: one }))
}

export const answerTex = (a: Answer) => `T(n) = \\Theta\\!\\left(${growthTex(a.growth)}\\right)`
export const isFlat = (g: Growth) => compare(g, constantGrowth) === 0
export const inline = (f: Frac) => (isInt(f) ? `${f.n}` : `(${fracInline(f)})`)
