import { frac, fracInline, fracTex, num, powExact, type Frac } from './fraction'
import { growth, growthTex, logReal, one, plus, rate, same, scaled, zero, type Growth } from './growth'
import { dividedArg, solve, sumTex, type Answer, type Recurrence } from './model'
import type { Derivation, Step } from './types'

type Input = { a: number; b: Frac; f: Recurrence['f']; lead: Recurrence['lead']; answer: Answer; fn?: string; v?: string }

const rename = (tex: string, v: string) => (v === 'n' ? tex : tex.replace(/(?<![\\a-z])n(?![a-z])/g, v))

/** The theorem itself, for T(n) = aT(n/b) + f(n). */
export function masterSteps({ a, b, f, lead, answer, fn = 'T', v = 'n' }: Input): Step[] {
  const critical = logReal(b, frac(a))
  const tex = (g: Growth) => rename(growthTex(g), v)
  const target = tex(growth({ k: critical }))
  const base = fracInline(b)
  const steps: Step[] = [
    {
      text: `Match it to $${fn}(${v}) = a\\,${fn}(${v}/b) + f(${v})$.`,
      tex: [`a = ${a} \\qquad b = ${fracTex(b)} \\qquad f(${v}) = ${rename(sumTex(f), v)}`],
    },
    {
      text: `Work out $${v}^{\\log_b a}$. That is how many base cases the calls end in.`,
      tex: [`${v}^{\\log_{${base}} ${a}}${target === `${v}^{${critical.tex}}` && critical.tex.startsWith('\\log') ? ` \\approx ${v}^{${critical.num.toFixed(3)}}` : ` = ${target}`}`],
    },
  ]
  const conclude = (g: Growth): Step => ({ text: 'So the running time is:', tex: [`${fn}(${v}) = \\Theta\\!\\left(${tex(g)}\\right)`], mark: 'answer' })

  if (!lead) {
    steps.push({ text: `There is no extra work, so $f(${v}) = 0$ and only the base cases count. This is case 1.` }, conclude(answer.growth))
    return steps
  }

  const { g } = lead
  const h = tex(g)
  if (f.length > 1 || h !== rename(sumTex(f), v)) {
    steps.push({ text: `Keep the fastest-growing part of $f(${v})$ and drop its constant factor.`, tex: [`f(${v}) = \\Theta\\!\\left(${h}\\right)`] })
  }

  const steep = g.fact || g.rate
  const decays = !g.fact && g.rate !== null && g.rate.num < 1

  if (answer.regime === 'leaves') {
    steps.push({
      text: `Compare $f(${v})$ with $${target}$. ${decays ? '$f$ shrinks exponentially' : 'The power of $' + v + '$ in $f$ is smaller'}, so $f$ is polynomially smaller.`,
      tex: decays ? undefined : [`${g.k.tex} < ${critical.tex === `${critical.num}` || critical.frac ? critical.tex : `${critical.tex} \\approx ${critical.num.toFixed(3)}`}`],
    }, {
      text: 'This is case 1: the work grows from level to level, and the base cases outweigh everything above them.',
    }, conclude(answer.growth))
    return steps
  }

  if (answer.regime === 'root') {
    steps.push({
      text: steep
        ? `Compare $f(${v})$ with $${target}$. $f$ grows faster than any power of $${v}$, so it is larger.`
        : `Compare $f(${v})$ with $${target}$. The power of $${v}$ in $f$ is larger, so $f$ is polynomially larger.`,
      tex: steep ? undefined : [`${g.k.tex} > ${critical.frac ? critical.tex : `${critical.tex} \\approx ${critical.num.toFixed(3)}`}`],
    })
    const child = rename(growthTex(g, dividedArg(b)), v)
    const ratio = !steep && g.k.frac ? powExact(b, g.k.frac) : null
    const share = ratio ? frac(a * ratio.d, ratio.n) : null
    const d = a / num(b) ** g.k.num
    steps.push({
      text: steep
        ? `Case 3 also needs the regularity check: the calls one level down must cost a fixed fraction less. For large $${v}$ they cost far less than half.`
        : g.p.num >= 0
          ? 'Case 3 also needs the regularity check: the calls one level down must cost a fixed fraction less.'
          : `Case 3 also needs the regularity check: the calls one level down must cost a fixed fraction less. The logarithm adds a factor that tends to 1, so any $d$ above ${share ? `$${fracTex(share)}$` : `$${d.toFixed(3)}$`} works for large $${v}$.`,
      tex: [
        steep
          ? `${a === 1 ? '' : `${a}\\cdot `}${child} \\le \\tfrac{1}{2}\\,${h}`
          : g.p.num >= 0
            ? `${a === 1 ? '' : `${a}\\cdot `}${child} ${g.p.num ? '\\le' : '='} ${share ? scaled(share, g).replace(/(?<![\\a-z])n(?![a-z])/g, v) : `${d.toFixed(3)}\\,${h}`} \\qquad d = ${share ? fracTex(share) : `${d.toFixed(3)}`} < 1`
            : `${a === 1 ? '' : `${a}\\cdot `}${child} \\le d\\,${h} \\qquad d < 1`,
      ],
    }, { text: 'This is case 3: the first call does most of the work, and everything below it adds only a constant factor.' }, conclude(answer.growth))
    return steps
  }

  steps.push({
    text: `Compare $f(${v})$ with $${target}$. Both have $${v}$ to the power $${critical.tex}$${same(g.p, zero) ? '' : `, and $f$ also has $\\log ${v}$ to the power $p = ${g.p.tex}$`}.`,
  })
  const levels = `$\\log ${v}$`
  if (same(g.p, zero)) {
    steps.push({ text: `This is case 2: every level costs the same, so multiply by the number of levels, about ${levels}.` })
  } else if (answer.regime === 'converges') {
    steps.push({ text: `The basic theorem doesn’t cover extra logarithms, so use the extended case 2. With $p < -1$ the levels shrink fast enough to add up to a constant.` })
  } else if (answer.growth.q.num) {
    steps.push({ text: `The basic theorem doesn’t cover extra logarithms, so use the extended case 2. With $p = -1$ the levels add up like $1 + \\tfrac12 + \\tfrac13 + \\dots$, which gives $\\log\\log ${v}$.` })
  } else {
    steps.push({ text: `The basic theorem doesn’t cover extra logarithms, so use the extended case 2. With $p > -1$ the power of the logarithm goes up by one.`, tex: [`p + 1 = ${plus(g.p, one).tex}`] })
  }
  steps.push(conclude(answer.growth))
  return steps
}

const reasons = {
  uneven: 'The Master Theorem needs every call to have the same size, n/b. These calls have different sizes, so there is no single b.',
  subtract: 'The Master Theorem needs the input to be divided, as in T(n/b). Here it shrinks by subtraction, so there is no b.',
  linear: 'The Master Theorem needs the input to be divided, as in T(n/b). Here it shrinks by subtraction, so there is no b.',
  factorial: 'The Master Theorem needs a fixed number of calls on n/b. Here the number of calls depends on n, and the input shrinks by one.',
  root: 'The Master Theorem needs calls on n/b, and a root isn’t a division. Changing the variable to m = log n turns it into one.',
}

export function master(r: Recurrence): Derivation {
  const { shape } = r
  if (shape.form !== 'divide') {
    return { applies: false, reason: reasons[shape.form], instead: shape.form === 'root' ? 'variable' : shape.form === 'linear' ? 'characteristic' : 'tree' }
  }
  const [{ a, b }] = shape.parts
  return { applies: true, steps: masterSteps({ a, b, f: r.f, lead: r.lead, answer: solve(r) }) }
}

/** f(2^m): powers of log n become powers of m, powers of n become exponentials. */
export const lift = (g: Growth): Growth => growth({ rate: g.k.frac ? rate(frac(2), g.k.frac) : null, k: g.p, p: g.q })

/** For square roots: rename log n to m, solve that, and rename back. */
export function variable(r: Recurrence): Derivation {
  const { shape, lead, f } = r
  if (shape.form !== 'root') throw new Error('Only for roots')
  const answer = solve(r)
  const { a, r: root } = shape
  const count = a === 1 ? '' : `${a}\\,`
  const steps: Step[] = [
    { text: `A root is hard to repeat, but a logarithm turns it into a division. Let $n = 2^m$, so $m = \\log n$.`, tex: [`${root === 2 ? '\\sqrt{n}' : `\\sqrt[${root}]{n}`} = 2^{m/${root}}`] },
  ]

  const inM = f.every((t) => !t.g.rate && !t.g.fact)
  if (!inM) {
    steps.push(
      { text: `The extra work $f(n) = ${sumTex(f)}$ is exponential in $n$, while the calls are on tiny inputs. The first call already outweighs all the others together.` },
      { text: 'So the running time is:', tex: [`T(n) = \\Theta\\!\\left(${growthTex(answer.growth)}\\right)`], mark: 'answer' },
    )
    return { applies: true, steps }
  }
  const lifted = f.map((t) => ({ c: t.c, g: lift(t.g) }))
  const liftedTex = rename(sumTex(lifted), 'm')
  steps.push(
    { text: 'Write the recurrence in terms of $m$.', tex: [`T(2^m) = ${count}T\\!\\left(2^{m/${root}}\\right)${f.length ? ` + ${liftedTex}` : ''}`] },
    { text: 'Give $T(2^m)$ its own name, $S(m)$. Now it is an ordinary divide and conquer recurrence.', tex: [`S(m) = ${count}S\\!\\left(\\frac{m}{${root}}\\right)${f.length ? ` + ${liftedTex}` : ''}`] },
  )
  const inner: Recurrence['shape'] = { form: 'divide', parts: [{ a, b: frac(root) }] }
  const innerLead = lead ? { c: lead.c, g: lift(lead.g) } : null
  const innerAnswer = solve({ shape: inner, lead: innerLead })
  const solved = masterSteps({ a, b: frac(root), f: lifted, lead: innerLead, answer: innerAnswer, fn: 'S', v: 'm' })
  steps.push(...solved.map((s, i) => ({ ...s, mark: undefined, text: i === solved.length - 1 ? 'So, in terms of $m$:' : i === 0 ? `Solve it with the Master Theorem. ${s.text}` : s.text })))
  steps.push({ text: 'Put $m = \\log n$ back.', tex: [`T(n) = S(\\log n) = \\Theta\\!\\left(${growthTex(answer.growth)}\\right)`], mark: 'answer' })
  return { applies: true, steps }
}

