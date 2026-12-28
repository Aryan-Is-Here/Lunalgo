import { parsePairs, randomInt } from '../../../engine/input'
import type { InputSpec } from '../../../engine/types'

export type Activity = { start: number; finish: number }
export const DAY = 24

export const input: InputSpec<Activity[]> = {
  fields: [{ id: 'activities', label: 'Your activities', hint: `1 to 11, each as start-finish, from 0 to ${DAY}` }],
  initial: [
    { start: 8, finish: 11 }, { start: 1, finish: 4 }, { start: 5, finish: 7 }, { start: 0, finish: 6 }, { start: 3, finish: 5 },
    { start: 12, finish: 16 }, { start: 5, finish: 9 }, { start: 6, finish: 10 }, { start: 2, finish: 14 },
  ],
  format: (activities) => ({ activities: activities.map(({ start, finish }) => `${start}-${finish}`).join(', ') }),
  parse: ({ activities }) => {
    const time = { low: 0, high: DAY }
    const pairs = parsePairs(activities, [{ name: 'start', ...time }, { name: 'finish', ...time }], { max: 11, example: '9-11', thing: 'activity' })
    if (!pairs.ok) return pairs
    const bad = pairs.value.find(([start, finish]) => finish <= start)
    if (bad) return { ok: false, error: `${bad[0]}-${bad[1]} ends before it can begin. The finish has to come after the start.` }
    return { ok: true, value: pairs.value.map(([start, finish]) => ({ start, finish })) }
  },
  random: () =>
    Array.from({ length: randomInt(7, 10) }, () => {
      const start = randomInt(0, 17)
      return { start, finish: start + randomInt(2, 6) }
    }),
}
