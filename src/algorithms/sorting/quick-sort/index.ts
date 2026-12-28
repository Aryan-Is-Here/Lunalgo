import type { Algorithm, Sources } from '../../../engine/types'
import { input, type QuickSortInput } from './input'
import firstC from './quick_sort_first.c?raw'
import firstCpp from './quick_sort_first.cpp?raw'
import firstJava from './QuickSortFirst.java?raw'
import lastC from './quick_sort_last.c?raw'
import lastCpp from './quick_sort_last.cpp?raw'
import lastJava from './QuickSortLast.java?raw'
import { quickSortFrames, type QuickSortState } from './steps'
import { QuickSortView } from './View'

const sources: Record<QuickSortInput['pivot'], Sources> = {
  first: { cpp: firstCpp, java: firstJava, c: firstC },
  last: { cpp: lastCpp, java: lastJava, c: lastC },
}

export const algorithm: Algorithm<QuickSortInput, QuickSortState> = {
  aside: '(pick a pivot)',
  about: [
    'Quick sort picks one item, the pivot, and moves everything smaller to its left and everything larger to its right. The pivot is now exactly where it belongs, for good. Then it does the same to each side.',
    'All the work happens on the way down. Once both sides are sorted there is nothing left to combine, which is the opposite of merge sort.',
  ],
  uses: [
    'Sorting numbers in memory, where it is often the fastest choice',
    'Tight memory, because it sorts inside the same array',
    'Finding the k-th smallest item: follow only the side it is in',
  ],
  advantages: [
    'No second array, just swaps',
    'Walks straight through memory, which processors like',
    'n log n on average, with small constant factors',
  ],
  disadvantages: [
    'n² when the pivot is always the smallest or largest item. With a first or last pivot, a sorted list does exactly that',
    'Not stable: equal items can swap places',
    'A bad run of pivots also makes the calls n deep',
  ],
  costs: [
    { label: 'Best', tex: '\\Theta(n \\log n)', why: 'Every pivot lands in the middle, so there are about log n levels.' },
    { label: 'Average', tex: '\\Theta(n \\log n)', why: 'Splits are rarely perfect, but rarely terrible either.' },
    { label: 'Worst', tex: '\\Theta(n^2)', why: 'Each pivot lands at one end and removes only itself. Try a sorted list.' },
    { label: 'Space', tex: '\\Theta(\\log n)', why: 'Waiting calls only. In the worst case there are n of them.' },
  ],
  input,
  run: quickSortFrames,
  code: ({ pivot }) => sources[pivot],
  View: QuickSortView,
  legend: [
    { mark: 'pivot', label: 'Pivot' },
    { mark: 'active', label: 'In this step' },
    { mark: 'done', label: 'Final place' },
    { mark: 'gone', label: 'Outside this call' },
  ],
}
