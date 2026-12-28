import type { Edge } from '../graph'

/** Prim and Dijkstra run the same way: take the best vertex out of a heap, then look at its edges. */
export type HeapGraphState = {
  n: number
  edges: Edge[]
  /** The best weight or distance known for each vertex. */
  best: (number | null)[]
  /** The edge that gave it. */
  via: (number | null)[]
  /** Entries as they would leave the heap. Outdated ones stay until then. */
  heap: { key: number; vertex: number }[]
  done: number[]
  /** The vertex just taken out. */
  current: number | null
  /** The edge being looked at, and the vertex at its other end. */
  looking: number | null
  neighbor: number | null
}

/** Smallest key first, then the earlier letter, as in the code. */
export const heapOrder = (a: { key: number; vertex: number }, b: { key: number; vertex: number }) => a.key - b.key || a.vertex - b.vertex
