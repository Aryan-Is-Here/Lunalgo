import { recorder } from '../../../engine/recorder'
import type { Frame, Vars } from '../../../engine/types'

export type Call = {
  id: string
  parent: string | null
  lo: number
  hi: number
  /** The call's slice of the array: live while it runs, then its sorted result. */
  values: number[]
  /** `spent` calls have been merged into their parent. */
  status: 'open' | 'done' | 'spent'
}

export type Merge = {
  parent: string
  left: string
  right: string
  /** How many items have been taken from each half so far. */
  i: number
  j: number
  comparing: boolean
  /** The item written by this step. */
  moved: { from: 'left' | 'right'; index: number } | null
}

export type MergeSortState = { calls: Call[]; active: string; merge: Merge | null }

export function mergeSortFrames(input: number[]): Frame<MergeSortState>[] {
  const a = [...input]
  const calls: Call[] = []
  const counts = { comparisons: 0, writes: 0 }
  const { frames, push } = recorder<MergeSortState>()

  const show = (tag: string, active: Call, vars: Vars, message: string, merge: Merge | null = null) => {
    for (const call of calls) if (call.status === 'open') call.values = a.slice(call.lo, call.hi + 1)
    push({
      state: { calls, active: active.id, merge },
      vars: { lo: active.lo, mid: null, hi: active.hi, i: null, j: null, k: null, ...vars },
      counts,
      tag,
      message,
    })
  }

  const range = (lo: number, hi: number) => (lo === hi ? `a[${lo}]` : `a[${lo}] to a[${hi}]`)

  function sort(lo: number, hi: number, parent: Call | null, tag: string, message: string): Call {
    const call: Call = { id: `${lo}-${hi}`, parent: parent?.id ?? null, lo, hi, values: [], status: 'open' }
    calls.push(call)
    show(tag, call, {}, message)

    if (lo >= hi) {
      call.status = 'done'
      show('base', call, {}, `${a[lo]} is on its own, so it’s already sorted. Return.`)
      return call
    }

    const mid = lo + Math.floor((hi - lo) / 2)
    show('split', call, { mid }, `Split ${range(lo, hi)} after position ${mid}.`)
    const left = sort(lo, mid, call, 'goLeft', `Sort the left half first: ${range(lo, mid)}.`)
    const right = sort(mid + 1, hi, call, 'goRight', `Now the right half: ${range(mid + 1, hi)}.`)
    merge(call, left, right, mid)
    return call
  }

  function merge(call: Call, left: Call, right: Call, mid: number) {
    const L = left.values
    const R = right.values
    let i = 0
    let j = 0
    let k = call.lo

    const step = (tag: string, message: string, extra: Partial<Merge> = {}) =>
      show(tag, call, { mid, i, j, k }, message, {
        parent: call.id, left: left.id, right: right.id, i, j, comparing: false, moved: null, ...extra,
      })
    const take = (from: 'left' | 'right', tag: string, reason: string) => {
      const index = from === 'left' ? i++ : j++
      a[k++] = (from === 'left' ? L : R)[index]
      counts.writes++
      step(tag, `${reason} Write ${a[k - 1]} to a[${k - 1}].`, { moved: { from, index } })
    }

    step('copy', `Both halves are sorted. Copy them out as left (${L.join(', ')}) and right (${R.join(', ')}).`)
    while (i < L.length && j < R.length) {
      counts.comparisons++
      const [x, y] = [L[i], R[j]]
      step('compare', `Compare the front items, ${x} and ${y}.`, { comparing: true })
      if (x < y) take('left', 'takeLeft', `${x} is smaller.`)
      else if (x === y) take('left', 'takeLeft', 'It’s a tie. The left one goes first, so equal items keep their order.')
      else take('right', 'takeRight', `${y} is smaller.`)
    }
    while (i < L.length) take('left', 'restLeft', 'Right is used up, so the rest of left follows.')
    while (j < R.length) take('right', 'restRight', 'Left is used up, so the rest of right follows.')

    call.values = a.slice(call.lo, call.hi + 1)
    call.status = 'done'
    left.status = right.status = 'spent'
  }

  const root = sort(0, a.length - 1, null, 'call', `Sort ${a.length === 1 ? 'one number' : `all ${a.length} numbers`}, ${range(0, a.length - 1)}.`)
  const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`
  show('done', root, {}, `Sorted, after ${plural(counts.comparisons, 'comparison')} and ${plural(counts.writes, 'write')}.`)
  return frames
}
