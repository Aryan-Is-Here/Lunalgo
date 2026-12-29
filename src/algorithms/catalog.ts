import type { AnyAlgorithm } from '../engine/types'

// Read by the site and by scripts/pages.mjs, so keep this file free of
// imports that Node can't resolve: only types and lazy `import()`.

export type Entry = {
  id: string
  name: string
  job: string
  /** Written with `^` for powers. */
  time: string
  /** Missing until the visualizer is built. */
  load?: () => Promise<{ algorithm: AnyAlgorithm }>
}
export type Section = { id: string; name: string; aside: string; idea: string; entries: Entry[] }

export const sections: Section[] = [
  {
    id: 'sorting', name: 'Sorting', aside: '(put it in order)',
    idea: 'Arrange items from smallest to largest. Some of these compare pairs of items, others count digits or buckets and skip comparing.',
    entries: [
      { id: 'merge-sort', name: 'Merge sort', job: 'Sort each half, then zip the halves together.', time: 'O(n log n)', load: () => import('./sorting/merge-sort') },
      { id: 'quick-sort', name: 'Quick sort', job: 'Smaller to the left of a pivot, larger to the right, repeat.', time: 'O(n^2)', load: () => import('./sorting/quick-sort') },
      { id: 'heap-sort', name: 'Heap sort', job: 'Keep the largest on top of a heap and take it off, over and over.', time: 'O(n log n)', load: () => import('./sorting/heap-sort') },
      { id: 'counting-sort', name: 'Counting sort', job: 'Count how often each value appears, then write them back in order.', time: 'O(n + k)', load: () => import('./sorting/counting-sort') },
      { id: 'radix-sort', name: 'Radix sort', job: 'Sort by the last digit, then the next, until none are left.', time: 'O(d(n + k))', load: () => import('./sorting/radix-sort') },
      { id: 'bucket-sort', name: 'Bucket sort', job: 'Scatter items into ranges, sort each range, gather them up.', time: 'O(n^2)', load: () => import('./sorting/bucket-sort') },
    ],
  },
  {
    id: 'divide-and-conquer', name: 'Divide and conquer', aside: '(split, solve, combine)',
    idea: 'Split the problem into smaller copies of itself, solve those, then combine the answers.',
    entries: [
      { id: 'convex-hull', name: 'Convex hull', job: 'Stretch a rubber band around a set of points, with QuickHull.', time: 'O(n^2)', load: () => import('./divide-and-conquer/convex-hull') },
      { id: 'binary-search', name: 'Binary search', job: 'Halve a sorted list until one item is left.', time: 'O(log n)', load: () => import('./divide-and-conquer/binary-search') },
      { id: 'strassen', name: 'Strassen', job: 'Multiply matrices with 7 products instead of 8.', time: 'O(n^2.81)', load: () => import('./divide-and-conquer/strassen') },
    ],
  },
  {
    id: 'greedy', name: 'Greedy', aside: '(best option now)',
    idea: 'Take the best-looking option at each step and never go back. For the right problems, that is provably optimal.',
    entries: [
      { id: 'activity-selection', name: 'Activity selection', job: 'Fit the most meetings into one room.', time: 'O(n log n)', load: () => import('./greedy/activity-selection') },
      { id: 'fractional-knapsack', name: 'Fractional knapsack', job: 'Fill a bag with the best value per kilo, cutting items if needed.', time: 'O(n log n)', load: () => import('./greedy/fractional-knapsack') },
      { id: 'huffman-coding', name: 'Huffman coding', job: 'Short codes for common symbols, long for rare.', time: 'O(n log n)', load: () => import('./greedy/huffman-coding') },
      { id: 'job-sequencing', name: 'Job sequencing', job: 'Earn the most from jobs that each have a deadline.', time: 'O(n^2)', load: () => import('./greedy/job-sequencing') },
      { id: 'kruskal', name: 'Kruskal', job: 'Connect everything using the cheapest edges that make no loop.', time: 'O(E log E)', load: () => import('./greedy/kruskal') },
      { id: 'prim', name: 'Prim', job: 'Grow one tree outward along its cheapest edge.', time: 'O(E log V)', load: () => import('./greedy/prim') },
      { id: 'dijkstra', name: 'Dijkstra', job: 'Shortest paths from one start, no negative weights.', time: 'O((V + E) log V)', load: () => import('./greedy/dijkstra') },
      { id: 'bellman-ford', name: 'Bellman-Ford', job: 'Shortest paths from one start, negative weights allowed.', time: 'O(VE)', load: () => import('./greedy/bellman-ford') },
    ],
  },
  {
    id: 'dynamic-programming', name: 'Dynamic programming', aside: '(solve once, look up)',
    idea: 'When the same subproblem keeps coming back, solve it once, store the answer in a table and look it up next time.',
    entries: [
      { id: 'knapsack', name: '0/1 knapsack', job: 'Pack the most value under a weight limit W, whole items only.', time: 'O(nW)', load: () => import('./dynamic-programming/knapsack') },
      { id: 'longest-common-subsequence', name: 'Longest common subsequence', job: 'Find what two sequences share, in order.', time: 'O(mn)', load: () => import('./dynamic-programming/longest-common-subsequence') },
      { id: 'matrix-chain', name: 'Matrix chain', job: 'Find the cheapest order to multiply a row of matrices.', time: 'O(n^3)', load: () => import('./dynamic-programming/matrix-chain') },
      { id: 'floyd-warshall', name: 'Floyd-Warshall', job: 'Shortest paths between every pair of points.', time: 'O(V^3)', load: () => import('./dynamic-programming/floyd-warshall') },
      { id: 'travelling-salesman', name: 'Travelling salesman', job: 'The shortest round trip through every city, with Held-Karp.', time: 'O(n^2 2^n)', load: () => import('./dynamic-programming/travelling-salesman') },
    ],
  },
  {
    id: 'backtracking', name: 'Backtracking', aside: '(try, undo, retry)',
    idea: 'Build a solution one choice at a time. The moment a choice can’t work, undo it and try the next.',
    entries: [
      { id: 'n-queens', name: 'N-Queens', job: 'Place n queens so that none attack each other.', time: 'O(n!)', load: () => import('./backtracking/n-queens') },
      { id: 'sudoku', name: 'Sudoku', job: 'Fill m empty cells without breaking a row, column or box.', time: 'O(9^m)', load: () => import('./backtracking/sudoku') },
      { id: 'subset-sum', name: 'Subset sum', job: 'Pick the numbers that add up to a target.', time: 'O(2^n)', load: () => import('./backtracking/subset-sum') },
      { id: 'graph-coloring', name: 'Graph coloring', job: 'm colors, and no two neighbors alike.', time: 'O(m^V)', load: () => import('./backtracking/graph-coloring') },
      { id: 'hamiltonian-cycle', name: 'Hamiltonian cycle', job: 'Visit every point once and end where you began.', time: 'O(n!)', load: () => import('./backtracking/hamiltonian-cycle') },
    ],
  },
  {
    id: 'trees', name: 'Trees', aside: '(and heaps)',
    idea: 'Structures that keep data ordered while it changes, so finding, adding and removing stay fast.',
    entries: [
      { id: 'red-black-tree', name: 'Red-black tree', job: 'A search tree that recolors and rotates to stay balanced.', time: 'O(log n)', load: () => import('./trees/red-black-tree') },
      { id: 'b-tree', name: 'B-tree', job: 'Wide nodes with many keys, made for disks and databases.', time: 'O(t log n)', load: () => import('./trees/b-tree') },
      { id: 'fibonacci-heap', name: 'Fibonacci heap', job: 'A lazy heap that tidies up only when it has to.', time: 'O(log n)', load: () => import('./trees/fibonacci-heap') },
      { id: 'binomial-heap', name: 'Binomial heap', job: 'A set of trees that merges like adding binary numbers.', time: 'O(log n)', load: () => import('./trees/binomial-heap') },
    ],
  },
]

export const total = sections.reduce((sum, section) => sum + section.entries.length, 0)
export const findSection = (id?: string) => sections.find((section) => section.id === id)
