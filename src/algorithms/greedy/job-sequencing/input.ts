import { parsePairs, randomInt } from '../../../engine/input'
import type { InputSpec } from '../../../engine/types'

export type Job = { profit: number; deadline: number }

export const input: InputSpec<Job[]> = {
  fields: [{ id: 'jobs', label: 'Your jobs', hint: '1 to 8, each as profit/deadline, deadlines up to 8' }],
  initial: [{ profit: 100, deadline: 2 }, { profit: 19, deadline: 1 }, { profit: 27, deadline: 2 }, { profit: 25, deadline: 1 }, { profit: 60, deadline: 4 }, { profit: 15, deadline: 3 }],
  format: (jobs) => ({ jobs: jobs.map(({ profit, deadline }) => `${profit}/${deadline}`).join(', ') }),
  parse: ({ jobs }) => {
    const pairs = parsePairs(jobs, [{ name: 'profit', low: 1, high: 999 }, { name: 'deadline', low: 1, high: 8 }], { max: 8, example: '100/2', thing: 'job' })
    return pairs.ok ? { ok: true, value: pairs.value.map(([profit, deadline]) => ({ profit, deadline })) } : pairs
  },
  random: () => {
    const latest = randomInt(3, 5)
    return Array.from({ length: randomInt(5, 8) }, () => ({ profit: randomInt(10, 99), deadline: randomInt(1, latest) }))
  },
}
