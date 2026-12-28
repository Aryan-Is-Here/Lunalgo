import { recorder } from '../../../engine/recorder'
import { blank, times, type CountingFrame, type CountingState, type Show } from '../counting'

const places = ['ones', 'tens', 'hundreds']

export function radixSortFrames(input: number[]): CountingFrame[] {
  let a = [...input]
  const n = a.length
  const largest = Math.max(...a)
  const counts = { passes: 0, reads: 0, writes: 0 }
  const { frames, push } = recorder<CountingState>()
  const show: Show = (tag, message, vars = {}, state = {}) =>
    push({ state: { ...blank, a, ...state }, vars: { n, largest, exp: null, i: null, d: null, ...vars }, counts, tag, message })

  const length = largest === 0 ? 0 : `${largest}`.length
  show('largest', length
    ? `The largest number is ${largest}. It has ${length} digit${length === 1 ? '' : 's'}, so ${length === 1 ? 'one pass is' : `${length} passes are`} enough.`
    : 'The largest number is 0, so there are no digits to sort by.')

  for (let digit = 0; digit < length; digit++) {
    const exp = 10 ** digit
    const keyOf = (x: number) => Math.floor(x / exp) % 10
    counts.passes++
    show('digit', digit === 0
      ? 'First pass: sort by the ones digit only.'
      : `Next pass: sort by the ${places[digit]} digit. Ties keep the order the last pass gave them.`, { exp }, { digit })

    const count = Array<number>(10).fill(0)
    show('clear', 'Ten counters, one for each digit, all at zero.', { exp }, { digit, count, phase: 'count' })
    a.forEach((x, i) => {
      const d = keyOf(x)
      count[d]++
      counts.reads++
      show('count', `The ${places[digit]} digit of ${x} is ${d}. Seen ${times(count[d])} so far.`, { exp, i, d }, { digit, count, phase: 'count', reading: i, key: d })
    })
    for (let d = 1; d < 10; d++) count[d] += count[d - 1]
    show('add', 'Add up the counters from left to right. Each now says how many items have that digit or a smaller one.', { exp }, { digit, count, phase: 'add' })

    const b = Array<number | null>(n).fill(null)
    for (let i = n - 1; i >= 0; i--) {
      const d = keyOf(a[i])
      const spot = --count[d]
      b[spot] = a[i]
      counts.reads++
      counts.writes++
      show('place', `${a[i]} has digit ${d}, and count[${d}] was ${spot + 1}. Put it at b[${spot}] and lower the counter.`, { exp, i, d }, { digit, count, b, phase: 'place', reading: i, key: d, spot })
    }
    a = b as number[]
    counts.writes += n
    show('copy', digit === 0
      ? 'Copy b back. The list is now in order by its ones digit.'
      : `Copy b back. The list is now in order by its last ${digit + 1} digits.`, { exp }, { digit, count, b, phase: 'copied' })
  }
  show('done', length ? `Sorted, after ${counts.passes} pass${counts.passes === 1 ? '' : 'es'} and no comparisons between items.` : 'All zeros, so it was sorted already.', {}, { phase: 'done' })
  return frames
}
