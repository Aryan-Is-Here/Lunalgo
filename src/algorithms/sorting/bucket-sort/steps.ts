import { recorder } from '../../../engine/recorder'
import type { Frame, Vars } from '../../../engine/types'

/** A slot in the list, or in a bucket. */
export type Slot = { bucket: number | null; at: number }

export type BucketSortState = {
  a: number[]
  phase: 'scatter' | 'gather' | 'done'
  /** While scattering, how many items have left. While gathering, how many are back. */
  moved: number
  /** While a bucket is being sorted, the key is shown in the gap it leaves. */
  buckets: number[][] | null
  active: number | null
  key: number | null
  comparing: number | null
  /** Values that changed place in this step. */
  slides: { from: Slot; to: Slot }[]
}

/** The values that land in bucket `b` of `n`. */
export const bucketRange = (b: number, n: number) => [Math.ceil((100 * b) / n), Math.ceil((100 * (b + 1)) / n) - 1] as const

export function bucketSortFrames(input: number[]): Frame<BucketSortState>[] {
  const a = [...input]
  const n = a.length
  const counts = { comparisons: 0, shifts: 0 }
  const { frames, push } = recorder<BucketSortState>()
  let phase: BucketSortState['phase'] = 'scatter'
  let moved = 0
  let buckets: number[][] | null = null

  const show = (tag: string, message: string, vars: Vars = {}, state: Partial<BucketSortState> = {}) =>
    push({
      state: { a, phase, moved, buckets, active: null, key: null, comparing: null, slides: [], ...state },
      vars: { n, x: null, bucket: null, key: null, j: null, k: phase === 'scatter' ? null : moved, ...vars },
      counts,
      tag,
      message,
    })
  const name = (b: number) => { const [low, high] = bucketRange(b, n); return low === high ? `${low}` : `${low} to ${high}` }

  buckets = a.map(() => [])
  show('make', n === 1 ? 'One item, so one bucket for everything.' : `${n} items, so make ${n} buckets. Together they cover 0 to 99 in equal shares.`)
  a.forEach((x, i) => {
    const b = Math.floor((x * n) / 100)
    buckets![b].push(x)
    moved = i + 1
    show('scatter', `${x} × ${n} ÷ 100, rounded down, is ${b}. Drop ${x} into bucket ${b}, for ${name(b)}.`, { x, bucket: b },
      { active: b, slides: [{ from: { bucket: null, at: i }, to: { bucket: b, at: buckets![b].length - 1 } }] })
  })

  phase = 'gather'
  moved = 0
  buckets.forEach((items, bucket) => {
    if (!items.length) return
    show('sort', items.length === 1 ? `Bucket ${bucket} holds only ${items[0]}, so there is nothing to sort.` : `Bucket ${bucket} holds ${items.length} items. Sort them with insertion sort.`, { bucket }, { active: bucket })

    for (let i = 1; i < items.length; i++) {
      const key = items[i]
      let j = i
      show('key', `Pick up ${key} and look at the items before it.`, { bucket, key, j }, { active: bucket, key: j })
      while (j > 0) {
        counts.comparisons++
        const before = items[j - 1]
        const larger = before > key
        show('compare', larger ? `${before} is larger than ${key}, so it has to make room.` : `${before} is not larger than ${key}, so this is the place.`, { bucket, key, j }, { active: bucket, key: j, comparing: j - 1 })
        if (!larger) break
        items[j] = before
        items[j - 1] = key
        counts.shifts++
        j--
        show('shift', `Shift ${before} one place on.`, { bucket, key, j }, {
          active: bucket, key: j,
          slides: [{ from: { bucket, at: j + 1 }, to: { bucket, at: j } }, { from: { bucket, at: j }, to: { bucket, at: j + 1 } }],
        })
      }
      show('drop', `Put ${key} down at position ${j} of the bucket.`, { bucket, key, j }, { active: bucket, key: j })
    }
    items.forEach((x, at) => {
      a[moved] = x
      moved++
      show('gather', `Write ${x} back to a[${moved - 1}].${at === items.length - 1 ? ` Bucket ${bucket} is done.` : ''}`, { x, bucket },
        { active: bucket, slides: [{ from: { bucket, at }, to: { bucket: null, at: moved - 1 } }] })
    })
  })
  phase = 'done'
  const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`
  show('done', `Sorted, after ${plural(counts.comparisons, 'comparison')} and ${plural(counts.shifts, 'shift')}.`)
  return frames
}
