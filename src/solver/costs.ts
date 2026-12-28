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

/** The steps to show. `row` is how many lines of the table are filled in. */
export function costSteps({ given, lines, sum }: Cost): Step[] {
  return [
    { text: given, row: 0 },
    ...lines.map((line, i) => ({ text: `${line.does}. ${line.why}`, tex: [`${line.runs}${line.runs === '1' ? '\\text{ time}' : '\\text{ times}'}`], row: i + 1 })),
    ...sum.map((step) => ({ ...step, row: lines.length })),
  ]
}
