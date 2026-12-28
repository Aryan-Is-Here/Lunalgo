import type { Frame, Vars } from '../../engine/types'

/** Counting sort by a key, shared by counting sort and radix sort. */
export type CountingState = {
  a: number[]
  count: number[] | null
  b: (number | null)[] | null
  phase: 'start' | 'count' | 'add' | 'place' | 'copied' | 'done'
  /** The item of `a` being read. */
  reading: number | null
  /** The counter being used, and where the item lands in `b`. */
  key: number | null
  spot: number | null
  /** Radix sort: 0 for ones, 1 for tens, and so on. */
  digit: number | null
}

export const blank: Omit<CountingState, 'a'> = { count: null, b: null, phase: 'start', reading: null, key: null, spot: null, digit: null }

export const times = (n: number) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`)

export type Show = (tag: string, message: string, vars?: Vars, state?: Partial<CountingState>) => void
export type CountingFrame = Frame<CountingState>
