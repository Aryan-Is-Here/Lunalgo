import { recorder } from '../../../engine/recorder'
import { letter, listed, plural } from '../../../engine/text'
import type { Frame, Vars } from '../../../engine/types'
import type { Activity } from './input'

export type ActivityState = {
  /** In the order they are drawn, from top to bottom. */
  rows: (Activity & { name: string })[]
  chosen: string[]
  rejected: string[]
  looking: string | null
  /** When the room is free again. */
  last: number | null
}

export function activityFrames(input: Activity[]): Frame<ActivityState>[] {
  const counts = { 'activities checked': 0, chosen: 0 }
  const { frames, push } = recorder<ActivityState>()
  let rows = input.map((activity, i) => ({ ...activity, name: letter(i) }))
  const chosen: string[] = []
  const rejected: string[] = []
  let last: number | null = null

  const show = (tag: string, message: string, looking: string | null = null, vars: Vars = {}) =>
    push({ state: { rows, chosen, rejected, looking, last }, vars: { x: looking, start: null, finish: null, last, ...vars }, counts, tag, message })

  show('sort', rows.length === 1 ? 'One activity, so there is nothing to sort.' : `${rows.length} activities want the same room. Each bar runs from its start to its finish.`)
  rows = [...rows].sort((a, b) => a.finish - b.finish)
  if (rows.length > 1) show('sort', `Sort them by finish time. ${rows[0].name} ends first, so it leaves the most time for the rest.`)

  last = 0
  for (const { name, start, finish } of rows) {
    counts['activities checked']++
    const free = last
    const fits = start >= free
    if (!fits) rejected.push(name)
    show('check', fits
      ? chosen.length ? `${name} starts at ${start}. The room is free from ${free}, so it fits.` : `${name} is the first one, and the room is still empty.`
      : `${name} starts at ${start}, but the room is taken until ${free}. Leave it out.`, name, { start, finish })
    if (!fits) continue
    chosen.push(name)
    counts.chosen++
    last = finish
    show('take', `Take ${name}. The room is busy until ${finish}.`, name, { start, finish })
  }
  show('done', `${plural(chosen.length, 'activity', 'activities')} fit${chosen.length === 1 ? 's' : ''} into the room: ${listed(chosen)}. No other choice fits more.`)
  return frames
}
