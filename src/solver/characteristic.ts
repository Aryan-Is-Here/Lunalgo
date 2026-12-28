import { growthTex, compareRates } from './growth'
import { callsTex, growthRate, solve, sumTex, type Recurrence } from './model'
import type { Derivation, Step } from './types'

const signed = (n: number, body: string) => `${n < 0 ? '-' : '+'} ${Math.abs(n) === 1 && body ? '' : Math.abs(n)}${body}`
const xPower = (e: number) => (e === 0 ? '' : e === 1 ? 'x' : `x^{${e}}`)

/** For Fibonacci-style recurrences: guess x^n, solve for x. */
export function characteristic(r: Recurrence): Derivation {
  const { shape, lead, f, calls } = r
  if (shape.form !== 'linear') throw new Error('Only for several subtractions')
  const { parts } = shape
  const degree = parts.at(-1)!.b
  const answer = solve(r)
  const { rate, value } = growthRate(parts)
  const equation = `x^{${degree}} ${parts.map((p) => signed(-p.a, xPower(degree - p.b))).join(' ')} = 0`

  const steps: Step[] = [
    { text: 'Set the extra work aside and look at the calls alone.', tex: [`T(n) = ${callsTex(calls)}`] },
    {
      text: 'Each value is a fixed mix of earlier ones, so try a solution that multiplies by the same $x$ every step: $T(n) = x^n$.',
      tex: [`x^{n} = ${parts.map((p) => `${p.a === 1 ? '' : p.a}x^{n-${p.b}}`).join(' + ')}`],
    },
    { text: `Divide by $x^{n-${degree}}$ and move everything to one side. This is the characteristic equation.`, tex: [equation] },
  ]

  const quadratic = parts.length === 2 && parts[0].b === 1 && degree === 2
  if (quadratic) {
    const [p, q] = [parts[0].a, parts[1].a]
    const other = p - value
    steps.push({
      text: 'Solve it with the quadratic formula.',
      tex: [
        `x = \\frac{${p} \\pm \\sqrt{${p === 1 ? 1 : `${p}^2`} + 4\\cdot ${q}}}{2}`,
        `x_1 = ${rate!.pow('1').replace(/\^\{1\}$/, '').replace(/^\\left\((.*)\\right\)$/, '$1')}${Number.isInteger(value) ? '' : ` \\approx ${value.toFixed(3)}`} \\qquad x_2 ${Number.isInteger(other) ? '=' : '\\approx'} ${Number.isInteger(other) ? other : other.toFixed(3)}`,
      ],
    }, {
      text: 'Every solution is a mix of the two powers. The larger root takes over as $n$ grows.',
      tex: ['T(n) = A\\,x_1^{\\,n} + B\\,x_2^{\\,n}'],
    })
  } else {
    steps.push({
      text: `Only one root is positive, and no other root is larger in size, so it sets the growth. ${Number.isInteger(value) ? 'It is a whole number.' : 'Find it numerically.'}`,
      tex: [`x_1 ${Number.isInteger(value) ? '=' : '\\approx'} ${Number.isInteger(value) ? value : value.toFixed(3)}`],
    })
  }

  const home = growthTex(answer.home)
  if (!lead) steps.push({ text: 'There is no extra work to add back.' })
  else if (answer.regime === 'leaves') {
    steps.push({
      text: `Bring back the extra work, $f(n) = ${sumTex(f)}$. It grows more slowly than $${home}$, so all of it together adds only a constant factor.`,
    })
  } else if (answer.regime === 'root') {
    steps.push({ text: `Bring back the extra work, $f(n) = ${sumTex(f)}$. It grows faster than $${home}$, so the first call outweighs everything below it.` })
  } else {
    const equal = compareRates(lead.g.rate, answer.home.rate) === 0
    steps.push({
      text: `Bring back the extra work, $f(n) = ${sumTex(f)}$. ${equal ? `It grows with the same base as $${home}$, so the two reinforce each other.` : ''} ${answer.regime === 'balanced' ? 'Each of the $n$ steps adds its own share, and the shares add up to an extra factor.' : 'The shares shrink fast enough to add up to a constant.'}`,
    })
  }
  steps.push({
    text: 'So the running time is:',
    tex: [`T(n) = \\Theta\\!\\left(${growthTex(answer.growth)}\\right)${quadratic && !Number.isInteger(value) && answer.regime === 'leaves' ? ` \\approx \\Theta\\!\\left(${value.toFixed(3)}^{n}\\right)` : ''}`],
    mark: 'answer',
  })
  return { applies: true, steps }
}
