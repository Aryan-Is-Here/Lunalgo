import { recorder } from '../../../engine/recorder'
import { letter, short } from '../../../engine/text'
import type { Frame, Vars } from '../../../engine/types'
import type { Item, KnapsackInput } from '../../knapsack'

export type NamedItem = Item & { name: string }
export type FractionalState = {
  items: NamedItem[]
  sorted: boolean
  capacity: number
  /** What went into the bag, in order. */
  packed: { name: string; take: number }[]
  looking: number | null
  /** How much of the item in question fits. */
  fits: number | null
  done: boolean
}

export function fractionalFrames({ items: input, capacity }: KnapsackInput): Frame<FractionalState>[] {
  const counts = { 'items looked at': 0 }
  const { frames, push } = recorder<FractionalState>()
  let items: NamedItem[] = input.map((item, i) => ({ ...item, name: letter(i) }))
  const packed: FractionalState['packed'] = []
  let sorted = false
  let room = capacity
  let total = 0

  const show = (tag: string, message: string, vars: Vars = {}, state: Partial<FractionalState> = {}) =>
    push({
      state: { items, sorted, capacity, packed, looking: null, fits: null, done: false, ...state },
      vars: { x: null, take: null, room: sorted ? room : null, total: sorted ? short(total) : null, ...vars },
      counts,
      tag,
      message,
    })
  const rate = ({ value, weight }: Item) => value / weight

  show('sort', 'Each block is one item. Its width is the weight and its height is the value per kilo, so its area is what it is worth.')
  items = [...items].sort((a, b) => rate(b) - rate(a))
  sorted = true
  show('sort', items.length === 1 ? 'One item, so there is nothing to sort.' : `Sort by value per kilo. ${items[0].name} leads, with ${short(rate(items[0]))} for every kilo.`)

  for (const [i, item] of items.entries()) {
    const { name, value, weight } = item
    if (room === 0) {
      show('full', `The bag is full, so ${i === items.length - 1 ? `${name} stays` : `${name} and everything after it stay`} behind.`, { x: name }, { looking: i })
      break
    }
    counts['items looked at']++
    const take = Math.min(weight, room)
    const whole = take === weight
    show('take', whole
      ? `${name} weighs ${weight} and there is room for ${room}, so all of it fits.`
      : `${name} weighs ${weight}, but there is only room for ${room}. Cut off ${room} and take that.`, { x: name, take }, { looking: i, fits: take })
    const gain = (value * take) / weight
    packed.push({ name, take })
    room -= take
    total += gain
    show('add', whole
      ? `Pack ${name} for ${value}. The bag is now worth ${short(total)}, with room for ${room} more.`
      : `Pack ${take} of the ${weight} kilos of ${name}. That is worth ${value} × ${take} ÷ ${weight} = ${short(gain)}.`, { x: name, take }, { looking: i })
  }
  show('done', `The bag is worth ${short(total)}${room ? `, and still has room for ${room}. There is nothing left to pack` : ', the most it can hold'}.`, {}, { done: true })
  return frames
}
