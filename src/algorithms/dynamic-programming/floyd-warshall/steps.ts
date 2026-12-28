import { recorder } from '../../../engine/recorder'
import { letter, plural } from '../../../engine/text'
import type { Frame } from '../../../engine/types'
import type { Edge, Graph } from '../../graph'

export type FloydWarshallState = {
  n: number
  edges: Edge[]
  /** The distances known, from the row to the column. */
  d: (number | null)[][]
  /** The vertex that ways may now pass through. */
  k: number | null
  i: number | null
  j: number | null
  /** The edges on the way from i through k to j. */
  way: number[]
}

export function floydWarshallFrames({ n, edges }: Graph): Frame<FloydWarshallState>[] {
  const counts = { 'ways compared': 0, improvements: 0 }
  const { frames, push } = recorder<FloydWarshallState>()
  const d = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : null) as number | null))
  /** The edges behind every distance, for the drawing only. */
  const ways = Array.from({ length: n }, () => Array.from({ length: n }, () => [] as number[]))
  edges.forEach(({ u, v, w }, e) => {
    d[u][v] = w
    ways[u][v] = [e]
  })

  const show = (tag: string, message: string, k: number | null = null, i: number | null = null, j: number | null = null, way: number[] = []) => {
    const name = (v: number | null) => (v === null ? null : letter(v))
    push({ state: { n, edges, d, k, i, j, way }, vars: { k: name(k), i: name(i), j: name(j) }, counts, tag, message })
  }
  const plus = (w: number) => (w < 0 ? `− ${-w}` : `+ ${w}`)

  show('start', 'The table starts with single edges only: from the row to the column. ∞ means no edge leads there directly.')
  for (let k = 0; k < n; k++) {
    const via = letter(k)
    show('round', `Now ways may also pass through ${via}. ${via}’s own row and column and the zeros can’t change in this round, so those steps are left out.`, k)
    for (let i = 0; i < n; i++) {
      if (i === k) continue
      const first = d[i][k]
      if (first === null) {
        show('blocked', `There is no way from ${letter(i)} to ${via} yet, so ${via} can’t help anything in row ${letter(i)}.`, k, i)
        continue
      }
      for (let j = 0; j < n; j++) {
        if (j === k || j === i) continue
        const [from, to] = [letter(i), letter(j)]
        const second = d[k][j]
        if (second === null) {
          show('dead', `${via} doesn’t lead to ${to} yet, so this is no way from ${from} to ${to}.`, k, i, j, ways[i][k])
          continue
        }
        counts['ways compared']++
        const known = d[i][j]
        const through = first + second
        const wins = known === null || through < known
        const way = [...ways[i][k], ...ways[k][j]]
        show('look', `${from} to ${to} through ${via}: ${first} ${plus(second)} = ${through}. ${known === null ? 'No other way was known.' : wins ? `That beats ${known}.` : `That doesn’t beat ${known}.`}`, k, i, j, way)
        if (!wins) continue
        d[i][j] = through
        ways[i][j] = way
        counts.improvements++
        show('better', `The distance from ${from} to ${to} becomes ${through}.`, k, i, j, way)
      }
    }
  }
  const missing = d.flat().filter((x) => x === null).length
  show('done', `Every vertex has had its turn, so all ${n * n} distances are final.${missing ? ` ${plural(missing, 'pair')} ha${missing === 1 ? 's' : 've'} no way at all.` : ''}`)
  return frames
}
