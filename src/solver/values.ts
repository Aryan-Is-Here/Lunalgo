import { num } from './fraction'
import { compare, growthTex, lnAt, type Growth } from './growth'
import { lift } from './master'
import { solve, type Recurrence } from './model'
import type { Term } from './parse'

// Numbers from running a recurrence directly. Everything is kept as a natural
// logarithm, because T(n) soon outgrows what a number can hold.

const lnSum = (values: number[]) => {
  const top = Math.max(...values)
  return Number.isFinite(top) ? top + Math.log(values.reduce((sum, v) => sum + Math.exp(v - top), 0)) : top
}

function lnF(f: Term[], lnN: number) {
  const side = (sign: number) => lnSum(f.filter((t) => Math.sign(t.c.n) === sign).map((t) => Math.log(Math.abs(num(t.c))) + lnAt(t.g, lnN)))
  const [up, down] = [side(1), side(-1)]
  return down === -Infinity ? up : down >= up ? -Infinity : up + Math.log1p(-Math.exp(down - up))
}

/** ln T(n) for n = 1 … size, with T = 1 for the first few inputs. */
function table({ shape, f }: Recurrence, size: number, base: number): number[] {
  const T = [0]
  for (let n = 1; n <= size; n++) {
    if (n <= base) { T.push(0); continue }
    const calls = shape.form === 'factorial'
      ? [Math.log(shape.count === 'n' ? n : n - 1) + T[n - 1]]
      : shape.form === 'subtract' || shape.form === 'linear' ? shape.parts.map((p) => Math.log(p.a) + T[Math.max(1, n - p.b)]) : []
    T.push(lnSum([lnF(f, Math.log(n)), ...calls]))
  }
  return T
}

type Sample = { n: string; lnN: number; lnT: number }

function samples(r: Recurrence): Sample[] {
  const { shape, f } = r
  if (shape.form === 'divide' || shape.form === 'root') {
    const [a, b] = shape.form === 'root' ? [shape.a, shape.r] : [shape.parts[0].a, num(shape.parts[0].b)]
    const picks = shape.form === 'root' ? (b === 2 ? [2, 4, 8, 16] : [1, 2, 4, 8]) : [8, 16, 32, 64]
    const out: Sample[] = []
    let lnT = 0
    for (let i = 1; i <= picks[3]; i++) {
      const lnN = shape.form === 'root' ? b ** i * Math.LN2 : i * Math.log(b)
      lnT = lnSum([Math.log(a) + lnT, lnF(f, lnN)])
      if (picks.includes(i)) out.push({ n: shape.form === 'root' ? `2^{${b ** i}}` : `${Number.isInteger(b) ? b : `(${b.toFixed(2).replace(/0$/, '')})`}^{${i}}`, lnN, lnT })
    }
    return out
  }
  if (shape.form === 'uneven') {
    // Few distinct sizes ever come up, so remember them.
    const seen = new Map<number, number>()
    const T = (lnN: number): number => {
      if (lnN < Math.LN2 - 1e-9) return 0
      const key = Math.round(lnN * 1e6)
      if (!seen.has(key)) seen.set(key, lnSum([lnF(f, lnN), ...shape.parts.map((p) => Math.log(p.a) + T(lnN - Math.log(num(p.b))))]))
      return seen.get(key)!
    }
    return [10, 20, 40, 60].map((bits) => ({ n: `2^{${bits}}`, lnN: bits * Math.LN2, lnT: T(bits * Math.LN2) }))
  }
  const T = table(r, 10000, 2)
  return [10, 100, 1000, 10000].map((n) => ({ n: `${n}`, lnN: Math.log(n), lnT: T[n] }))
}

/** A number given by its natural logarithm, short enough for a table. */
export function short(ln: number): string {
  if (ln === -Infinity) return '0'
  const e = Math.floor(ln / Math.LN10 + 1e-9)
  const lead = Math.exp(ln - e * Math.LN10)
  if (e < -3 || e > 5) {
    const text = lead.toFixed(1)
    return text === '10.0' ? `1.0 \\cdot 10^{${e + 1}}` : `${text} \\cdot 10^{${e}}`
  }
  const x = Math.exp(ln)
  if (e >= 3 || Math.abs(x - Math.round(x)) < 1e-9) return `${Math.round(x)}`
  return x.toFixed(Math.max(0, 2 - Math.max(0, e)))
}

export type GuessCheck = { guess: string; rows: { n: string; ratio: string }[]; verdict: string }

/** T(n) divided by the guess at growing n: it settles only when the guess is right. */
export function checkGuess(r: Recurrence, guess: Growth): GuessCheck {
  const rows = samples(r)
    .map(({ n, lnN, lnT }) => ({ n, ln: lnT - lnAt(guess, lnN) }))
    .filter((row) => Number.isFinite(row.ln))
    .map((row) => ({ n: row.n, ratio: short(row.ln) }))
  const side = compare(guess, solve(r).growth)
  return {
    guess: growthTex(guess), rows,
    verdict: side === 0
      ? 'The ratio settles between two constants, which is what Θ means.'
      : side > 0 ? 'The ratio heads for 0, so the guess is larger than it has to be.' : 'The ratio keeps growing, so no constant can hold it. The guess is too small.',
  }
}

/** T(n) and how much it grew since T(n-1), which closes in on the largest root. */
export function growthTable(r: Recurrence): { base: string; rows: { n: number; value: string; ratio: string }[] } {
  const { shape } = r
  if (shape.form !== 'linear') throw new Error('Only for several subtractions')
  const degree = shape.parts.at(-1)!.b
  const T = table(r, degree + 30, degree)
  return {
    base: degree === 2 ? 'T(1) = T(2) = 1' : `T(1) = \\dots = T(${degree}) = 1`,
    rows: [1, 2, 3, 5, 8, 12, 18, 25].map((step) => degree + step).map((n) => ({ n, value: short(T[n]), ratio: Math.exp(T[n] - T[n - 1]).toFixed(4) })),
  }
}

export type LevelShape = { v: string; bars: { name: string; share: number; label: string }[]; caption: string }

/** Work on each level compared with the first call, constants dropped. Null when it has no such shape. */
export function levelShape(r: Recurrence): LevelShape | null {
  const { shape, lead } = r
  const answer = solve(r)
  const root = shape.form === 'root'
  if (shape.form !== 'divide' && !root) return null
  if (root && lead && (lead.g.rate || lead.g.fact || lead.g.k.num > 0)) return null
  const [a, b] = root ? [shape.a, shape.r] : [shape.parts[0].a, num(shape.parts[0].b)]
  const g = lead && (root ? lift(lead.g) : lead.g)
  const depth = 7
  const costs = Array.from({ length: depth }, (_, i) => (g ? i * Math.log(a) + lnAt(g, (depth - i) * Math.log(b)) : -Infinity))
  costs.push(depth * Math.log(a))
  const top = Math.max(...costs)
  const captions = {
    leaves: 'Each level costs more than the one above, so the base cases win.',
    balanced: g && !g.p.num ? 'Every level costs the same, so they all count.' : 'The levels change slowly, so they all count.',
    converges: 'Nearly all of the work sits close to the bottom.',
    root: 'Each level costs less than the one above, so the first call wins.',
  }
  return {
    v: root ? 'm' : 'n',
    bars: costs.map((ln, i) => ({
      name: i === depth ? 'Base' : `${i}`,
      share: Math.exp(ln - top),
      label: g ? `${short(ln - costs[0])}\\times` : i === depth ? 'all' : '0',
    })),
    caption: lead ? captions[answer.regime] : 'Only the base cases cost anything.',
  }
}
