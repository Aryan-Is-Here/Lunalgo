import { randomInt } from '../../../engine/input'
import { knapsackInput } from '../../knapsack'

export const input = knapsackInput({
  most: 7,
  weight: 40,
  value: 999,
  capacity: 100,
  initial: { items: [{ value: 60, weight: 10 }, { value: 100, weight: 20 }, { value: 45, weight: 15 }, { value: 120, weight: 30 }, { value: 30, weight: 5 }], capacity: 50 },
  random: () => {
    const items = Array.from({ length: randomInt(4, 7) }, () => ({ value: randomInt(10, 99), weight: randomInt(4, 16) }))
    const all = items.reduce((sum, item) => sum + item.weight, 0)
    return { items, capacity: randomInt(Math.ceil(all * 0.4), Math.ceil(all * 0.8)) }
  },
})
