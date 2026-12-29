import { bucketSort, buildHeap, countingSort, heapSort, radixSort, type Cost } from './costs'
import { floydWarshall, heldKarp, knapsack, lcs, matrixChain } from './dynamic-costs'
import { activitySelection, bellmanFord, dijkstra, fractionalKnapsack, huffman, jobSequencing, kruskal, prim } from './greedy-costs'
import { binomialMerge, bTree, fibonacciDecrease, fibonacciExtract, redBlackTree } from './tree-costs'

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
  'activity-selection': {
    note: 'One sort, then one pass over the list. Count both to see which one decides.',
    items: [{ cost: activitySelection }],
  },
  'fractional-knapsack': {
    note: 'One sort, then the bag is packed in a single pass.',
    items: [{ cost: fractionalKnapsack }],
  },
  'huffman-coding': {
    note: 'A loop around a heap. Count how often the heap is used, then multiply by what one use costs.',
    items: [{ cost: huffman }],
  },
  'job-sequencing': {
    note: 'For every job, a walk over the slots. Count how long those walks can get.',
    items: [{ cost: jobSequencing }],
  },
  kruskal: {
    note: 'One sort, then two short climbs for every edge.',
    items: [{ cost: kruskal }],
  },
  prim: {
    note: 'Everything depends on how often an edge is looked at and how much each use of the heap costs.',
    items: [{ cost: prim }],
  },
  dijkstra: {
    note: 'Everything depends on how often an edge is looked at and how much each use of the heap costs.',
    items: [{ cost: dijkstra }],
  },
  'bellman-ford': {
    note: 'One loop inside another: rounds on the outside, edges on the inside.',
    items: [{ cost: bellmanFord }],
  },
  knapsack: {
    note: 'One loop inside another: items on the outside, room in the bag on the inside.',
    items: [{ cost: knapsack }],
  },
  'longest-common-subsequence': {
    note: 'One cell for each pair of letters. Count the cells and what each of them takes.',
    items: [{ cost: lcs }],
  },
  'matrix-chain': {
    note: 'Three loops inside each other, but the inner two get longer and shorter as they go. Add up what they really do.',
    items: [{ cost: matrixChain }],
  },
  'floyd-warshall': {
    note: 'Three loops inside each other, each over all vertices.',
    items: [{ cost: floydWarshall }],
  },
  'travelling-salesman': {
    note: 'Count the sets of cities, the places each can end in, and the places it can have come from.',
    items: [{ cost: heldKarp }],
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
  'red-black-tree': {
    note: 'Every operation follows one path, so the cost is the height of the tree. Work out how tall it can get.',
    items: [{ cost: redBlackTree }],
  },
  'b-tree': {
    note: 'Every operation follows one path, so the cost is the height of the tree times the work in one node.',
    items: [{ cost: bTree }],
  },
  'fibonacci-heap': {
    note: 'A single call can be slow, but only after many fast ones. Amortized analysis spreads the cost over all of them.',
    items: [{ label: 'Extract min', cost: fibonacciExtract }, { label: 'Decrease key', cost: fibonacciDecrease }],
  },
  'binomial-heap': {
    note: 'Everything comes down to merging, which goes through the orders like adding binary numbers.',
    items: [{ cost: binomialMerge }],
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
