import { comparePowers, eq, frac, fracInline, isInt, mul, num, ONE, powExact, powInt, ZERO, add, type Frac } from './fraction'

/** An exponent: usually a fraction, sometimes a logarithm such as log_2 7. */
export type Real = { num: number; frac?: Frac; tex: string }

export const real = (f: Frac): Real => ({ num: num(f), frac: f, tex: fracInline(f) })
export const zero = real(ZERO)
export const one = real(ONE)
export const approx = (x: number): Real => ({ num: x, tex: `${Math.floor(x * 1000) / 1000}\\ldots` })
export const same = (a: Real, b: Real) => (a.frac && b.frac ? eq(a.frac, b.frac) : Math.abs(a.num - b.num) < 1e-12)

export function plus(a: Real, b: Real): Real {
  if (a.frac && b.frac) return real(add(a.frac, b.frac))
  if (same(a, zero)) return b
  if (same(b, zero)) return a
  const total = a.num + b.num
  return b.num < 0 ? { num: total, tex: `${a.tex}${b.tex}` } : { num: total, tex: `${a.tex}+${b.tex}` }
}

/** log_b(a), as a fraction when it is one. */
export function logReal(b: Frac, a: Frac): Real {
  const value = Math.log(num(a)) / Math.log(num(b))
  for (let d = 1; d <= 8; d++) {
    const f = frac(Math.round(value * d), d)
    if (Math.abs(num(f) - value) < 1e-9 && comparePowers(b, f, a, ONE) === 0) return real(f)
  }
  return { num: value, tex: `\\log_{${fracInline(b)}} ${isInt(a) ? a.n : `(${fracInline(a)})`}` }
}

/** The r in r^n. */
export type Rate = { num: number; pow: (exponent: string) => string; exact?: { base: Frac; e: Frac } }

/** (base^e)^n, simplified, or null when that is 1. */
export function rate(base: Frac, e: Frac): Rate | null {
  if (eq(base, ONE) || e.n === 0) return null
  const whole = powExact(base, e)
  if (whole) [base, e] = [whole, ONE]
  const text = isInt(base) ? `${base.n}` : `\\left(${`\\frac{${base.n}}{${base.d}}`}\\right)`
  const pow = (exponent: string) => {
    if (eq(e, ONE)) return `${text}^{${exponent}}`
    const inner = /[-+]/.test(exponent) ? `(${exponent})` : exponent
    return `${text}^{${e.n === 1 ? '' : e.n === -1 ? '-' : e.n}${inner}${e.d === 1 ? '' : `/${e.d}`}}`
  }
  return { num: num(base) ** num(e), pow, exact: { base, e } }
}

export const looseRate = (value: number, text: string): Rate => ({ num: value, pow: (e) => `${text}^{${e}}` })

export function timesRate(a: Rate | null, b: Rate | null): Rate | null {
  if (!a || !b) return a ?? b
  if (!a.exact || !b.exact) throw new RangeError('Unsupported product')
  const { base: x, e } = a.exact
  const { base: y, e: f } = b.exact
  return rate(mul(powInt(x, e.n * f.d), powInt(y, f.n * e.d)), frac(1, e.d * f.d))
}

/** rate^n · n! · n^k · (log n)^p · (log log n)^q */
export type Growth = { rate: Rate | null; fact: boolean; k: Real; p: Real; q: Real }

export const constantGrowth: Growth = { rate: null, fact: false, k: zero, p: zero, q: zero }
export const growth = (parts: Partial<Growth>): Growth => ({ ...constantGrowth, ...parts })
export const poly = (k: Real, p: Real = zero): Growth => growth({ k, p })

export const compareRates = (a: Rate | null, b: Rate | null) => {
  if (a?.exact && b?.exact) return comparePowers(a.exact.base, a.exact.e, b.exact.base, b.exact.e)
  const gap = (a?.num ?? 1) - (b?.num ?? 1)
  return Math.abs(gap) < 1e-11 ? 0 : Math.sign(gap)
}
const compareReals = (a: Real, b: Real) => (same(a, b) ? 0 : Math.sign(a.num - b.num))

/** Which grows faster: 1 if a, -1 if b, 0 if they differ by a constant factor at most. */
export function compare(a: Growth, b: Growth): number {
  return (
    Number(a.fact) - Number(b.fact) ||
    compareRates(a.rate, b.rate) ||
    compareReals(a.k, b.k) ||
    compareReals(a.p, b.p) ||
    compareReals(a.q, b.q)
  )
}

export function times(a: Growth, b: Growth): Growth {
  if (a.fact && b.fact) throw new RangeError('Unsupported product')
  return { rate: timesRate(a.rate, b.rate), fact: a.fact || b.fact, k: plus(a.k, b.k), p: plus(a.p, b.p), q: plus(a.q, b.q) }
}

export function power(g: Growth, e: Frac): Growth {
  const scale = (x: Real): Real => {
    if (x.frac) return real(mul(x.frac, e))
    if (eq(e, ONE)) return x
    throw new RangeError('Unsupported power')
  }
  if (g.fact && !eq(e, ONE)) throw new RangeError('Unsupported power')
  const r = g.rate?.exact ? rate(g.rate.exact.base, mul(g.rate.exact.e, e)) : g.rate
  return { rate: r, fact: g.fact, k: scale(g.k), p: scale(g.p), q: scale(g.q) }
}

/** What a function is applied to. `sum` needs brackets nearly everywhere, `frac` only under powers. */
export type Arg = { tex: string; kind: 'atom' | 'frac' | 'sum' }
export const N: Arg = { tex: 'n', kind: 'atom' }

const wrap = (tex: string) => `\\left(${tex}\\right)`

export function growthTex(g: Growth, arg: Arg = N): string {
  const top: string[] = []
  const bottom: string[] = []
  const x = arg.kind === 'atom' ? arg.tex : wrap(arg.tex)

  // Writes base^e, moving negative powers under the line.
  const put = (e: Real, one: string, raised: (e: string) => string, root: string) => {
    if (same(e, zero)) return
    const negative = e.num < 0
    const size: Real = negative ? (e.frac ? real(frac(-e.frac.n, e.frac.d)) : { num: -e.num, tex: `-(${e.tex})` }) : e
    const text = size.num === 1 ? one : size.frac && eq(size.frac, frac(1, 2)) ? `\\sqrt{${root}}` : raised(size.tex)
    ;(negative ? bottom : top).push(text)
  }
  const log = `\\log ${arg.kind === 'frac' ? arg.tex : x}`
  const loglog = `\\log\\log ${arg.kind === 'frac' ? arg.tex : x}`

  let { k } = g
  let factorial = ''
  if (g.fact) {
    factorial = `${arg.kind === 'atom' ? arg.tex : wrap(arg.tex)}!`
    if (k.num === -1 && k.frac && arg === N) [k, factorial] = [zero, '(n-1)!']
  }
  put(k, arg.kind === 'sum' ? x : arg.tex, (e) => `${x}^{${e}}`, arg.tex)
  if (g.rate) top.push(g.rate.pow(arg.tex))
  if (factorial) top.push(top.length ? `\\cdot ${factorial}` : factorial)
  put(g.p, log, (e) => (/^\d+$/.test(e) && arg.kind !== 'sum' ? `\\log^{${e}} ${arg.tex}` : `${wrap(log)}^{${e}}`), log)
  put(g.q, loglog, (e) => `${wrap(loglog)}^{${e}}`, loglog)

  const over = top.join('\\,').replace('\\,\\cdot', '\\cdot') || '1'
  return bottom.length ? `\\frac{${over}}{${bottom.join('\\,')}}` : over
}

export const isConstant = (g: Growth) => compare(g, constantGrowth) === 0
export const theta = (g: Growth, letter = '\\Theta') => `${letter}\\!\\left(${growthTex(g)}\\right)`

/** coefficient · growth, leaving out a coefficient of 1. */
export function scaled(c: Frac, g: Growth, arg: Arg = N): string {
  const body = growthTex(g, arg)
  if (body === '1') return isInt(c) ? `${c.n}` : `\\frac{${c.n}}{${c.d}}`
  if (eq(c, ONE)) return body
  if (eq(c, frac(-1))) return `-${body}`
  return `${isInt(c) ? c.n : `${c.n < 0 ? '-' : ''}\\frac{${Math.abs(c.n)}}{${c.d}}`}${/^\d|^\\left\(\\frac/.test(body) ? '\\cdot ' : '\\,'}${body}`
}

const lnFactorial = (n: number) => n * Math.log(n) - n + 0.5 * Math.log(2 * Math.PI * n) + 1 / (12 * n)

/** ln of the growth at n = e^lnN. Works far beyond where n itself overflows. */
export function lnAt(g: Growth, lnN: number): number {
  const n = Math.exp(lnN)
  const L = lnN / Math.LN2
  return (
    (g.rate ? n * Math.log(g.rate.num) : 0) +
    (g.fact ? lnFactorial(n) : 0) +
    g.k.num * lnN +
    (g.p.num ? g.p.num * Math.log(L) : 0) +
    (g.q.num ? g.q.num * Math.log(Math.log2(L)) : 0)
  )
}

