import { bucketSort, buildHeap, countingSort, heapSort, radixSort, type Cost } from './costs'

/** What an algorithm's solver button opens: recurrences, loop counts, or both. */
export type LinkItem = { label?: string } & ({ recurrence: string } | { cost: Cost })
export type SolverLink = { note: string; items: LinkItem[] }

/** By algorithm id, as in the catalog. Loop counts are added together with their algorithm. */
export const links: Record<string, SolverLink> = {
  'merge-sort': {
    note: 'Two calls on half the list, plus n steps to merge. Solve it to see where n log n comes from.',
    items: [{ recurrence: '2T(n/2) + n' }],
  },
  'quick-sort': {
    note: 'Splitting around the pivot takes n steps. What follows depends on where the pivot lands: at one end, or in the middle.',
    items: [{ label: 'Worst case', recurrence: 'T(n-1) + n' }, { label: 'Best case', recurrence: '2T(n/2) + n' }],
  },
  'heap-sort': {
    note: 'Sinking one item is a recurrence: a few comparisons, then one call on a subtree with at most two thirds of the heap. Building the heap and sorting are loops around it.',
    items: [{ label: 'Max-heapify', recurrence: 'T(2n/3) + 1' }, { label: 'Build heap', cost: buildHeap }, { label: 'Heap sort', cost: heapSort }],
  },
  'counting-sort': {
    note: 'No calls to itself, so no recurrence. Count how often each loop runs instead.',
    items: [{ cost: countingSort }],
  },
  'radix-sort': {
    note: 'One counting sort for each digit. Count how often each line runs over all the passes.',
    items: [{ cost: radixSort }],
  },
  'bucket-sort': {
    note: 'Scattering and gathering are plain loops. What the sorting in between costs depends on how evenly the items spread.',
    items: [{ cost: bucketSort }],
  },
  'convex-hull': {
    note: 'Finding the farthest point takes n steps. The cost then depends on how evenly that point splits the rest.',
    items: [{ label: 'Worst case', recurrence: 'T(n-1) + n' }, { label: 'Balanced', recurrence: '2T(n/2) + n' }],
  },
  'binary-search': {
    note: 'One comparison, then one call on half the list.',
    items: [{ recurrence: 'T(n/2) + 1' }],
  },
  strassen: {
    note: 'Seven products of half-size matrices, plus additions that touch all n² entries.',
    items: [{ recurrence: '7T(n/2) + n^2' }],
  },
  'n-queens': {
    note: 'An upper bound: up to n columns to try, each leaving one row less, plus checking every column for attacks.',
    items: [{ recurrence: 'nT(n-1) + n^2' }],
  },
  sudoku: {
    note: 'An upper bound, where n is the number of empty cells: up to nine digits to try, each leaving one cell less.',
    items: [{ recurrence: '9T(n-1) + 1' }],
  },
  'subset-sum': {
    note: 'Every number is either taken or skipped, so each one doubles the work.',
    items: [{ recurrence: '2T(n-1) + 1' }],
  },
  'graph-coloring': {
    note: 'With 3 colors: three choices for each vertex, and up to n neighbors to check.',
    items: [{ label: '3 colors', recurrence: '3T(n-1) + n' }],
  },
  'hamiltonian-cycle': {
    note: 'An upper bound: up to n-1 places to go next, each leaving one vertex less.',
    items: [{ recurrence: '(n-1)T(n-1) + n' }],
  },
}

export const linkFor = (id: string | null): SolverLink | undefined => (id && Object.hasOwn(links, id) ? links[id] : undefined)

/** Buttons under the input. Between them they cover every form. */
export const examples = ['2T(n/2) + n', '7T(n/2) + n^2', 'T(n-1) + n', 'T(n/3) + T(2n/3) + n', 'T(n-1) + T(n-2) + 1', '2T(sqrt(n)) + log n', 'nT(n-1) + n']

/** What Random picks from. */
export const surprises = [
  ...examples, 'T(n/2) + 1', '9T(n/3) + n', '8T(n/2) + n^2', '3T(n/4) + n log n', '2T(n/2) + n log n', '2T(n/2) + n/log n', '2T(n/4) + sqrt(n)',
  'T(2n/3) + 1', '4T(n/2) + n^3', '3T(n/2) + n', '16T(n/4) + n!', '2T(n-1) + 1', 'T(n-1) + log n', 'T(n-2) + n^2', '3T(n-1) + 2^n', '2T(n-1) + 2^n',
  'T(n/5) + T(7n/10) + n', 'T(n/2) + T(n/4) + n^2', '2T(n/4) + T(n/2) + 1', 'T(n-1) + 2T(n-2) + n', '2T(n-1) + T(n-2) + 1', 'T(n-1) + T(n-3) + 1',
  'T(sqrt(n)) + 1', '4T(sqrt(n)) + log^2 n', '(n-1)T(n-1) + n',
]
