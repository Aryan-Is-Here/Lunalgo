import { recorder } from '../../../engine/recorder'
import type { Frame } from '../../../engine/types'
import type { RangeBar } from '../../../views/CellRow'
import type { SearchInput } from './input'

export type SearchState = {
  a: number[]
  target: number
  lo: number
  hi: number
  mid: number | null
  found: boolean
  /** One bar per call or round. */
  calls: RangeBar[]
}

export function binarySearchFrames({ form, numbers: a, target }: SearchInput): Frame<SearchState>[] {
  const recursive = form === 'recursive'
  const calls: RangeBar[] = []
  const counts = { 'items checked': 0 }
  const { frames, push } = recorder<SearchState>()
  const range = (lo: number, hi: number) => (lo === hi ? `a[${lo}]` : `a[${lo}] to a[${hi}]`)

  let lo = 0
  let hi = a.length - 1
  const show = (tag: string, message: string, mid: number | null = null, found = false) =>
    push({ state: { a, target, lo, hi, mid, found, calls }, vars: { lo, mid, hi, target }, counts, tag, message })
  const enter = () => {
    for (const call of calls) call.mark = 'open'
    calls.push({ lo, hi, row: calls.length, mark: 'active', at: null })
  }

  enter()
  show('call', `Look for ${target} in ${a.length === 1 ? 'a list of one number' : `${a.length} sorted numbers`}.`)
  /** The ways taken, to walk back out of the recursion. */
  const ways: { tag: string; lo: number; hi: number }[] = []
  let result = -1

  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2)
    const value = a[mid]
    calls.at(-1)!.at = mid
    counts['items checked']++
    show('middle', lo === hi ? `One number is left, ${value} at position ${mid}.` : `The middle of ${range(lo, hi)} is position ${mid}. It holds ${value}.`, mid)
    if (value === target) {
      result = mid
      show('found', `That’s it. ${target} is at position ${mid}.`, mid, true)
      break
    }
    const right = value < target
    if (recursive) {
      show('compare', right
        ? `${value} is smaller than ${target}. The list is sorted, so everything before it is too small as well.`
        : `${value} is larger than ${target}. The list is sorted, so everything after it is too large as well.`, mid)
    }
    const tag = right ? 'goRight' : 'goLeft'
    ways.push({ tag, lo, hi })
    if (right) lo = mid + 1
    else hi = mid - 1
    if (lo <= hi) enter()
    const rest = lo > hi ? 'Nothing is left on that side.' : `${range(lo, hi)} ${lo === hi ? 'is' : 'are'} left.`
    show(tag, recursive
      ? `Search the ${right ? 'right' : 'left'} side only. ${rest}`
      : `${value} is too ${right ? 'small, so move lo past it' : 'large, so move hi before it'}. ${rest}`)
  }
  if (result < 0) show('empty', `lo has passed hi, so ${target} isn’t in the list. Return -1.`)

  if (recursive) {
    // An empty range has no bar of its own.
    if (result >= 0) calls.at(-1)!.mark = 'done'
    for (const way of ways.reverse()) {
      ;({ lo, hi } = way)
      const call = calls.findLast((c) => c.mark === 'open' || c.mark === 'active')!
      call.mark = 'done'
      show(way.tag, `The call on ${range(lo, hi)} gets ${result} back and returns it too.`, result >= 0 ? result : null, result >= 0)
    }
  }
  return frames
}
