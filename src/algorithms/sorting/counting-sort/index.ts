import type { Algorithm } from '../../../engine/types'
import type { CountingState } from '../counting'
import { CountingRows } from '../CountingRows'
import c from './counting_sort.c?raw'
import cpp from './counting_sort.cpp?raw'
import java from './CountingSort.java?raw'
import { input } from './input'
import { countingSortFrames } from './steps'

export const algorithm: Algorithm<number[], CountingState> = {
  aside: '(tally, then place)',
  about: [
    'Counting sort never asks which of two items is larger. It keeps a tally of how often each value appears, then adds the tallies up from left to right. Each total says how many items are that value or smaller, and that is exactly where the item belongs.',
    'It places items from the last to the first. That way, equal items keep their order.',
  ],
  uses: [
    'Many items with few possible values, such as ages, grades or letters',
    'The inner step of radix sort',
    'Building histograms and percentiles, which are the tallies themselves',
  ],
  advantages: [
    'Linear time when the range of values is small',
    'Stable: equal items never swap places',
    'No comparisons, so the n log n limit of comparison sorting doesn’t apply',
  ],
  disadvantages: [
    'Needs a counter for every possible value, used or not',
    'Works only for whole numbers, or things that map to them',
    'A single huge value makes it slow and hungry for memory',
  ],
  costs: [
    { label: 'Best', tex: '\\Theta(n + k)', why: 'Every item is read twice and every counter once, in any order.' },
    { label: 'Average', tex: '\\Theta(n + k)', why: 'The same loops run, whatever the values are.' },
    { label: 'Worst', tex: '\\Theta(n + k)', why: 'Linear while k, the largest value, is no bigger than about n.' },
    { label: 'Space', tex: '\\Theta(n + k)', why: 'The output array and the k + 1 counters.' },
  ],
  input,
  run: countingSortFrames,
  code: { cpp, java, c },
  View: CountingRows,
  legend: [
    { mark: 'active', label: 'In this step' },
    { mark: 'done', label: 'Placed' },
    { mark: 'gone', label: 'Already moved' },
  ],
}
