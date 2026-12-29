import { parseNumber, randomInt } from '../../../engine/input'
import type { InputSpec } from '../../../engine/types'

/** The size of the board, which is also the number of queens. */
export const input: InputSpec<number> = {
  fields: [{ id: 'n', label: 'Queens', hint: '1 to 7, on a board of the same size' }],
  initial: 4,
  format: (n) => ({ n: `${n}` }),
  parse: ({ n }) => parseNumber('The number of queens', n, 1, 7),
  random: (now) => {
    // A different size each time, or the button would seem to do nothing.
    const sizes = [2, 3, 4, 5, 6, 7].filter((n) => `${n}` !== now?.n.trim())
    return sizes[randomInt(0, sizes.length - 1)]
  },
}
