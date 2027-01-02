import { recorder } from '../../../engine/recorder'
import { letter, plural } from '../../../engine/text'
import type { Frame, Vars } from '../../../engine/types'
import type { Job } from './input'

export type NamedJob = Job & { name: string }
export type JobState = {
  jobs: NamedJob[]
  /** The job in each slot, from slot 1. */
  slots: (string | null)[] | null
  dropped: string[]
  job: string | null
  looking: number | null
}

export function jobFrames(input: Job[]): Frame<JobState>[] {
  const counts = { 'slots checked': 0, 'jobs done': 0 }
  const { frames, push } = recorder<JobState>()
  let jobs: NamedJob[] = input.map((job, i) => ({ ...job, name: letter(i) }))
  const n = jobs.length
  let slots: JobState['slots'] = null
  const dropped: string[] = []
  let total = 0

  const show = (tag: string, message: string, vars: Vars = {}, state: Partial<JobState> = {}) =>
    push({ state: { jobs, slots, dropped, job: null, looking: null, ...state }, vars: { n, job: state.job ?? null, t: null, profit: total, ...vars }, counts, tag, message })

  show('sort', `${plural(n, 'job')}, each taking one slot of time. A job only pays if it is done by its deadline.`)
  jobs = [...jobs].sort((a, b) => b.profit - a.profit)
  if (n > 1) show('sort', `Sort by profit. ${jobs[0].name} pays the most, ${jobs[0].profit}, so it gets the first pick.`)
  // Slots after the last deadline are never tried, so leave them out of the picture.
  slots = Array<null>(Math.min(n, Math.max(...jobs.map((job) => job.deadline)))).fill(null)
  show('slots', `Every slot is still free. A job may go into any slot up to its deadline.`)

  for (const { name, profit, deadline } of jobs) {
    show('job', `${name} pays ${profit} and is due by slot ${deadline}. Look for a free slot, from the latest back.`, {}, { job: name })
    let t = Math.min(n, deadline)
    for (; t > 0; t--) {
      counts['slots checked']++
      const there = slots[t - 1]
      if (there === null) {
        show('look', `Slot ${t} is free. It is the latest one that works, which leaves earlier slots for tighter deadlines.`, { t }, { job: name, looking: t })
        break
      }
      if (t === 1) dropped.push(name)
      show('look', t === 1 ? `Slot 1 is taken by ${there}${Math.min(n, deadline) > 1 ? ' too' : ''}. ${name} can’t be done in time, so leave it out.` : `Slot ${t} is taken by ${there}. Try one slot earlier.`, { t }, { job: name, looking: t })
    }
    if (t === 0) continue
    slots[t - 1] = name
    total += profit
    counts['jobs done']++
    show('place', `Put ${name} into slot ${t}. The profit so far is ${total}.`, { t }, { job: name, looking: t })
  }
  show('done', `${plural(counts['jobs done'], 'job')} done in time, for a profit of ${total}. No other plan earns more.`)
  return frames
}
