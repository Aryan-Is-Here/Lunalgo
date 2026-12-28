import type { Algorithm } from '../../../engine/types'
import c from './bucket_sort.c?raw'
import cpp from './bucket_sort.cpp?raw'
import java from './BucketSort.java?raw'
import { input } from './input'
import { bucketSortFrames, type BucketSortState } from './steps'
import { BucketSortView } from './View'

export const algorithm: Algorithm<number[], BucketSortState> = {
  aside: '(sort by shelf)',
  about: [
    'Bucket sort divides the range of values into equal parts, one bucket for each. Every item goes straight to its bucket, each small bucket is sorted on its own, and reading the buckets from left to right gives the sorted list.',
    'It is a bet on the data. If values are spread evenly, every bucket holds about one item and there is almost nothing left to sort. If they crowd together, one bucket ends up doing all the work.',
  ],
  uses: [
    'Values spread evenly over a known range, such as random decimals',
    'Data that doesn’t fit in memory, one bucket per file',
    'Sorting in parallel, one bucket per processor',
  ],
  advantages: [
    'Linear time on average when values are spread evenly',
    'Buckets don’t depend on each other',
    'Stable here, because insertion sort is stable',
  ],
  disadvantages: [
    'Slows to n² when most items land in one bucket',
    'You have to know the range of values in advance',
    'Needs extra memory for the buckets',
  ],
  costs: [
    { label: 'Best', tex: '\\Theta(n)', why: 'One item in each bucket, so nothing needs sorting.' },
    { label: 'Average', tex: '\\Theta(n)', why: 'For evenly spread values, buckets hold about one item each.' },
    { label: 'Worst', tex: '\\Theta(n^2)', why: 'All items in one bucket, in reverse order. Try 9, 8, 7, 6, 5.' },
    { label: 'Space', tex: '\\Theta(n)', why: 'n buckets that hold n items between them.' },
  ],
  input,
  run: bucketSortFrames,
  code: { cpp, java, c },
  View: BucketSortView,
  legend: [
    { mark: 'pivot', label: 'Being inserted' },
    { mark: 'active', label: 'In this step' },
    { mark: 'done', label: 'Sorted' },
    { mark: 'gone', label: 'Already moved' },
  ],
}
