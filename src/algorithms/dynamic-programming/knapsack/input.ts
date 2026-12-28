import { randomInt } from '../../../engine/input'
import { knapsackInput } from '../../knapsack'

export const input = knapsackInput({
  most: 6,
  weight: 12,
  value: 999,
  capacity: 12,
  initial: { items: [{ value: 6, weight: 3 }, { value: 9, weight: 4 }, { value: 13, weight: 5 }, { value: 4, weight: 2 }], capacity: 9 },
  random: () => ({ items: Array.from({ length: randomInt(4, 5) }, () => ({ value: randomInt(2, 30), weight: randomInt(1, 7) })), capacity: randomInt(7, 11) }),
})
