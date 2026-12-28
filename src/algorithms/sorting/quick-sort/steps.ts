import { recorder } from '../../../engine/recorder'
import type { Frame, Vars } from '../../../engine/types'
import type { RangeBar } from '../../../views/CellRow'
import type { QuickSortInput } from './input'

type Range = { from: number; to: number; label: string }

export type QuickSortState = {
  a: number[]
  /** The part being partitioned, or the whole of the active call. */
  lo: number
  hi: number
  settled: boolean[]
  /** Where the pivot is now. */
  pivot: number | null
  i: number | null
  j: number | null
  comparing: boolean
  swap: [number, number] | null
  /** The two sides of the pivot found so far. */
  sides: Range[]
  calls: RangeBar[]
}

export function quickSortFrames({ numbers, pivot: choice }: QuickSortInput): Frame<QuickSortState>[] {
  const a = [...numbers]
  const settled = a.map(() => false)
  const calls: RangeBar[] = []
  const counts = { comparisons: 0, swaps: 0 }
  const { frames, push } = recorder<QuickSortState>()
  const first = choice === 'first'

  const show = (tag: string, lo: number, hi: number, message: string, vars: Vars = {}, state: Partial<QuickSortState> = {}) =>
    push({
      state: { a, lo, hi, settled, pivot: null, i: null, j: null, comparing: false, swap: null, sides: [], calls, ...state },
      vars: { lo, hi, pivot: null, i: null, j: null, p: null, ...vars },
      counts,
      tag,
      message,
    })

  const range = (lo: number, hi: number) => (lo === hi ? `a[${lo}]` : `a[${lo}] to a[${hi}]`)
  const swap = (x: number, y: number) => {
    [a[x], a[y]] = [a[y], a[x]]
    counts.swaps++
  }

  function partition(lo: number, hi: number): number {
    const home = first ? lo : hi
    const pivot = a[home]
    const start = first ? lo + 1 : lo
    const end = first ? hi : hi - 1
    let i = start - 1

    const step = (tag: string, message: string, j: number | null, seen: number, state: Partial<QuickSortState> = {}) => {
      const sides: Range[] = []
      if (i >= start) sides.push({ from: start, to: i, label: first ? `< ${pivot}` : `≤ ${pivot}` })
      if (seen > i) sides.push({ from: i + 1, to: seen, label: first ? `≥ ${pivot}` : `> ${pivot}` })
      show(tag, lo, hi, message, { pivot, i, j }, { pivot: home, i, j, sides, ...state })
    }

    step('pick', `Take the ${choice} item, ${pivot}, as the pivot. i marks the end of the smaller side, which is still empty.`, null, i)
    for (let j = start; j <= end; j++) {
      counts.comparisons++
      const smaller = first ? a[j] < pivot : a[j] <= pivot
      const verdict = a[j] === pivot ? 'equals the pivot' : `is ${a[j] < pivot ? 'smaller' : 'larger'} than ${pivot}`
      step('compare', smaller
        ? `${a[j]} ${verdict}, so it belongs on the left side.`
        : `${a[j]} ${verdict}, so it stays where it is, on the right side.`, j, smaller ? j - 1 : j, { comparing: true })
      if (!smaller) continue
      i++
      const [mine, other] = [a[j], a[i]]
      swap(i, j)
      step('swap', i === j
        ? `The left side grows by one. ${mine} is already next to it, so swapping changes nothing.`
        : `The left side grows by one: swap ${mine} with ${other}, the first item of the right side.`, j, j, { swap: [i, j] })
    }

    const p = first ? i : i + 1
    const other = a[p]
    swap(p, home)
    settled[p] = true
    calls.at(-1)!.at = p
    show('place', lo, hi, p === home
      ? `${pivot} already sits between the two sides. a[${p}] is its final place.`
      : `Swap the pivot with ${other}. Now ${pivot} sits between the two sides, and a[${p}] is its final place.`,
      { pivot, i, p }, { swap: [p, home] })
    return p
  }

  function sort(lo: number, hi: number, row: number, tag: string, message: string) {
    if (lo > hi) return show(tag, lo, hi, message)
    const call: RangeBar = { lo, hi, row, mark: 'active', at: null }
    for (const other of calls) if (other.mark === 'active') other.mark = 'open'
    calls.push(call)
    show(tag, lo, hi, message)

    if (lo === hi) {
      settled[lo] = true
      call.at = lo
      call.mark = 'done'
      show('base', lo, hi, `${a[lo]} is on its own, so it’s already in its final place. Return.`)
      return
    }
    const p = partition(lo, hi)
    sort(lo, p - 1, row + 1, 'goLeft', lo > p - 1 ? `Nothing is left of ${a[p]}, so that call returns at once.` : `Sort the left side: ${range(lo, p - 1)}.`)
    call.mark = 'active'
    sort(p + 1, hi, row + 1, 'goRight', p + 1 > hi ? `Nothing is right of ${a[p]}, so that call returns at once.` : `Now the right side: ${range(p + 1, hi)}.`)
    call.mark = 'done'
  }

  const last = a.length - 1
  sort(0, last, 0, 'call', `Sort ${a.length === 1 ? 'one number' : `all ${a.length} numbers`}, ${range(0, last)}.`)
  const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`
  show('done', 0, last, `Sorted, after ${plural(counts.comparisons, 'comparison')} and ${plural(counts.swaps, 'swap')}.`)
  return frames
}
