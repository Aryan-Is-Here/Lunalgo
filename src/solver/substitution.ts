import { constant, frac, num } from './fraction'
import {
  compare, constantGrowth, growth, growthTex, lnAt, one, plus, rate, real, same, zero,
  type Arg, type Growth, type Real,
} from './growth'
import { balancePoint, dividedArg, growthRate, minusArg, solve, sumTex, type Answer, type Recurrence } from './model'
import type { Derivation, Step } from './types'

/**
 * Every proof has the same skeleton: assume the bound for smaller inputs, put
 * it into the recurrence, and find a constant that closes the argument. Which
 * constant works depends on how the calls compare with the target:
 *
 *   ratio       the calls add up to w < 1 times the target, leaving room for f
 *   balance     the calls add up to the target minus a sliver the size of f
 *   strengthen  the calls add up to the whole target, so subtract a smaller term
 *
 * `Plan` holds the constants. Tests check the inequalities numerically.
 */
export type Plan = {
  kind: 'ratio' | 'balance' | 'strengthen' | 'exact'
  target: Growth
  /** The smaller term subtracted when strengthening. */
  minus: Growth | null
  /** f(n) ≤ fHigh·h(n) and f(n) ≥ fLow·h(n) for large n, with h the leading growth of f. */
  h: Growth | null
  fHigh: number
  fLow: number
  /** Smallest c that closes the upper bound, or the smallest d when strengthening. */
  upper: number
  /** Largest c that closes the lower bound. Infinity when any c works. */
  lower: number
}

/** How the calls shrink the input, in the terms the proofs need. */
type Calls = {
  fn: string
  v: string
  parts: { a: number; count?: string; arg: Arg; smaller: (ln: number) => number }[]
  divides: boolean
  /** Average shrink per step: of log n when dividing, of n when subtracting. */
  drift: number
  home: Growth
  /** Limit of Σ a·g(smaller) / g(n). */
  weight: (g: Growth) => number
  /** Extra power of n that a plain sum sees, for (n-1)T(n-1). */
  offset: number
}

const rename = (tex: string, v: string) => (v === 'n' ? tex : tex.replace(/(?<![\\a-z])n(?![a-z])/g, v))

function describe(shape: Recurrence['shape']): Calls {
  if (shape.form === 'divide' || shape.form === 'uneven' || shape.form === 'root') {
    const inM = shape.form === 'root'
    const parts = inM ? [{ a: shape.a, b: frac(shape.r) }] : shape.parts
    const k = balancePoint(parts)
    return {
      fn: inM ? 'S' : 'T', v: inM ? 'm' : 'n', divides: true, offset: 0,
      parts: parts.map((p) => ({ a: p.a, arg: dividedArg(p.b, inM ? 'm' : 'n'), smaller: (ln) => ln - Math.log(num(p.b)) })),
      home: growth({ k }),
      drift: parts.reduce((sum, p) => sum + p.a * num(p.b) ** -k.num * Math.log2(num(p.b)), 0),
      weight: (g) => (g.fact || (g.rate && g.rate.num > 1) ? 0 : g.rate ? Infinity : parts.reduce((sum, p) => sum + p.a * num(p.b) ** -g.k.num, 0)),
    }
  }
  const less = (by: number) => (ln: number) => Math.log(Math.exp(ln) - by)
  if (shape.form === 'factorial') {
    const all = shape.count === 'n'
    return {
      fn: 'T', v: 'n', divides: false, drift: 1, offset: all ? 0 : 1,
      parts: [{ a: 1, count: all ? 'n' : '(n-1)', arg: minusArg(1), smaller: less(1) }],
      home: growth({ fact: true, k: all ? zero : real(frac(-1)) }),
      weight: (g) => (g.fact ? 1 / (g.rate?.num ?? 1) : Infinity),
    }
  }
  if (shape.form !== 'subtract' && shape.form !== 'linear') throw new Error('Unknown form')
  const { rate: base, value } = growthRate(shape.parts)
  return {
    fn: 'T', v: 'n', divides: false, offset: 0,
    parts: shape.parts.map((p) => ({ a: p.a, arg: minusArg(p.b), smaller: less(p.b) })),
    home: growth({ rate: base }),
    drift: shape.parts.reduce((sum, p) => sum + p.a * value ** -p.b * p.b, 0),
    weight: (g) => (g.fact ? 0 : shape.parts.reduce((sum, p) => sum + p.a * (g.rate?.num ?? 1) ** -p.b, 0)),
  }
}

/**
 * When the calls exactly reproduce the exponential or polynomial part of g, what
 * is left of g(n) - Σ a·g(smaller) comes from the slower factors. Returns its
 * growth and sign, or null when nothing is left at all.
 */
function sliver(calls: Calls, g: Growth): { growth: Growth; sign: number } | null {
  const less = (x: Real) => plus(x, real(frac(-1)))
  const k = calls.divides ? 0 : g.k.num + calls.offset
  if (!calls.divides && Math.abs(k) > 1e-12) return { growth: { ...g, k: less(g.k) }, sign: Math.sign(k) }
  const lowered = calls.divides ? g : { ...g, k: less(g.k) }
  if (!same(g.p, zero)) return { growth: { ...lowered, p: less(g.p) }, sign: Math.sign(g.p.num) }
  if (!same(g.q, zero)) return { growth: { ...lowered, p: less(g.p), q: less(g.q) }, sign: Math.sign(g.q.num) }
  return null
}

const MIDPOINT = (w: number) => (w === Infinity ? 2 : w === 0 ? 0.5 : (1 + w) / 2)

export function makePlan(calls: Calls, f: Recurrence['f'], answer: Answer): Plan {
  const lead = f[0] ?? null
  const alone = f.length === 1
  const h = lead?.g ?? null
  const fHigh = lead ? num(lead.c) + (alone ? 0 : 1) : 0
  const fLow = lead ? num(lead.c) / (alone ? 1 : 2) : 0
  const base = { target: answer.growth, h, fHigh, fLow, minus: null }
  if (!h) return { ...base, kind: 'exact', upper: 0, lower: Infinity }

  const w = calls.weight(h)
  if (answer.regime === 'root') return { ...base, kind: 'ratio', upper: fHigh / (1 - steadyWeight(calls, h, w)), lower: fLow }
  if (answer.regime === 'leaves') return { ...base, kind: 'strengthen', minus: h, upper: fHigh / (steadyWeight(calls, h, w) - 1), lower: Infinity }

  const { high, low } = steepness(calls, h)
  if (answer.regime === 'balanced') return { ...base, kind: 'balance', upper: fHigh / (high * calls.drift), lower: fLow / (low * calls.drift) }

  // Σ of f converges: subtract the tail that is still to come.
  const next = calls.divides || Math.abs(h.k.num + calls.offset + 1) < 1e-12 ? { ...h, p: plus(h.p, one), k: calls.divides ? h.k : plus(h.k, one) } : { ...h, k: plus(h.k, one) }
  return { ...base, kind: 'strengthen', minus: next, upper: fHigh / (high * calls.drift), lower: Infinity }
}

/** The weight itself when it holds for every n, otherwise a point between it and 1 that holds for large n. */
function steadyWeight(calls: Calls, h: Growth, w: number) {
  if (isSteady(calls, h, w)) return w
  return MIDPOINT(w)
}
function isSteady(calls: Calls, h: Growth, w: number) {
  if (w === 0 || w === Infinity) return false
  if (calls.divides) return !h.rate && (w < 1 ? h.p.num >= 0 : h.p.num <= 0)
  return w < 1 ? h.k.num >= 0 && h.p.num >= 0 : h.k.num <= 0 && h.p.num <= 0
}

/** Bounds on how fast the extra factor of the target changes, per unit of drift, relative to h over the calls. */
function steepness(calls: Calls, h: Growth): { high: number; low: number; exact: boolean } {
  const p = h.p.num
  if (calls.divides) {
    const q = Math.abs(p + 1)
    if (p === 0) return { high: 1, low: 1, exact: true }
    if (p > 0) return { high: 1, low: q, exact: false }
    if (q < 1e-12) return { high: 1, low: 2, exact: false }
    return { high: q, low: 2 * q, exact: false }
  }
  const q = Math.abs(h.k.num + calls.offset + 1)
  if (q > 1e-12) {
    if (p === 0 && q === 1 && h.k.num + calls.offset === 0) return { high: 1, low: 1, exact: true }
    return { high: q / 2, low: 2 * q, exact: false }
  }
  const r = Math.abs(p + 1)
  return r < 1e-12 ? { high: 1, low: 3, exact: false } : { high: r / 2, low: 2 * r, exact: false }
}

/** ln Σ a·g(smaller), for the numeric checks. */
export function lnCalls(calls: Calls, g: Growth, lnN: number): number {
  const parts = calls.parts.map((p) => (p.count === 'n' ? lnN : p.count ? Math.log(Math.exp(lnN) - 1) : Math.log(p.a)) + lnAt(g, p.smaller(lnN)))
  const top = Math.max(...parts)
  return top + Math.log(parts.reduce((sum, x) => sum + Math.exp(x - top), 0))
}

// ------------------------------------------------------------------ prose

/** The recurrence the proof works on: T(n) itself, or S(m) for square roots. */
export function subject(r: Recurrence): { calls: Calls; f: Recurrence['f']; answer: Answer; lift: (g: Growth) => Growth | null } {
  const calls = describe(r.shape)
  if (r.shape.form !== 'root') return { calls, f: r.f, answer: solve(r), lift: (g) => g }
  // Powers of log n become powers of m, and powers of n become exponentials.
  const lift = (g: Growth): Growth | null =>
    g.fact || g.rate || !g.k.frac ? null : { rate: rate(frac(2), g.k.frac), fact: false, k: g.p, p: g.q, q: zero }
  const f = r.f.map((t) => ({ c: t.c, g: lift(t.g)! }))
  if (f.some((t) => !t.g)) return { calls, f: [], answer: solve(r), lift }
  const shape = { form: 'divide' as const, parts: [{ a: r.shape.a, b: frac(r.shape.r) }] }
  return { calls, f, answer: solve({ shape, lead: f[0] ?? null }), lift }
}

export function substitution(r: Recurrence, guess?: Growth): Derivation {
  if (r.shape.form === 'root' && r.f.some((t) => t.g.fact || t.g.rate)) {
    return { applies: false, reason: 'With exponential work and a root in the call, there is nothing left to prove: the first call already does almost everything.', instead: 'variable' }
  }
  const { calls, f, answer, lift } = subject(r)
  const { fn, v } = calls
  const tex = (g: Growth, arg?: Arg) => (arg ? growthTex(g, arg) : rename(growthTex(g), v))
  const T = `${fn}(${v})`
  const steps: Step[] = []

  if (r.shape.form === 'root') {
    steps.push({
      text: 'Roots are awkward in a proof, so change the variable first. With $n = 2^m$ and $S(m) = T(2^m)$ the recurrence becomes:',
      tex: [`S(m) = ${callSum(calls, (arg) => `S\\!\\left(${arg.tex}\\right)`)}${f.length ? ` + ${rename(sumTex(f), v)}` : ''}`],
    })
  }

  const target = guess ? lift(guess) : answer.growth
  if (!target) {
    steps.push({
      text: `$${growthTex(guess!)}$ grows far faster than $T(n)$, so it is an upper bound, but a very loose one. Try a guess built from $\\log n$ or a power of $n$.`,
      mark: 'fail',
    })
    return { applies: true, steps }
  }
  const verdict = compare(target, answer.growth)
  if (verdict !== 0) return { applies: true, steps: [...steps, ...wrongGuess(calls, f, answer, target, verdict)] }

  const plan = makePlan(calls, f, answer)
  const goal = tex(answer.growth)
  const h = plan.h
  const c = (g: string) => (g === '1' ? 'c' : /^\d|^\\left\(\\frac/.test(g) ? `c\\cdot ${g}` : `c\\,${g}`)
  const constantly = (x: number, g: Growth, arg?: Arg) => { const body = tex(g, arg); const k = constant(x, 'up'); return k === '1' ? body : body === '1' ? k : `${k}${/^\d|^\\left\(\\frac/.test(body) ? '\\cdot ' : '\\,'}${body}` }
  const fTex = rename(sumTex(f), v)
  const extra = f.length ? ` + ${fTex}` : ''

  steps.push({
    text: `Guess the answer: $${T} = O(${goal})$. Other methods suggest it, and this one proves it.`,
    tex: [`${T} \\le ${c(goal)}`],
  }, {
    text: `Assume the guess holds for every input smaller than $${v}$, for one constant $c$ that we get to pick later.`,
  }, {
    text: 'Put that into the recurrence.',
    tex: [`${T} \\le ${callSum(calls, (arg) => c(tex(answer.growth, arg)))}${extra}`],
  })
  if (f.length > 1) {
    steps.push({
      text: `Simplify the extra work first. Once $${v}$ is large, its leading part covers the rest.`,
      tex: [`${constant(plan.fLow, 'down') === '1' ? '' : `${constant(plan.fLow, 'down')}\\,`}${tex(h!)} \\;\\le\\; ${fTex} \\;\\le\\; ${constantly(plan.fHigh, h!)}`],
    })
  }

  const D = (g: string) => (g === '1' ? 'd' : /^\d|^\\left\(\\frac/.test(g) ? `d\\cdot ${g}` : `d\\,${g}`)
  const large = `for large $${v}$`

  if (plan.kind === 'exact') {
    steps.push({ text: `The calls give back exactly $${c(goal)}$, and there is nothing to add. The guess holds for any $c$ that covers the base case.`, tex: [`${T} \\le ${c(goal)}`] })
  } else if (plan.kind === 'ratio') {
    const w = calls.weight(h!)
    const steady = isSteady(calls, h!, w)
    const used = steadyWeight(calls, h!, w)
    const wTex = constant(used, 'up')
    steps.push({
      text: steady ? `The calls add up to at most $${wTex}$ of the target.` : `The calls add up to at most $${wTex}$ of the target ${large}, because $f$ grows so quickly between a smaller input and $${v}$.`,
      tex: [`${T} \\le ${wTex}\\,${c(goal)} + ${constantly(plan.fHigh, h!)}`],
    }, {
      text: `That leaves room for the extra work, as long as $c$ is big enough.`,
      tex: [`${wTex}\\,c + ${constant(plan.fHigh, 'up')} \\le c \\;\\iff\\; c \\ge ${constant(plan.upper, 'up')}`, `${T} \\le ${c(goal)}`],
    })
  } else if (plan.kind === 'balance') {
    const shape = steepness(calls, h!)
    const gain = shape.high * calls.drift
    const gainTex = constant(gain, 'down')
    const saved = `${gainTex === '1' ? '' : `${gainTex}\\,`}${c(tex(h!))}`
    steps.push({
      text: calls.divides
        ? shape.exact
          ? `Use $\\log \\frac{${v}}{b} = \\log ${v} - \\log b$. The calls give back the whole target, minus a sliver.`
          : `The logarithm of a smaller input is smaller by a constant, so the calls give back the target minus a sliver${h!.p.num === -1 ? ` (${large})` : ''}.`
        : `${shape.exact ? 'Multiply out.' : `Compare the target at $${v}$ with its value a step earlier.`} The calls give back the whole target, minus a sliver${shape.exact ? '' : ` (${large})`}.`,
      tex: [`${T} \\le ${c(goal)} - ${saved} + ${constantly(plan.fHigh, h!)}`],
    }, {
      text: 'The sliver has the same shape as the extra work, so a big enough $c$ makes it cancel that work.',
      tex: [`c \\ge ${constant(plan.upper, 'up')} \\;\\Rightarrow\\; ${T} \\le ${c(goal)}`],
    })
  } else {
    const minus = plan.minus!
    const m = tex(minus)
    const converges = answer.regime === 'converges'
    steps.push({
      text: `The calls give back exactly $${c(goal)}$, and the extra work is left over. However large $c$ is, this is not $\\le ${c(goal)}$, so the step fails.`,
      tex: [`${T} \\le ${c(goal)} + ${constantly(plan.fHigh, h!)}`],
      mark: 'fail',
    }, {
      text: 'The guess is right, but the assumption is too weak to prove it. Assume a little more, by subtracting a smaller term.',
      tex: [`${T} \\le ${c(goal)} - ${D(m)}`],
    }, {
      text: 'Put the stronger assumption into the recurrence.',
      tex: [`${T} \\le ${callSum(calls, (arg) => `\\left(${c(tex(answer.growth, arg))} - ${D(tex(minus, arg))}\\right)`)}${extra}`],
    })
    if (converges) {
      const gain = constant(steepness(calls, h!).high * calls.drift, 'down')
      steps.push({
        text: `The subtracted term is larger for smaller inputs, so ${large} the calls subtract a sliver more than $${D(m)}$.`,
        tex: [`${T} \\le ${c(goal)} - ${D(m)} - ${gain === '1' ? '' : `${gain}\\,`}${D(tex(h!))} + ${constantly(plan.fHigh, h!)}`],
      })
    } else {
      const w = calls.weight(minus)
      const used = steadyWeight(calls, minus, w)
      const wTex = constant(used, 'down')
      const surplus = constant(used - 1, 'down')
      const countsUp = calls.parts[0].count !== undefined
      steps.push({
        text: `${countsUp ? `There are about $${v}$ calls, each subtracting its own share,` : 'Every call subtracts its own share,'} so together they subtract at least $${wTex}\\,${D(m)}$${isSteady(calls, minus, w) ? '' : ` ${large}`}. Keep one $${D(m)}$ and spend the rest.`,
        tex: [`${T} \\le ${c(goal)} - ${D(m)} - ${surplus === '1' ? '' : `${surplus}\\,`}${D(m)} + ${constantly(plan.fHigh, h!)}`],
      })
    }
    steps.push({
      text: 'What the calls subtract cancels the extra work once $d$ is big enough, and the stronger claim is proved.',
      tex: [`d \\ge ${constant(plan.upper, 'up')} \\;\\Rightarrow\\; ${T} \\le ${c(goal)} - ${D(m)} \\le ${c(goal)}`],
    })
  }

  const zeroAtOne = calls.divides && (answer.growth.p.num > 0 || answer.growth.q.num > 0)
  steps.push({
    text: `Check the base case. ${zeroAtOne ? `The target is 0 at $${v} = 1$, because $\\log 1 = 0$, so start a little higher. ` : ''}Only finitely many small inputs are left, each with a fixed cost, so ${plan.kind === 'strengthen' ? 'once $d$ is fixed, ' : ''}a large enough $c$ covers them all. The upper bound is proved.`,
    tex: [`${T} = O\\!\\left(${goal}\\right)`],
  })

  // Lower bound
  if (plan.kind === 'ratio') {
    steps.push({ text: `Now the lower bound. The first call alone already costs $f(${v})$, and the other calls only add to it.`, tex: [`${T} \\ge ${fTex} \\;\\Rightarrow\\; ${T} = \\Omega\\!\\left(${goal}\\right)`] })
  } else if (plan.kind === 'balance') {
    const loss = constant(steepness(calls, h!).low * calls.drift, 'up')
    const low = constant(plan.fLow, 'down')
    steps.push({
      text: `Now the lower bound, the same way with $\\ge$. This time the sliver must be no larger than the extra work, so $c$ has to be small enough${steepness(calls, h!).exact ? '' : ` (${large})`}.`,
      tex: [`${T} \\ge ${c(goal)} - ${loss === '1' ? '' : `${loss}\\,`}${c(tex(h!))} + ${low === '1' ? '' : tex(h!) === '1' ? low : `${low}\\,`}${low !== '1' && tex(h!) === '1' ? '' : tex(h!)}`, `0 < c \\le ${constant(plan.lower, 'down')} \\;\\Rightarrow\\; ${T} \\ge ${c(goal)}`],
    })
  } else {
    steps.push({
      text: `Now the lower bound, the same way with $\\ge$. The calls give back the whole target${f.length ? ', and the extra work only helps' : ''}, so any $c$ that fits the base case works.`,
      tex: [`${T} \\ge ${c(goal)}${extra} \\ge ${c(goal)}`],
    })
  }
  const both = `${T} = \\Theta\\!\\left(${goal}\\right)`
  if (r.shape.form === 'root') {
    steps.push({ text: 'Both bounds match.', tex: [both] }, { text: 'Put $m = \\log n$ back.', tex: [`T(n) = \\Theta\\!\\left(${growthTex(solve(r).growth)}\\right)`], mark: 'answer' })
  } else steps.push({ text: 'Both bounds match, so the answer is exact.', tex: [both], mark: 'answer' })
  return { applies: true, steps }
}

function callSum(calls: Calls, inside: (arg: Arg) => string): string {
  return calls.parts.map((p) => {
    const body = inside(p.arg)
    if (p.count) return `${p.count}\\cdot ${body}`
    return p.a === 1 ? body : `${p.a}\\cdot ${body}`
  }).join(' + ')
}

/** Follows a guess that is too small or too large to the exact point where it shows. */
function wrongGuess(calls: Calls, f: Recurrence['f'], answer: Answer, target: Growth, verdict: number): Step[] {
  const { fn, v } = calls
  const T = `${fn}(${v})`
  const u = rename(growthTex(target), v)
  const c = u === '1' ? 'c' : /^\d|^\\left\(\\frac/.test(u) ? `c\\cdot ${u}` : `c\\,${u}`
  const cAt = (arg: Arg) => { const body = growthTex(target, arg); return body === '1' ? 'c' : /^\d|^\\left\(\\frac/.test(body) ? `c\\cdot ${body}` : `c\\,${body}` }
  const fTex = rename(sumTex(f), v)
  const extra = f.length ? ` + ${fTex}` : ''
  const w = calls.weight(target)
  const level = Math.abs(w - 1) < 1e-11
  const steps: Step[] = [
    { text: `Test the guess $${T} = O(${u})$: assume it holds for every input smaller than $${v}$, for one constant $c$.`, tex: [`${T} \\le ${c}`] },
    { text: 'Put that into the recurrence.', tex: [`${T} \\le ${callSum(calls, cAt)}${extra}`] },
  ]
  const right = rename(growthTex(answer.growth), v)

  if (verdict < 0) {
    if (!level && w > 1) {
      steps.push({
        text: w === Infinity
          ? `The calls alone add up to far more than $${c}$, and the gap widens as $${v}$ grows. No constant $c$ can fix that: it is on both sides.`
          : `The calls alone add up to about $${constant(w, 'down')}$ times $${c}$. That is already too much, and no constant $c$ can fix it: it is on both sides.`,
        tex: [w === Infinity ? `${T} \\not\\le ${c}` : `${constant(w, 'down')}\\,${c}${extra} \\not\\le ${c}`],
        mark: 'fail',
      })
    } else {
      const rest = level ? sliver(calls, target) : { growth: target, sign: 1 }
      if (!rest) {
        steps.push({ text: `The calls give back exactly $${c}$, so the extra work is left over. It adds up from call to call, faster than any smaller term could cancel.`, tex: [`${c}${extra} \\not\\le ${c}`], mark: 'fail' })
      } else if (rest.sign < 0) {
        steps.push({ text: `The guess gets relatively larger for smaller inputs, so the calls add up to slightly more than $${c}$. No constant $c$ can fix that.`, tex: [`${callSum(calls, cAt)} > ${c}`], mark: 'fail' })
      } else {
        const room = rename(growthTex(rest.growth), v)
        steps.push({
          text: `The calls leave some room below $${c}$, but only about $${room}$ times a constant. The extra work grows faster than that, so it doesn’t fit for any $c$.`,
          tex: [`${fTex} \\not\\le \\text{constant} \\cdot ${room}`],
          mark: 'fail',
        })
      }
    }
    steps.push({ text: `The guess is too small. $${T}$ grows faster than $${u}$. Try something larger${compare(answer.growth, constantGrowth) ? `, such as $${right}$` : ''}.` })
    return steps
  }

  steps.push({
    text: level
      ? `The calls add up to slightly less than $${c}$${f.length ? `, and ${`for large $${v}$`} the gap is big enough to hold the extra work` : ''}.`
      : `The calls add up to about $${w === 0 ? '0' : constant(w, 'up')}$ times $${c}$${w === 0 ? ', which is almost nothing' : ''}${f.length ? '. The room left over holds the extra work once $c$ is big enough' : ''}.`,
    tex: [`${T} \\le ${c}`],
  }, {
    text: 'So the upper bound is true. Check whether it is tight by trying the matching lower bound.',
    tex: [`${T} = O\\!\\left(${u}\\right) \\qquad ${T} \\overset{?}{\\ge} ${c}`],
  }, {
    text: `It isn’t. The calls and the extra work together fall short of $${c}$, whatever $c > 0$ is, so $${T}$ is not $\\Omega(${u})$.`,
    tex: [`${T} \\ne \\Theta\\!\\left(${u}\\right)`],
    mark: 'fail',
  }, { text: `The guess is a true upper bound, but too large to be the answer. Try something smaller, such as $${right}$.` })
  return steps
}

