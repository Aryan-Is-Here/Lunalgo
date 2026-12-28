import { recorder } from '../../../engine/recorder'
import { blank, times, type CountingFrame, type CountingState, type Show } from '../counting'

export function countingSortFrames(input: number[]): CountingFrame[] {
  let a = [...input]
  const n = a.length
  const k = Math.max(...a)
  const counts = { reads: 0, writes: 0 }
  const { frames, push } = recorder<CountingState>()
  const show: Show = (tag, message, vars = {}, state = {}) =>
    push({ state: { ...blank, a, ...state }, vars: { n, k, i: null, v: null, ...vars }, counts, tag, message })

  show('call', `The largest value is ${k}, so every value is one of 0 to ${k}.`)
  const count = Array<number>(k + 1).fill(0)
  show('clear', `Make one counter for each value from 0 to ${k}, all at zero.`, {}, { count, phase: 'count' })

  a.forEach((v, i) => {
    count[v]++
    counts.reads++
    show('count', `Read ${v}, so add one to count[${v}]. Seen ${times(count[v])} so far.`, { i, v }, { count, phase: 'count', reading: i, key: v })
  })
  for (let v = 1; v <= k; v++) {
    const own = count[v]
    count[v] += count[v - 1]
    show('add', `Add the counter before it: ${own} + ${count[v - 1]} = ${count[v]}. So ${count[v]} item${count[v] === 1 ? ' is' : 's are'} ${v} or smaller.`, { v }, { count, phase: 'add', key: v })
  }

  const b = Array<number | null>(n).fill(null)
  for (let i = n - 1; i >= 0; i--) {
    const v = a[i]
    const spot = --count[v]
    b[spot] = v
    counts.reads++
    counts.writes++
    show('place', `count[${v}] was ${spot + 1}, so this ${v} is item number ${spot + 1}. Put it at b[${spot}] and lower the counter.`, { i, v }, { count, b, phase: 'place', reading: i, key: v, spot })
  }
  a = b as number[]
  counts.writes += n
  show('copy', 'Every item has its place. Copy b back into a.', {}, { count, b, phase: 'copied' })
  show('done', 'Sorted, without comparing any two items.', {}, { phase: 'done' })
  return frames
}
