import type { Step } from './types'

/** A loop count for an algorithm without a recurrence. `runs` and `total` are math. */
export type Cost = {
  /** What the letters mean. */
  given: string
  lines: { does: string; code: string; runs: string; why: string }[]
  /** From the plain sum to the bound, one line each. */
  sum: Step[]
}

export const countingSort: Cost = {
  given: 'There are $n$ values, each between 0 and $k$. Every line costs a constant each time it runs, so it is enough to count how often each one runs.',
  lines: [
    { does: 'Clear the counts', code: 'for v = 0 to k: count[v] = 0', runs: 'k + 1', why: 'There is one counter for every possible value, from 0 to $k$.' },
    { does: 'Count the values', code: 'for each x in A: count[x] += 1', runs: 'n', why: 'Each value in the list is looked at once.' },
    { does: 'Add up the counts', code: 'for v = 1 to k: count[v] += count[v-1]', runs: 'k', why: 'Afterwards, each counter says how many values are that small or smaller.' },
    { does: 'Place the values', code: 'for i = n-1 down to 0: place A[i] in B', runs: 'n', why: 'The counter gives each value its position directly. Nothing is compared.' },
    { does: 'Copy back', code: 'for i = 0 to n-1: A[i] = B[i]', runs: 'n', why: 'The sorted list moves back to where it came from.' },
  ],
  sum: [
    { text: 'The loops run one after another, not inside each other, so add them.', tex: ['(k+1) + n + k + n + n = 3n + 2k + 1'] },
    { text: 'Drop the constant factors and the constant term.', tex: ['3n + 2k + 1 = \\Theta(n + k)'] },
    { text: 'So the running time is:', tex: ['T(n, k) = \\Theta(n + k)'], mark: 'answer' },
    { text: 'If the range is no larger than the list, so $k = O(n)$, this is $\\Theta(n)$. If $k$ is huge, such as $n^2$, clearing the counters costs more than sorting by comparisons.' },
  ],
}

export const radixSort: Cost = {
  given: 'There are $n$ numbers with at most $d$ digits, and a digit has $k$ possible values. For decimal numbers, $k = 10$. The digit loop runs $d$ times, and everything inside it is one counting sort.',
  lines: [
    { does: 'Find the largest', code: 'largest = max(A)', runs: 'n', why: 'One look at every number tells how many digits there are.' },
    { does: 'Clear the counts', code: 'count[0..k-1] = 0', runs: 'd \\cdot k', why: 'There are $k$ counters, and each of the $d$ passes starts over.' },
    { does: 'Count the digits', code: 'for each x in A: count[digit(x)] += 1', runs: 'd \\cdot n', why: 'Every pass reads one digit of every number.' },
    { does: 'Add up the counts', code: 'for v = 1 to k-1: count[v] += count[v-1]', runs: 'd(k-1)', why: 'Once per pass, along the counters.' },
    { does: 'Place the numbers', code: 'for i = n-1 down to 0: place A[i] in B', runs: 'd \\cdot n', why: 'The counters give each number its position directly.' },
    { does: 'Copy back', code: 'for i = 0 to n-1: A[i] = B[i]', runs: 'd \\cdot n', why: 'The next pass starts from this order.' },
  ],
  sum: [
    { text: 'Add the lines up.', tex: ['n + dk + dn + d(k-1) + dn + dn = n + 3dn + 2dk - d'] },
    { text: 'Drop the constant factors. The lone $n$ and the $-d$ are smaller than what is left.', tex: ['n + 3dn + 2dk - d = \\Theta(dn + dk)'] },
    { text: 'So the running time is:', tex: ['T(n, d, k) = \\Theta(d(n + k))'], mark: 'answer' },
    { text: 'With a fixed number of digits this is $\\Theta(n)$. But telling $n$ different numbers apart takes at least $\\log_k n$ digits, so for very long lists $d$ has to grow too.' },
  ],
}

export const bucketSort: Cost = {
  given: 'There are $n$ values and $n$ buckets. Write $n_i$ for how many values land in bucket $i$, so all the $n_i$ add up to $n$.',
  lines: [
    { does: 'Make the buckets', code: 'bucket[0..n-1] = empty', runs: 'n', why: 'As many buckets as there are values.' },
    { does: 'Scatter', code: 'for each x in A: add x to its bucket', runs: 'n', why: 'One division finds the bucket. Nothing is compared.' },
    { does: 'Sort the buckets', code: 'for each bucket: insertion sort', runs: '\\sum_{i=0}^{n-1} O(n_i^2)', why: 'Insertion sort on $n_i$ values takes at most about $n_i^2$ steps.' },
    { does: 'Gather', code: 'for each bucket: write it back to A', runs: 'n', why: 'Every value is written back once.' },
  ],
  sum: [
    { text: 'Everything is linear except the sorting, so that sum decides.', tex: ['T(n) = \\Theta(n) + \\sum_{i=0}^{n-1} O(n_i^2)'] },
    { text: 'Say the values are spread evenly. Each one then lands in bucket $i$ with probability $1/n$, so $n_i$ has mean 1 and variance $1 - 1/n$.', tex: ['E[n_i^2] = \\text{variance} + \\text{mean}^2 = \\left(1 - \\frac{1}{n}\\right) + 1 = 2 - \\frac{1}{n}'] },
    { text: 'Add that up over all $n$ buckets.', tex: ['\\sum_{i=0}^{n-1} O\\!\\left(2 - \\frac{1}{n}\\right) = O(2n - 1) = O(n)'] },
    { text: 'So on average the running time is:', tex: ['T(n) = \\Theta(n) + O(n) = \\Theta(n)'], mark: 'answer' },
    { text: 'In the worst case every value lands in one bucket. Then a single $n_i$ equals $n$, and insertion sort on it takes $\\Theta(n^2)$ steps.' },
  ],
}

export const buildHeap: Cost = {
  given: 'A heap with $n$ items. An item at height $h$ is $h$ levels above the lowest leaf under it, so max_heapify can sink it at most $h$ levels.',
  lines: [
    { does: 'Visit each parent', code: 'for i = n/2 - 1 down to 0', runs: '\\lfloor n/2 \\rfloor', why: 'The other half of the items are leaves, which are heaps already.' },
    { does: 'Sink it', code: 'max_heapify(A, n, i)', runs: '\\lfloor n/2 \\rfloor', why: 'One call per parent, but each costs up to its height, not a constant.' },
  ],
  sum: [
    { text: 'The easy bound charges every call the full height of the heap. It is true, but too high.', tex: ['\\frac{n}{2} \\cdot O(\\log n) = O(n \\log n)'] },
    { text: 'Most items are near the bottom. At height $h$ there are at most this many:', tex: ['\\left\\lceil \\frac{n}{2^{h+1}} \\right\\rceil'] },
    { text: 'So add up the levels, each with its own height.', tex: ['T(n) = \\sum_{h=1}^{\\lfloor \\log n \\rfloor} \\left\\lceil \\frac{n}{2^{h+1}} \\right\\rceil \\cdot O(h) = O\\!\\left(n \\sum_{h=1}^{\\infty} \\frac{h}{2^h}\\right)'] },
    { text: 'That series doesn’t grow with $n$. It adds up to a constant.', tex: ['\\sum_{h=1}^{\\infty} \\frac{h}{2^h} = \\frac{1}{2} + \\frac{2}{4} + \\frac{3}{8} + \\cdots = 2'] },
    { text: 'The loop also visits $\\lfloor n/2 \\rfloor$ parents whatever happens, so the bound is tight:', tex: ['T(n) = \\Theta(n)'], mark: 'answer' },
  ],
}

export const heapSort: Cost = {
  given: 'A list of $n$ items. Build a heap, then move the top item to the end $n - 1$ times and repair the heap after each.',
  lines: [
    { does: 'Build the heap', code: 'build_heap(A)', runs: '1', why: 'One call. It costs $\\Theta(n)$, as its own derivation shows.' },
    { does: 'Take the top off', code: 'for n = size-1 down to 1: swap(A[0], A[n])', runs: 'n - 1', why: 'Each round settles the largest item left.' },
    { does: 'Repair the heap', code: 'max_heapify(A, n, 0)', runs: 'n - 1', why: 'It starts at the top, so it can sink through every level: $O(\\log n)$.' },
  ],
  sum: [
    { text: 'Multiply each line by what one run of it costs, then add.', tex: ['T(n) = \\Theta(n) + (n-1) \\cdot \\Theta(1) + (n-1) \\cdot O(\\log n)'] },
    { text: 'The repairs outweigh the rest.', tex: ['T(n) = O(n) + O(n \\log n)'] },
    { text: 'So the running time is:', tex: ['T(n) = O(n \\log n)'], mark: 'answer' },
    { text: 'The heap shrinks as it goes, but that doesn’t save much: for the first $n/2$ repairs it still has at least $n/2$ items, and so about $\\log n$ levels.' },
  ],
}

/** The steps to show. `row` is how many lines of the table are filled in. */
export function costSteps({ given, lines, sum }: Cost): Step[] {
  return [
    { text: given, row: 0 },
    ...lines.map((line, i) => ({ text: `${line.does}. ${line.why}`, tex: [`${line.runs}${line.runs === '1' ? '\\text{ time}' : '\\text{ times}'}`], row: i + 1 })),
    ...sum.map((step) => ({ ...step, row: lines.length })),
  ]
}
