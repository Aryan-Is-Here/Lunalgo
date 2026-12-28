import { parseNumber, parsePairs } from '../engine/input'
import type { InputSpec } from '../engine/types'

export type Item = { value: number; weight: number }
export type KnapsackInput = { items: Item[]; capacity: number }

/** The input that both knapsack problems share, with their own limits. */
export function knapsackInput({ most, weight, value, capacity, initial, random }: {
  most: number
  weight: number
  value: number
  capacity: number
  initial: KnapsackInput
  random: () => KnapsackInput
}): InputSpec<KnapsackInput> {
  return {
    fields: [
      { id: 'items', label: 'Your items', hint: `1 to ${most}, each as value/weight, weights up to ${weight}` },
      { id: 'capacity', label: 'Bag holds', hint: `up to ${capacity}`, short: true },
    ],
    initial,
    format: (now) => ({ items: now.items.map((item) => `${item.value}/${item.weight}`).join(', '), capacity: `${now.capacity}` }),
    parse: (values) => {
      const pairs = parsePairs(values.items, [{ name: 'value', low: 1, high: value }, { name: 'weight', low: 1, high: weight }], { max: most, example: '60/10', thing: 'item' })
      if (!pairs.ok) return pairs
      const limit = parseNumber('What the bag holds', values.capacity, 1, capacity)
      if (!limit.ok) return limit
      return { ok: true, value: { items: pairs.value.map(([v, w]) => ({ value: v, weight: w })), capacity: limit.value } }
    },
    random,
  }
}
