import { recorder } from '../../../engine/recorder'
import { plural } from '../../../engine/text'
import type { Frame, Vars } from '../../../engine/types'

export type MatrixChainState = {
  p: number[]
  /** Counted from 1, as in the code, so row and column 0 are not used. */
  cost: (number | null)[][]
  split: (number | null)[][]
  at: [number, number] | null
  /** Where the chain is cut in this step. */
  k: number | null
  /** The parts that have their brackets already. */
  brackets: [number, number][]
}

export function matrixChainFrames(p: number[]): Frame<MatrixChainState>[] {
  const n = p.length - 1
  const counts = { 'splits tried': 0 }
  const { frames, push } = recorder<MatrixChainState>()
  const cost = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i > 0 && i === j ? 0 : null) as number | null))
  const split = Array.from({ length: n + 1 }, () => Array<number | null>(n + 1).fill(null))
  const brackets: [number, number][] = []

  const show = (tag: string, message: string, at: [number, number] | null = null, k: number | null = null, c: number | null = null) => {
    const vars: Vars = { i: at && at[0], j: at && at[1], k, c }
    push({ state: { p, cost, split, at, k, brackets }, vars, counts, tag, message })
  }
  const name = (i: number, j: number) => (i === j ? `A${i}` : j === i + 1 ? `A${i} and A${j}` : `A${i} to A${j}`)

  show('base', `${n} matrices in a row. Each cell will hold the fewest multiplications for the matrices from its row to its column. A single matrix needs none.`)
  for (let length = 2; length <= n; length++) {
    for (let i = 1; i + length - 1 <= n; i++) {
      const j = i + length - 1
      show('cell', `${length === n ? 'Finally, the whole chain' : `Next, ${name(i, j)}`}: ${plural(j - i, 'place')} to cut it in two.`, [i, j])
      for (let k = i; k < j; k++) {
        counts['splits tried']++
        const [left, right, join] = [cost[i][k]!, cost[k + 1][j]!, p[i - 1] * p[k] * p[j]]
        const c = left + right + join
        const known = cost[i][j]
        const wins = known === null || c < known
        show('try', `Cut after A${k}: ${left} for the left part, ${right} for the right, and ${p[i - 1]}×${p[k]}×${p[j]} = ${join} to multiply the two. That makes ${c}${known === null ? '' : wins ? `, less than ${known}` : `, no less than ${known}`}.`, [i, j], k, c)
        if (!wins) continue
        cost[i][j] = c
        split[i][j] = k
        show('better', `Keep ${c} as the best so far for ${name(i, j)}, cut after A${k}.`, [i, j], k, c)
      }
    }
  }
  show('done', `The whole chain takes ${plural(cost[1][n]!, 'multiplication')} at best. The cuts that were kept say where the brackets go.`, [1, n])

  const text = (i: number, j: number): string => (i === j ? `A${i}` : `(${text(i, split[i][j]!)} ${text(split[i][j]! + 1, j)})`)
  function order(i: number, j: number) {
    if (i === j) return
    const k = split[i][j]!
    brackets.push([i, j])
    show('bracket', `Cut ${name(i, j)} after A${k}: ${name(i, k)} on the left, ${name(k + 1, j)} on the right.${brackets.length === n - 1 ? ` That gives ${text(1, n)}.` : ''}`, [i, j], k)
    order(i, k)
    order(k + 1, j)
  }
  order(1, n)
  return frames
}
