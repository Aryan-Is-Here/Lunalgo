/** An exact fraction in lowest terms, with a positive denominator. */
export type Frac = { n: number; d: number }

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a))

export function frac(n: number, d = 1): Frac {
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d) || d === 0) throw new RangeError('Number too large')
  const g = (gcd(n, d) || 1) * (d < 0 ? -1 : 1)
  return { n: n / g || 0, d: d / g }
}

export const add = (a: Frac, b: Frac) => frac(a.n * b.d + b.n * a.d, a.d * b.d)
export const mul = (a: Frac, b: Frac) => frac(a.n * b.n, a.d * b.d)
export const div = (a: Frac, b: Frac) => frac(a.n * b.d, a.d * b.n)
export const neg = (a: Frac): Frac => ({ n: -a.n || 0, d: a.d })
export const num = (a: Frac) => a.n / a.d
export const isInt = (a: Frac) => a.d === 1
export const eq = (a: Frac, b: Frac) => a.n === b.n && a.d === b.d
export const ZERO = frac(0)
export const ONE = frac(1)

export function powInt(a: Frac, e: number): Frac {
  const base = e < 0 ? div(ONE, a) : a
  let result = ONE
  for (let i = 0; i < Math.abs(e); i++) result = mul(result, base)
  return result
}

/** Whole `v`-th root of a whole number, or null. */
function wholeRoot(x: number, v: number) {
  const r = Math.round(x ** (1 / v))
  return r ** v === x ? r : null
}

/** a^e when that is a fraction, otherwise null. */
export function powExact(a: Frac, e: Frac): Frac | null {
  if (a.n <= 0) return a.n === 0 && e.n > 0 ? ZERO : isInt(e) ? powInt(a, e.n) : null
  const n = wholeRoot(a.n, e.d)
  const d = wholeRoot(a.d, e.d)
  return n === null || d === null ? null : powInt(frac(n, d), e.n)
}

/** Sign of x^e - y^f for positive x and y, decided with whole numbers only. */
export function comparePowers(x: Frac, e: Frac, y: Frac, f: Frac): number {
  const power = (a: Frac, exponent: number) => {
    const [n, d] = exponent < 0 ? [a.d, a.n] : [a.n, a.d]
    const size = BigInt(Math.abs(exponent))
    return [BigInt(n) ** size, BigInt(d) ** size]
  }
  const [xn, xd] = power(x, e.n * f.d)
  const [yn, yd] = power(y, f.n * e.d)
  const [left, right] = [xn * yd, yn * xd]
  return left < right ? -1 : left > right ? 1 : 0
}

export const fracTex = (a: Frac) => (isInt(a) ? `${a.n}` : `${a.n < 0 ? '-' : ''}\\frac{${Math.abs(a.n)}}{${a.d}}`)
/** On one line, for exponents and plain labels. */
export const fracInline = (a: Frac) => (isInt(a) ? `${a.n}` : `${a.n}/${a.d}`)

/** A readable constant. Decimals are rounded the way that keeps the inequality true. */
export function constant(x: number, round: 'up' | 'down'): string {
  for (let d = 1; d <= 12; d++) {
    const n = Math.round(x * d)
    if (n !== 0 && Math.abs(n / d - x) < 1e-10 * Math.abs(x)) return fracTex(frac(n, d))
  }
  const places = Math.max(2, 2 - Math.floor(Math.log10(Math.abs(x))))
  const unit = 10 ** Math.min(places, 12)
  const value = (round === 'up' ? Math.ceil(x * unit) : Math.floor(x * unit)) / unit
  return `${value}`
}
