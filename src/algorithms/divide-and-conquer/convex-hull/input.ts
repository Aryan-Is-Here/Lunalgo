import { randomInt } from '../../../engine/input'
import type { InputSpec, Parsed } from '../../../engine/types'

export type Point = { x: number; y: number }
export const WIDE = 30
export const HIGH = 15
const MAX = 14

const fail = (error: string): Parsed<Point[]> => ({ ok: false, error })

/** Any mix of brackets, commas and spaces, as long as the numbers come in pairs. */
function parse(text: string): Parsed<Point[]> {
  const parts = text.split(/[\s,;()[\]]+/).filter(Boolean)
  const bad = parts.find((part) => !/^[+-]?\d+$/.test(part))
  if (bad !== undefined) return fail(`“${bad}” isn’t a whole number. Write points like (3, 4) (10, 2).`)
  if (parts.length % 2) return fail(`Points come in pairs of numbers, but the last one, ${parts.at(-1)}, has no partner.`)

  const points: Point[] = []
  for (let i = 0; i < parts.length; i += 2) {
    const [x, y] = [Number(parts[i]) || 0, Number(parts[i + 1]) || 0]
    if (x < 0 || x > WIDE || y < 0 || y > HIGH) return fail(`(${x}, ${y}) is off the grid. Use x from 0 to ${WIDE} and y from 0 to ${HIGH}.`)
    // The same point twice changes nothing.
    if (!points.some((p) => p.x === x && p.y === y)) points.push({ x, y })
  }
  if (points.length < 3) return fail('Enter at least 3 different points.')
  if (points.length > MAX) return fail(`That’s ${points.length} points. Use up to ${MAX} so every step stays readable.`)
  return { ok: true, value: points }
}

export const input: InputSpec<Point[]> = {
  fields: [{ id: 'points', label: 'Your points', hint: `3 to ${MAX} points, x up to ${WIDE} and y up to ${HIGH}` }],
  initial: [
    { x: 2, y: 6 }, { x: 5, y: 12 }, { x: 7, y: 3 }, { x: 9, y: 8 }, { x: 12, y: 14 }, { x: 14, y: 6 },
    { x: 16, y: 10 }, { x: 18, y: 1 }, { x: 21, y: 12 }, { x: 23, y: 5 }, { x: 28, y: 8 },
  ],
  format: (points) => ({ points: points.map(({ x, y }) => `(${x}, ${y})`).join(' ') }),
  parse: ({ points }) => parse(points),
  random: () => {
    const points: Point[] = []
    const size = randomInt(8, 13)
    while (points.length < size) {
      const point = { x: randomInt(1, WIDE - 1), y: randomInt(1, HIGH - 1) }
      // Far enough apart to tell their labels from each other.
      if (points.every((p) => Math.hypot(p.x - point.x, p.y - point.y) >= 2.2)) points.push(point)
    }
    return points
  },
}
