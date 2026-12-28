import { recorder } from '../../../engine/recorder'
import { letter, listed } from '../../../engine/text'
import type { Frame, Vars } from '../../../engine/types'
import type { Item, KnapsackInput } from '../../knapsack'

export type KnapsackState = {
  items: Item[]
  capacity: number
  /** One row for each number of items, from none. `null` is not worked out yet. */
  best: (number | null)[][]
  /** The cell in this step, as row and column. */
  at: [number, number] | null
  /** The cells it depends on: without the item, and the room left with it. */
  from: [number, number][]
  /** The cells walked through at the end, and the items found on the way. */
  walk: [number, number][]
  packed: number[]
}

export function knapsackFrames({ items, capacity }: KnapsackInput): Frame<KnapsackState>[] {
  const n = items.length
  const counts = { 'cells filled': 0 }
  const { frames, push } = recorder<KnapsackState>()
  const best = Array.from({ length: n + 1 }, () => Array<number | null>(capacity + 1).fill(null))
  const walk: [number, number][] = []
  const packed: number[] = []

  const show = (tag: string, message: string, state: Partial<KnapsackState> = {}, vars: Vars = {}) =>
    push({ state: { items, capacity, best, at: null, from: [], walk, packed, ...state }, vars: { i: null, c: null, value: null, weight: null, ...vars }, counts, tag, message })

  best[0].fill(0)
  show('base', 'Each cell will hold the most value that the items up to its row can bring with the room of its column. With no items, that is 0 everywhere.')

  for (let i = 1; i <= n; i++) {
    const { value, weight } = items[i - 1]
    const name = letter(i - 1)
    show('item', `Now ${name} may be used too. It is worth ${value} and weighs ${weight}.`, {}, { i, value, weight })
    for (let c = 0; c <= capacity; c++) {
      const without = best[i - 1][c]!
      const vars = { i, c, value, weight }
      counts['cells filled']++
      if (weight > c) {
        best[i][c] = without
        show('skip', `Room ${c}: ${name} weighs ${weight} and doesn’t fit, so copy ${without} from above.`, { at: [i, c], from: [[i - 1, c]] }, vars)
        continue
      }
      const rest = best[i - 1][c - weight]!
      const withIt = value + rest
      best[i][c] = Math.max(without, withIt)
      show('choose', `Room ${c}: without ${name} it is ${without}. With ${name} it is ${value} + ${rest} = ${withIt}, the ${rest} coming from room ${c - weight}. ${withIt > without ? `Take ${name}.` : withIt === without ? 'A tie, so nothing changes.' : `Better without ${name}.`}`,
        { at: [i, c], from: [[i - 1, c], [i - 1, c - weight]] }, vars)
    }
  }

  let c = capacity
  for (let i = n; i > 0; i--) {
    const { value, weight } = items[i - 1]
    const name = letter(i - 1)
    const here = best[i][c]
    walk.push([i, c])
    const vars = { i, c, value, weight }
    if (here === best[i - 1][c]) {
      show('without', `${i === n ? `The answer is ${here}. Now find out which items gave it. ` : ''}Row ${name} has ${here}, the same as the row above, so ${name} isn’t needed.`, { at: [i, c], from: [[i - 1, c]] }, vars)
      continue
    }
    packed.push(i - 1)
    show('with', `${i === n ? `The answer is ${here}. Now find out which items gave it. ` : ''}Row ${name} has ${here}, more than the ${best[i - 1][c]} above, so ${name} is packed. That leaves room for ${c - weight}.`, { at: [i, c], from: [[i - 1, c - weight]] }, vars)
    c -= weight
  }
  const names = [...packed].sort((x, y) => x - y).map(letter)
  show('done', names.length
    ? `Pack ${listed(names)} for a value of ${best[n][capacity]}. No other set of whole items that fits is worth more.`
    : 'Nothing fits into the bag, so its value is 0.')
  return frames
}
