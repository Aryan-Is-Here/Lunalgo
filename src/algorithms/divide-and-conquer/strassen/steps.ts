import { recorder } from '../../../engine/recorder'
import type { Frame } from '../../../engine/types'
import type { Matrix, StrassenInput } from './input'

/** One call: its two factors, its seven products and as much of the answer as it has. */
export type Panel = {
  title: string
  A: Matrix
  B: Matrix
  C: (number | null)[][]
  products: (Matrix | null)[]
  /** Quarters in use, numbered 0 to 3 along the rows. */
  inA: number[]
  inB: number[]
  inC: number | null
  /** The product being worked out, or the signed products being added up. */
  current: number | null
  terms: { product: number; sign: 1 | -1 }[]
}
export type StrassenState = { panels: Panel[] }

type Side = { parts: [number, 1 | -1][]; text: string }
const side = (names: string, text: string): Side => ({
  text,
  parts: [...text.matchAll(/([−+]?) ?([a-h])/g)].map(([, sign, name]) => [names.indexOf(name), sign === '−' ? -1 : 1]),
})
export const recipes = [
  ['a', 'f − h'], ['a + b', 'h'], ['c + d', 'e'], ['d', 'g − e'], ['a + d', 'e + h'], ['b − d', 'g + h'], ['a − c', 'e + f'],
].map(([left, right]) => ({ left: side('abcd', left), right: side('efgh', right) }))

const answers: { tag: string; name: string; text: string; terms: Panel['terms'] }[] = [
  { tag: 'c11', name: 'top left', text: 'P5 + P4 − P2 + P6', terms: [{ product: 4, sign: 1 }, { product: 3, sign: 1 }, { product: 1, sign: -1 }, { product: 5, sign: 1 }] },
  { tag: 'c12', name: 'top right', text: 'P1 + P2', terms: [{ product: 0, sign: 1 }, { product: 1, sign: 1 }] },
  { tag: 'c21', name: 'bottom left', text: 'P3 + P4', terms: [{ product: 2, sign: 1 }, { product: 3, sign: 1 }] },
  { tag: 'c22', name: 'bottom right', text: 'P1 + P5 − P3 − P7', terms: [{ product: 0, sign: 1 }, { product: 4, sign: 1 }, { product: 2, sign: -1 }, { product: 6, sign: -1 }] },
]

const quarter = (X: Matrix, q: number): Matrix => {
  const m = X.length / 2
  const [row, col] = [Math.floor(q / 2) * m, (q % 2) * m]
  return X.slice(row, row + m).map((line) => line.slice(col, col + m))
}
const total = (terms: { matrix: Matrix; sign: number }[]): Matrix =>
  terms[0].matrix.map((row, i) => row.map((_, j) => terms.reduce((sum, { matrix, sign }) => sum + sign * matrix[i][j], 0)))
const wrap = ({ text, parts }: Side) => (parts.length > 1 ? `(${text})` : text)
export const formula = (k: number) => `${wrap(recipes[k].left)} × ${wrap(recipes[k].right)}`

/** A sum of whole numbers, such as 5 − 2 + 7. */
const written = (terms: { value: number; sign: number }[]) =>
  terms.map(({ value, sign }, i) => `${i ? (sign < 0 ? ' − ' : ' + ') : ''}${value < 0 && i ? `(${value})` : value}`).join('')

export function strassenFrames({ A, B }: StrassenInput): Frame<StrassenState>[] {
  const counts = { multiplications: 0, additions: 0 }
  const panels: Panel[] = []
  const { frames, push } = recorder<StrassenState>()
  const show = (tag: string, message: string) => {
    const { A: here, products } = panels.at(-1)!
    push({
      state: { panels },
      vars: {
        n: here.length,
        ...Object.fromEntries(products.map((p, k) => [`p${k + 1}`, p ? (p.length === 1 ? p[0][0] : `${p.length}×${p.length}`) : null])),
      },
      counts,
      tag,
      message,
    })
  }
  /** Every entry of a sum of `terms` matrices costs one addition per extra term. */
  const countSum = (terms: number, m: number) => { counts.additions += (terms - 1) * m * m }

  function multiply(A: Matrix, B: Matrix, title: string): Matrix {
    const n = A.length
    const panel: Panel = { title, A, B, C: A.map((row) => row.map(() => null)), products: Array(7).fill(null), inA: [], inB: [], inC: null, current: null, terms: [] }
    const mark = (change: Partial<Panel>) => Object.assign(panel, { inA: [], inB: [], inC: null, current: null, terms: [] }, change)
    panels.push(panel)

    if (n === 1) {
      const product = A[0][0] * B[0][0]
      counts.multiplications++
      panel.C = [[product]]
      mark({ inC: 0 })
      show('base', `Both are single numbers, so just multiply: ${A[0][0]} × ${B[0][0]} = ${product}.`)
      panels.pop()
      return [[product]]
    }

    show('call', panels.length === 1 ? `Multiply two ${n} × ${n} matrices.` : `${title} is a product of ${n} × ${n} matrices, so do the same with them.`)
    mark({ inA: [0, 1, 2, 3], inB: [0, 1, 2, 3] })
    show('split', `Split each matrix into quarters: a, b, c, d and e, f, g, h${n === 2 ? ', which are single numbers here' : `, each ${n / 2} × ${n / 2}`}.`)

    const m = n / 2
    recipes.forEach(({ left, right }, k) => {
      const factor = (X: Matrix, { parts }: Side) => {
        countSum(parts.length, m)
        return total(parts.map(([q, sign]) => ({ matrix: quarter(X, q), sign })))
      }
      const [x, y] = [factor(A, left), factor(B, right)]
      mark({ inA: left.parts.map(([q]) => q), inB: right.parts.map(([q]) => q), current: k })
      const name = `P${k + 1}`
      show(`p${k + 1}`, m === 1
        ? `${name} = ${formula(k)}. In numbers, that is ${x[0][0]} × ${y[0][0]}.`
        : `${name} = ${formula(k)}. Work out both factors, then multiply them with a call of its own.`)
      panel.products[k] = multiply(x, y, `${name} = ${formula(k)}`)
    })

    answers.forEach(({ tag, name, text, terms }, q) => {
      const parts = terms.map(({ product, sign }) => ({ matrix: panel.products[product]!, sign }))
      const result = total(parts)
      countSum(terms.length, m)
      result.forEach((row, i) => row.forEach((value, j) => { panel.C[Math.floor(q / 2) * m + i][(q % 2) * m + j] = value }))
      mark({ inC: q, terms })
      show(tag, m === 1
        ? `The ${name} is ${text} = ${written(parts.map(({ matrix, sign }) => ({ value: matrix[0][0], sign })))} = ${result[0][0]}.`
        : `The ${name} quarter is ${text}, added entry by entry.`)
    })

    mark({})
    const naive = n ** 3
    show('done', panels.length === 1
      ? `Done, with ${counts.multiplications} multiplications. Row by column would take ${naive}.`
      : `${title.slice(0, 2)} is ready. Hand it back.`)
    panels.pop()
    return panel.C as Matrix
  }

  multiply(A, B, 'C = A × B')
  return frames
}
