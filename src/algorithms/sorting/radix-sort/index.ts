import type { Algorithm } from '../../../engine/types'
import type { CountingState } from '../counting'
import { CountingRows } from '../CountingRows'
import { input } from './input'
import c from './radix_sort.c?raw'
import cpp from './radix_sort.cpp?raw'
import java from './RadixSort.java?raw'
import { radixSortFrames } from './steps'

export const algorithm: Algorithm<number[], CountingState> = {
  aside: '(digit by digit)',
  about: [
    'Radix sort orders numbers by one digit at a time, starting from the last. Each pass is a counting sort on that digit alone. After the pass on the first digit, the whole list is in order.',
    'It works because each pass is stable. When two numbers share a digit, they stay in the order the earlier passes gave them, and those passes already settled the smaller digits.',
  ],
  uses: [
    'Long lists of numbers of a fixed size, such as phone numbers or IDs',
    'Strings of equal length, one letter per pass',
    'Sorting dates: by day, then month, then year',
  ],
  advantages: [
    'Linear time when the numbers have few digits',
    'Stable: equal items never swap places',
    'Handles ranges far too large for one counting sort',
  ],
  disadvantages: [
    'Needs keys that split into digits or letters',
    'Copies the whole list on every pass',
    'No faster than n log n when keys are as long as log n digits',
  ],
  costs: [
    { label: 'Best', tex: '\\Theta(d(n + k))', why: 'd passes, one for each digit of the largest number. Here k is 10.' },
    { label: 'Average', tex: '\\Theta(d(n + k))', why: 'Every pass reads all n items, whatever they are.' },
    { label: 'Worst', tex: '\\Theta(d(n + k))', why: 'One very long number adds passes for everyone.' },
    { label: 'Space', tex: '\\Theta(n + k)', why: 'The output array and k counters, reused by every pass.' },
  ],
  input,
  run: radixSortFrames,
  code: { cpp, java, c },
  View: CountingRows,
  legend: [
    { mark: 'active', label: 'In this step' },
    { mark: 'done', label: 'Placed' },
    { mark: 'gone', label: 'Already moved' },
  ],
}
