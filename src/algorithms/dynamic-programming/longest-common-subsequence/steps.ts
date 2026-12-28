import { recorder } from '../../../engine/recorder'
import { plural } from '../../../engine/text'
import type { Frame, Vars } from '../../../engine/types'
import type { LcsInput } from './input'

export type LcsState = {
  a: string
  b: string
  /** Row 0 and column 0 stand for no characters at all. */
  length: (number | null)[][]
  at: [number, number] | null
  from: [number, number][]
  /** The way back, and the cells on it where a shared character was found. */
  walk: [number, number][]
  kept: [number, number][]
  shared: string
}

export function lcsFrames({ a, b }: LcsInput): Frame<LcsState>[] {
  const [m, n] = [a.length, b.length]
  const counts = { 'cells filled': 0, matches: 0 }
  const { frames, push } = recorder<LcsState>()
  const length = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i && j ? null : 0) as number | null))
  const walk: [number, number][] = []
  const kept: [number, number][] = []
  let shared = ''

  const show = (tag: string, message: string, state: Partial<LcsState> = {}) => {
    const [i, j] = state.at ?? [null, null]
    const vars: Vars = { i, j, 'a[i-1]': i ? a[i - 1] : null, 'b[j-1]': j ? b[j - 1] : null }
    push({ state: { a, b, length, at: null, from: [], walk, kept, shared, ...state }, vars, counts, tag, message })
  }

  show('base', 'Each cell will hold the longest match between the start of one word and the start of the other. With no letters on one side, that is 0.')
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      counts['cells filled']++
      const [x, y] = [a[i - 1], b[j - 1]]
      if (x === y) {
        counts.matches++
        const before = length[i - 1][j - 1]!
        length[i][j] = before + 1
        show('match', `${x} and ${y} are the same. Add 1 to the ${before} from before both letters.`, { at: [i, j], from: [[i - 1, j - 1]] })
      } else {
        const [up, left] = [length[i - 1][j]!, length[i][j - 1]!]
        length[i][j] = Math.max(up, left)
        show('differ', `${x} and ${y} differ, so one of them has to go. Without ${x} it is ${up}, without ${y} it is ${left}. Keep the larger.`, { at: [i, j], from: [[i - 1, j], [i, j - 1]] })
      }
    }
  }

  let [i, j] = [m, n]
  while (i > 0 && j > 0) {
    const first = !walk.length
    const lead = first ? `The longest match has length ${length[m][n]}. Now walk back to find it. ` : ''
    walk.push([i, j])
    const [x, y] = [a[i - 1], b[j - 1]]
    if (x === y) {
      shared = x + shared
      kept.push([i, j])
      show('keep', `${lead}Both letters are ${x}, so ${x} belongs to the answer. Step back in both words.`, { at: [i, j], from: [[i - 1, j - 1]] })
      i--
      j--
    } else if (length[i - 1][j]! >= length[i][j - 1]!) {
      show('up', `${lead}${x} and ${y} differ. The cell above, ${length[i - 1][j]}, is at least as large as the one on the left, so go up.`, { at: [i, j], from: [[i - 1, j]] })
      i--
    } else {
      show('left', `${lead}${x} and ${y} differ. The cell on the left, ${length[i][j - 1]}, is larger than the one above, so go left.`, { at: [i, j], from: [[i, j - 1]] })
      j--
    }
  }
  show('done', shared ? `The longest common subsequence is ${shared}, with ${plural(shared.length, 'letter')}. Its letters appear in both words in this order.` : 'The words have no letter in common, so the answer is empty.')
  return frames
}
