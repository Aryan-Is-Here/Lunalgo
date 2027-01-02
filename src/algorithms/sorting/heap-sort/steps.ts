import { recorder } from '../../../engine/recorder'
import type { Frame, Vars } from '../../../engine/types'
import { heapFrom } from './heap'
import type { HeapInput } from './input'

export type HeapState = {
  /** `null` is the empty slot that insert opens. */
  a: (number | null)[]
  /** How many items belong to the heap. Later ones are sorted. */
  size: number
  /** The item being sunk or raised. */
  at: number | null
  comparing: number[]
  swap: [number, number] | null
  /** The value handed back by extract_max. */
  out: number | null
}

export function heapFrames({ operation, numbers, at, key }: HeapInput): Frame<HeapState>[] {
  const counts = { comparisons: 0, swaps: 0 }
  const { frames, push } = recorder<HeapState>()
  const climbs = operation === 'insert' || operation === 'increase'
  // Everything but building starts from a heap. Max-heapify needs one below its position.
  const start = { sort: numbers.length, build: numbers.length, heapify: at + 1, extract: 0, insert: 0, increase: 0 }[operation]
  const a: (number | null)[] = heapFrom(numbers, start)
  let n = a.length
  let out: number | null = null

  const value = (i: number) => a[i] as number
  const show = (tag: string, message: string, vars: Vars = {}, state: Partial<HeapState> = {}) =>
    push({
      state: { a, size: n, at: null, comparing: [], swap: null, out, ...state },
      vars: { n, i: null, ...(climbs ? { parent: null, key } : { l: null, r: null, largest: null }), ...(operation === 'extract' ? { top: out } : {}), ...vars },
      counts,
      tag,
      message,
    })
  const swap = (x: number, y: number) => {
    const [vx, vy] = [a[x], a[y]]
    a[x] = vy
    a[y] = vx
    counts.swaps++
  }

  function heapify(i: number) {
    for (;;) {
      const [l, r] = [2 * i + 1, 2 * i + 2]
      const x = value(i)
      let largest = i
      const vars = () => ({ i, l: l < n ? l : null, r: r < n ? r : null, largest })
      if (l < n) {
        counts.comparisons++
        const wins = value(l) > x
        if (wins) largest = l
        show('left', `Compare ${x} with its left child, ${a[l]}. ${wins ? `${a[l]} is the largest so far.` : `${x} is still the largest.`}`, vars(), { at: i, comparing: [i, l] })
      }
      if (r < n) {
        counts.comparisons++
        const rival = largest
        const best = value(rival)
        if (value(r) > best) largest = r
        show('right', `Compare the right child, ${a[r]}, with ${best}. ${largest === r ? `${a[r]} is the largest.` : `${best} stays the largest.`}`, vars(), { at: i, comparing: [r, rival] })
      }
      if (largest === i) {
        show('stop', l < n ? `${x} is at least as large as its children, so it stops here.` : `${x} has no children left to compare with, so it stops here.`, vars(), { at: i })
        return
      }
      swap(i, largest)
      show('sink', `Swap ${x} with ${a[i]}, its larger child. ${x} sinks one level.`, vars(), { at: largest, swap: [i, largest] })
      i = largest
      show('follow', `Follow ${x} down to position ${i} and check again.`, { i }, { at: i })
    }
  }

  function build() {
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
      show('parent', `Position ${i}: everything below ${a[i]} is a heap already, so sink ${a[i]} into place.`, { i }, { at: i })
      heapify(i)
    }
  }

  function increaseKey(i: number) {
    const before = a[i]
    a[i] = key
    show('setKey', before === null ? `Fill the empty slot with ${key}.` : `Raise a[${i}] from ${before} to ${key}. It may now be larger than its parent.`, { i }, { at: i })
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2)
      counts.comparisons++
      const rises = value(parent) < key
      show('above', rises ? `The parent, ${a[parent]}, is smaller than ${key}.` : `The parent, ${a[parent]}, is not smaller than ${key}, so ${key} stays here.`, { i, parent }, { at: i, comparing: [i, parent] })
      if (!rises) return
      swap(i, parent)
      show('rise', `Swap them. ${key} rises one level, to position ${parent}.`, { i: parent }, { at: parent, swap: [i, parent] })
      i = parent
    }
    show('above', `${key} is at the top, so there is no parent left to compare with.`, { i }, { at: i })
  }

  const all = n === 1 ? 'one number' : `${n} numbers`
  const totals = () => `${counts.comparisons} comparison${counts.comparisons === 1 ? '' : 's'} and ${counts.swaps} swap${counts.swaps === 1 ? '' : 's'}`

  if (operation === 'sort') {
    show('build', `First turn the ${all} into a max-heap, where no child is larger than its parent.`)
    build()
    while (n > 1) {
      const max = a[0]
      swap(0, n - 1)
      n--
      show('retire', `${max} is the largest left. Swap it with the last item of the heap, position ${n}, where it stays for good.`, {}, { swap: [0, n] })
      show('fixRoot', `${a[0]} landed on top. Sink it, ignoring the sorted items at the end.`, { i: 0 }, { at: 0 })
      heapify(0)
    }
    n = 0
    show('sorted', `Sorted, after ${totals()}.`)
  } else if (operation === 'build') {
    if (n === 1) show('parent', `One number has no children, so ${a[0]} is a heap already.`)
    else show('parent', `Start at the last item with a child, position ${Math.floor(n / 2) - 1}. Items after it have none, so each is a heap already.`)
    build()
    if (n > 1) show('built', `No child is larger than its parent, so this is a max-heap. It took ${totals()}.`)
  } else if (operation === 'heapify') {
    show('enter', `Max-heapify at position ${at}. The items below it are already arranged as heaps, so only ${a[at]} may be out of place.`, { i: at }, { at })
    heapify(at)
  } else if (operation === 'extract') {
    out = value(0)
    show('top', `Your numbers, arranged as a max-heap. The largest, ${out}, is always on top.`, {}, { comparing: [0] })
    const last = value(n - 1)
    a[0] = last
    a.pop()
    n--
    if (n) {
      show('refill', `Take ${out} out and move the last item, ${last}, to the top. The heap now holds ${n} item${n === 1 ? '' : 's'}.`, {}, { at: 0 })
      show('fixTop', `${last} probably doesn’t belong there, so sink it.`, { i: 0 }, { at: 0 })
      heapify(0)
    } else {
      show('refill', `Take ${out} out. The heap is empty now.`)
      show('fixTop', 'There is nothing left to sink.')
    }
    show('giveTop', `Return ${out}. ${n ? 'What remains is still a heap' : 'Nothing is left'}, after ${totals()}.`)
  } else if (operation === 'insert') {
    a.push(null)
    n++
    show('grow', `Your numbers, arranged as a max-heap. Open an empty slot at the end, position ${n - 1}.`, {}, { at: n - 1 })
    show('raise', `Now this is the same as raising that slot to ${key}.`, { i: n - 1 }, { at: n - 1 })
    increaseKey(n - 1)
    show('raise', `${key} is in the heap, after ${totals()}.`)
  } else {
    show('setKey', `Your numbers, arranged as a max-heap. Raise a[${at}], which is ${a[at]}, to ${key}.`, { i: at }, { at })
    increaseKey(at)
  }
  return frames
}
