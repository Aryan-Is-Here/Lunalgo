import { add, div, eq, frac, isInt, mul, neg, num, ONE, powExact, ZERO, type Frac } from './fraction'
import { compare, constantGrowth, growth, isConstant, logReal, one, power, rate, real, times, type Growth, type Real } from './growth'

/** c · growth */
export type Term = { c: Frac; g: Growth }
export type Shrink =
  | { type: 'div'; b: Frac }
  | { type: 'sub'; b: number }
  | { type: 'root'; r: number }
/** `count` is a whole number, or `n` or `n-1` for the factorial form. */
export type Call = { count: number | 'n' | 'n-1'; shrink: Shrink }

export type Expression = { calls: Call[]; f: Term[]; notes: string[] }
export type Result<T> = { ok: true; value: T } | { ok: false; error: string }

export const FORMS = 'Try 2T(n/2) + n, T(n-1) + n, T(n/3) + T(2n/3) + n, T(n-1) + T(n-2) + 1, 2T(sqrt(n)) + log n, or nT(n-1) + n.'

class Unreadable extends Error {}
const fail = (message: string): never => { throw new Unreadable(message) }

type Token = { text: string; kind: 'number' | 'word' | 'log' | 'sign'; base?: string; at: number; end: number }

const superscripts = '⁰¹²³⁴⁵⁶⁷⁸⁹'
const subscripts = '₀₁₂₃₄₅₆₇₈₉'

function tokenize(source: string): Token[] {
  const text = source
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (run) => `^${[...run].map((c) => superscripts.indexOf(c)).join('')}`)
    .replace(/[₀₁₂₃₄₅₆₇₈₉]+/g, (run) => `_${[...run].map((c) => subscripts.indexOf(c)).join('')}`)
    .replace(/[−–—]/g, '-')
    .replace(/[·×⋅]/g, '*')
    .replace(/[[{⌊⌈]/g, '(')
    .replace(/[\]}⌋⌉]/g, ')')
    .replace(/√/g, ' sqrt ')
    .replace(/[θϴ]/g, 'Θ')

  const pattern = /\s+|(\d+(?:\.\d+)?|\.\d+)|(log|lg|ln)(?:_\(?(\d+)\)?|(\d+))?|(sqrt|floor|ceil|theta|omega|[TncOΘΩ])|([-+*/^()!=])/giy
  const tokens: Token[] = []
  while (pattern.lastIndex < text.length) {
    const at = pattern.lastIndex
    const match = pattern.exec(text)
    if (!match) {
      const bad = text.slice(at).match(/^[a-z]+|^./i)![0]
      return fail(`“${bad}” isn’t something the solver can read. Use n for the input size and T for the running time.`)
    }
    const [whole, number, log, base, digits, word, sign] = match
    const end = pattern.lastIndex
    if (number) tokens.push({ text: number, kind: 'number', at, end })
    else if (log) tokens.push({ text: log.toLowerCase(), kind: 'log', base: base ?? digits, at, end })
    else if (word) tokens.push({ text: word, kind: 'word', at, end })
    else if (sign) tokens.push({ text: whole, kind: 'sign', at, end })
  }
  return tokens
}

/** A term, possibly multiplied by a call. `irrational` marks constants like log_2 7, allowed only as exponents. */
type Item = Term & { call?: Shrink; irrational?: Real }

function readNumber(text: string): Frac {
  const [whole, decimals = ''] = text.split('.')
  if (decimals.length > 4) return fail(`“${text}” has too many decimals. Use up to four.`)
  if (whole.length > 6) return fail(`“${text}” is too large. Use numbers up to 999999.`)
  return frac(Number(`${whole}${decimals}`), 10 ** decimals.length)
}

const constantItem = (c: Frac): Item => ({ c, g: constantGrowth })

/** Adds up terms of the same kind and drops the ones that cancel. */
function collect(items: Item[]): Item[] {
  const out: Item[] = []
  for (const item of items) {
    const match = out.findIndex((o) =>
      JSON.stringify(o.call) === JSON.stringify(item.call) && !o.irrational && !item.irrational && compare(o.g, item.g) === 0)
    if (match < 0) out.push(item)
    else out[match] = { ...out[match], c: add(out[match].c, item.c) }
  }
  return out.filter((item) => item.c.n !== 0)
}

class Reader {
  private tokens: Token[]
  private at = 0
  notes = new Set<string>()

  constructor(text: string) { this.tokens = tokenize(text) }

  private peek = () => this.tokens[this.at]
  private next = () => this.tokens[this.at++]
  private is = (text: string) => this.peek()?.text === text && this.peek().kind !== 'number'
  private expect(text: string) {
    if (this.is(text)) return this.next()
    const found = this.peek()
    return fail(found ? `Expected “${text}” before “${found.text}”.` : `A closing “${text}” is missing.`)
  }

  read(): Item[] {
    if (!this.tokens.length) return fail('Type a recurrence.')
    const equals = this.tokens.findIndex((t) => t.text === '=')
    if (equals >= 0) {
      const left = this.tokens.slice(0, equals).map((t) => t.text).join('')
      if (!/^T\(n\)$/i.test(left)) return fail(`The left side has to be T(n), not “${left}”.`)
      this.at = equals + 1
    }
    const items = this.sum()
    if (this.peek()) return fail(this.is(')') ? 'There is a “)” without a matching “(”.' : `“${this.peek().text}” is in an unexpected place.`)
    return items
  }

  private sum(): Item[] {
    let items: Item[] = []
    let sign = 1
    if (this.is('-') || this.is('+')) sign = this.next().text === '-' ? -1 : 1
    for (;;) {
      const part = this.product()
      items = items.concat(sign < 0 ? part.map((i) => ({ ...i, c: neg(i.c) })) : part)
      if (!this.is('+') && !this.is('-')) return collect(items)
      sign = this.next().text === '-' ? -1 : 1
    }
  }

  private startsFactor() {
    const token = this.peek()
    return Boolean(token) && (token.kind !== 'sign' || token.text === '(')
  }

  private product(): Item[] {
    let left = this.factor()
    for (;;) {
      if (this.is('*')) { this.next(); left = this.multiply(left, this.factor()) }
      else if (this.is('/')) { this.next(); left = this.divide(left, this.factor()) }
      else if (this.startsFactor()) left = this.multiply(left, this.factor())
      else return left
    }
  }

  private multiply(a: Item[], b: Item[]): Item[] {
    return collect(a.flatMap((x) => b.map((y): Item => {
      if (x.call && y.call) return fail('Two calls to T are multiplied together. Calls can only be added.')
      if (x.irrational || y.irrational) return fail('A constant like log 7 is only supported as an exponent.')
      return { c: mul(x.c, y.c), g: times(x.g, y.g), call: x.call ?? y.call }
    })))
  }

  private divide(a: Item[], b: Item[]): Item[] {
    if (b.length !== 1) return fail(b.length ? 'Dividing by a sum isn’t supported.' : 'That divides by zero.')
    if (b[0].call) return fail('Dividing by T isn’t supported.')
    if (b[0].g.fact || b[0].irrational) return fail('Dividing by that isn’t supported.')
    return this.multiply(a, [{ c: div(ONE, b[0].c), g: power(b[0].g, frac(-1)) }])
  }

  private factor(): Item[] {
    let base = this.atom()
    while (this.is('!')) {
      this.next()
      base = this.factorial(base)
    }
    if (!this.is('^')) return base
    this.next()
    const negative = this.is('-') && Boolean(this.next())
    const exponent = this.factor()
    return this.raise(base, negative ? exponent.map((i) => ({ ...i, c: neg(i.c) })) : exponent)
  }

  private factorial(base: Item[]): Item[] {
    const isN = (i: Item) => !i.call && compare(i.g, growth({ k: one })) === 0 && eq(i.c, ONE)
    if (base.length === 1 && isN(base[0])) return [{ c: ONE, g: growth({ fact: true }) }]
    if (base.length === 2 && base.some(isN) && base.some((i) => isConstant(i.g) && eq(i.c, frac(-1)))) {
      return [{ c: ONE, g: growth({ fact: true, k: real(frac(-1)) }) }]
    }
    return fail('Only n! and (n-1)! are supported as factorials.')
  }

  private raise(base: Item[], exponent: Item[]): Item[] {
    if (exponent.some((i) => i.call) || base.some((i) => i.call)) return fail('T can’t be used in a power.')
    if (exponent.length === 1 && exponent[0].irrational) {
      const plainN = base.length === 1 && eq(base[0].c, ONE) && compare(base[0].g, growth({ k: one })) === 0
      if (!plainN || !eq(exponent[0].c, ONE)) return fail('A logarithm is only supported as an exponent of n, as in n^(log_2 7).')
      return [{ c: ONE, g: growth({ k: exponent[0].irrational }) }]
    }
    if (exponent.every((i) => isConstant(i.g))) {
      const e = exponent[0]?.c ?? ZERO
      if (base.length === 1) {
        const c = powExact(base[0].c, e)
        if (!c) return fail('That power gives an irrational constant. Leave constant factors out: they don’t change the answer.')
        return [{ c, g: power(base[0].g, e) }]
      }
      if (!isInt(e) || e.n < 0 || e.n > 6) return fail('A sum can only be raised to a whole power from 0 to 6.')
      let result: Item[] = [constantItem(ONE)]
      for (let i = 0; i < e.n; i++) result = this.multiply(result, base)
      return result
    }
    // c^(αn + β)
    const linear = exponent.find((i) => compare(i.g, growth({ k: one })) === 0)
    const shift = exponent.find((i) => isConstant(i.g))
    if (!linear || exponent.length > (shift ? 2 : 1)) return fail('Exponents can be a number or a multiple of n, such as 2^n.')
    if (base.length !== 1 || !isConstant(base[0].g) || base[0].c.n <= 0) return fail('Only a positive number can be raised to the power n, such as 2^n.')
    const c = powExact(base[0].c, shift?.c ?? ZERO)
    if (!c) return fail('That power gives an irrational constant. Leave constant factors out: they don’t change the answer.')
    return [{ c, g: growth({ rate: rate(base[0].c, linear.c) }) }]
  }

  private group(): Item[] {
    this.expect('(')
    if (this.is(')')) return fail('There is nothing between “(” and “)”.')
    const items = this.sum()
    this.expect(')')
    return items
  }

  private atom(): Item[] {
    const token = this.peek()
    if (!token) return fail('The recurrence stops too early. Something is missing at the end.')
    if (token.kind === 'number') {
      this.next()
      return collect([constantItem(readNumber(token.text))])
    }
    if (token.kind === 'log') return this.logarithm()
    if (token.text === '(') return this.group()
    if (token.kind === 'sign') return fail(`“${token.text}” is missing something before it.`)

    this.next()
    const word = token.text
    if (word === 'n' || word === 'N') return [{ c: ONE, g: growth({ k: one }) }]
    if (word === 'c' || word === 'C') {
      this.notes.add('c is a constant, so it is read as 1. That doesn’t change the answer.')
      return [constantItem(ONE)]
    }
    if (word === 'T' || word === 't') return this.call()
    if (/^sqrt$/i.test(word)) return this.raise(this.factorWithoutPower(), [constantItem(frac(1, 2))])
    if (/^(floor|ceil)$/i.test(word)) return this.group()
    // O(...), Θ(...), Ω(...)
    const items = this.group()
    this.notes.add('Asymptotic notation is read as the function inside it, with constant factors dropped.')
    return items
  }

  private factorWithoutPower = () => this.atom()

  private logarithm(): Item[] {
    const { text, base: baseText } = this.next()
    const base = baseText ? frac(Number(baseText)) : frac(2)
    if (base.n < 2) return fail('A logarithm needs a base of at least 2.')
    let exponent: Item[] | null = null
    if (this.is('^')) { this.next(); exponent = this.factorWithoutPower() }

    const token = this.peek()
    if (!token || (token.kind === 'sign' && token.text !== '(')) return fail(`“${text}” needs something after it, such as ${text} n.`)
    let inside: Item[]
    if (token.text === '(') {
      inside = this.group()
      if (this.is('^') && !exponent) { this.next(); exponent = this.factorWithoutPower() }
    } else if (token.kind === 'number') {
      inside = this.factor()
      const follower = this.peek()
      if (follower && follower.at === token.end && follower.kind === 'word') inside = this.multiply(inside, this.factor())
    } else inside = this.factor()

    const value = this.takeLog(inside, base)
    if (value.some((i) => !isConstant(i.g)) && (text === 'ln' || base.n !== 2)) {
      this.notes.add('Changing the base of a logarithm only changes a constant factor, so every log is read as base 2.')
    }
    return exponent ? this.raise(value, exponent) : value
  }

  private takeLog(inside: Item[], base: Frac): Item[] {
    if (inside.length !== 1 || inside[0].call || inside[0].c.n <= 0) return fail('A logarithm needs a single positive term, such as log n.')
    const { c, g } = inside[0]
    if (g.fact || g.rate) return fail('The logarithm of an exponential or a factorial isn’t supported.')
    if (isConstant(g)) {
      if (eq(c, ONE)) return []
      const value = logReal(base, c)
      return [value.frac ? constantItem(value.frac) : { ...constantItem(ONE), irrational: value }]
    }
    if (compare(g, growth({ p: one })) === 0 && eq(c, ONE)) return [{ c: ONE, g: growth({ q: one }) }]
    if (!g.k.frac || g.p.num || g.q.num) return fail('Only log n and log log n are supported.')
    const shift = logReal(frac(2), c)
    if (!shift.frac) return fail('Leave constants out of logarithms: log(3n) grows like log n.')
    return collect([{ c: g.k.frac, g: growth({ p: one }) }, constantItem(shift.frac)])
  }

  private call(): Item[] {
    if (!this.is('(')) return fail('T needs an argument, such as T(n/2).')
    const inside = this.group()
    if (inside.some((i) => i.call)) return fail('A call to T sits inside another call to T.')
    if (inside.every((i) => isConstant(i.g))) {
      this.notes.add('A call on a constant size costs a constant, so it is counted as 1.')
      return [constantItem(ONE)]
    }
    return [{ c: ONE, g: constantGrowth, call: this.shrink(inside) }]
  }

  private shrink(inside: Item[]): Shrink {
    const n = inside.find((i) => compare(i.g, growth({ k: one })) === 0)
    const shift = inside.find((i) => isConstant(i.g))
    if (inside.length === 1 && n) {
      if (n.c.n <= 0) return fail('The input to T has to be positive.')
      if (num(n.c) >= 1) return fail(eq(n.c, ONE) ? 'T(n) can’t call T(n) again: the input has to get smaller.' : 'The input to T has to get smaller, not larger.')
      return { type: 'div', b: div(ONE, n.c) }
    }
    if (inside.length === 2 && n && shift) {
      if (!eq(n.c, ONE)) return fail('Mixing division and subtraction in one call, such as T(n/2 - 1), isn’t supported. Drop the constant: it doesn’t change the growth.')
      if (shift.c.n > 0) return fail('The input to T has to get smaller, not larger.')
      if (!isInt(shift.c) || shift.c.n < -12) return fail('Subtract a whole number from 1 to 12, as in T(n-1).')
      return { type: 'sub', b: -shift.c.n }
    }
    const [only] = inside
    if (inside.length === 1 && eq(only.c, ONE) && only.g.k.frac && compare(only.g, growth({ k: only.g.k })) === 0) {
      const { n: top, d: bottom } = only.g.k.frac
      if (top === 1 && bottom > 1 && bottom <= 12) return { type: 'root', r: bottom }
    }
    return fail('That call to T isn’t supported. The input can shrink as n/2, n-1 or sqrt(n).')
  }
}

function safely<T>(work: () => T, hint: string): Result<T> {
  try {
    return { ok: true, value: work() }
  } catch (error) {
    if (error instanceof Unreadable) return { ok: false, error: `${error.message}${hint}` }
    if (error instanceof RangeError) return { ok: false, error: `That combination of numbers and powers isn’t supported.${hint}` }
    throw error
  }
}

function readCalls(items: Item[]): Call[] {
  const groups = new Map<string, { shrink: Shrink; items: Item[] }>()
  for (const item of items) {
    if (!item.call) continue
    const key = JSON.stringify(item.call)
    if (!groups.has(key)) groups.set(key, { shrink: item.call, items: [] })
    groups.get(key)!.items.push(item)
  }
  return [...groups.values()].map(({ shrink, items: parts }): Call => {
    const constantPart = parts.find((i) => isConstant(i.g))
    const linear = parts.find((i) => compare(i.g, growth({ k: one })) === 0)
    if (parts.length === 1 && constantPart) {
      const { c } = constantPart
      if (c.n <= 0) return fail('The number of calls has to be positive.')
      if (!isInt(c)) return fail(`You can’t make ${c.n}/${c.d} of a call. Use a whole number in front of T.`)
      if (c.n > 9999) return fail('Use at most 9999 calls.')
      return { count: c.n, shrink }
    }
    const byOne = shrink.type === 'sub' && shrink.b === 1
    if (linear && eq(linear.c, ONE) && byOne) {
      if (parts.length === 1) return { count: 'n', shrink }
      if (parts.length === 2 && constantPart && eq(constantPart.c, frac(-1))) return { count: 'n-1', shrink }
    }
    return fail('The number of calls has to be a constant. The exceptions are nT(n-1) and (n-1)T(n-1).')
  })
}

export const sortTerms = (terms: Term[]) => [...terms].sort((a, b) => compare(b.g, a.g))

export function parseRecurrence(text: string): Result<Expression> {
  return safely(() => {
    const reader = new Reader(text)
    const items = reader.read()
    if (items.some((i) => i.irrational)) fail('A constant like log 7 is only supported as an exponent.')
    const calls = readCalls(items)
    if (!calls.length) fail('There is no recursive call. Add one, such as T(n/2).')
    const f = sortTerms(items.filter((i) => !i.call).map(({ c, g }) => ({ c, g })))
    if (f.some((t) => t.g.q.num !== 0)) fail('log log n isn’t supported in the extra work.')
    if (f.length && f[0].c.n < 0) fail('The work outside the calls can’t be negative.')
    return { calls, f, notes: [...reader.notes] }
  }, ` ${FORMS}`)
}

/** Reads a guess such as `n^2` or `O(n log n)` and keeps its fastest-growing part. */
export function parseGuess(text: string): Result<Growth> {
  return safely(() => {
    const items = new Reader(text.replace(/^\s*T\(n\)\s*(=|<=|≤)?/i, '')).read()
    if (items.some((i) => i.call)) fail('A guess is a plain function of n, without T.')
    if (items.some((i) => i.irrational)) fail('A constant like log 7 is only supported as an exponent.')
    const [lead] = sortTerms(items)
    if (!lead || lead.c.n < 0) fail('A guess has to be positive.')
    return lead.g
  }, ' Try n^2, n log n or 2^n.')
}

