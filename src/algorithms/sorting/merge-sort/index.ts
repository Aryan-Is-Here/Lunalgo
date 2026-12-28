import type { Algorithm } from '../../../engine/types'
import { input } from './input'
import c from './merge_sort.c?raw'
import cpp from './merge_sort.cpp?raw'
import java from './MergeSort.java?raw'
import { mergeSortFrames, type MergeSortState } from './steps'
import { MergeSortView } from './View'

export const algorithm: Algorithm<number[], MergeSortState> = {
  aside: '(split, then zip)',
  about: [
    'A list of one number is already sorted. Merge sort leans on that: it keeps splitting the list in half until every piece holds one number, then zips the pieces back together in order.',
    'Zipping is the clever part. Both halves are already sorted, so the smallest number left is always at the front of one of them. One comparison finds it.',
  ],
  uses: [
    'Data too big for memory: sort it in chunks, then merge the chunks from disk',
    'Linked lists, where merging only relinks nodes and needs no extra array',
    'Sorting by one column, then another, because equal items keep their order',
  ],
  advantages: [
    'Always n log n, whatever order the input is in',
    'Stable: equal items never swap places',
    'The two halves are independent, so they can be sorted in parallel',
  ],
  disadvantages: [
    'Needs a second array as big as the first',
    'Doesn’t speed up when the list is already sorted',
    'Slower than insertion sort on very short lists',
  ],
  costs: [
    { label: 'Best', tex: '\\Theta(n \\log n)', why: 'Even a sorted list is fully split and merged.' },
    { label: 'Average', tex: '\\Theta(n \\log n)', why: 'About log n levels of merging, and each one moves all n items.' },
    { label: 'Worst', tex: '\\Theta(n \\log n)', why: 'The order of the input never changes the number of levels.' },
    { label: 'Space', tex: '\\Theta(n)', why: 'The left and right copies, plus log n waiting calls.' },
  ],
  solver: {
    kind: 'recurrence',
    recurrences: [{ tex: 'T(n) = 2\\,T\\!\\left(\\tfrac{n}{2}\\right) + n' }],
    note: 'Two calls on half the list, plus n steps to merge. Solve it to see where n log n comes from.',
  },
  input,
  run: mergeSortFrames,
  code: { cpp, java, c },
  View: MergeSortView,
  legend: [
    { mark: 'active', label: 'In this step' },
    { mark: 'done', label: 'Sorted' },
    { mark: 'stale', label: 'Not in use' },
  ],
}
