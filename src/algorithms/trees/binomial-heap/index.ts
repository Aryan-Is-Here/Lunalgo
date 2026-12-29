import type { Algorithm } from '../../../engine/types'
import type { HeapInput } from '../heaps'
import c from './binomial_heap.c?raw'
import cpp from './binomial_heap.cpp?raw'
import java from './BinomialHeap.java?raw'
import { input } from './input'
import { binomialFrames, type BinomialState } from './steps'
import { BinomialView } from './View'

export const algorithm: Algorithm<HeapInput, BinomialState> = {
  aside: '(binary, with trees)',
  about: [
    'A binomial heap is a set of trees with fixed sizes: 1, 2, 4, 8 and so on. A tree of order k has 2ᵏ keys, and no child is smaller than its parent. There is at most one tree of each order, so the trees match the digits of the number of keys in binary. 11 keys are 1011: one tree with 8 keys, one with 2 and one with 1.',
    'Merging two heaps works like adding two binary numbers. When both have a tree of the same order, the two are linked into one of the next order, which is carried over. Everything else builds on that: adding a key merges with a heap of one, and taking out the minimum merges its children back in.',
  ],
  uses: [
    'Priority queues that often have to be merged',
    'Schedulers that hand over their waiting tasks to one another',
    'A step towards understanding Fibonacci heaps',
  ],
  advantages: [
    'Merging takes logarithmic time. A binary heap has to be rebuilt for that',
    'No step ever takes more than logarithmic time',
    'Adding many keys in a row takes constant time for each on average',
  ],
  disadvantages: [
    'Needs pointers, while a binary heap is a plain array',
    'Finding the minimum means looking at every root',
    'Lowering a key needs a pointer to its node, and swapping keys makes other pointers wrong',
  ],
  costs: [
    { label: 'Merge', tex: 'O(\\log n)', why: 'One step for each order, and there are at most log₂ n + 1 of them.' },
    { label: 'Insert', tex: 'O(\\log n)', why: 'A merge with a heap of one key. On average over many, only constant time.' },
    { label: 'Extract min', tex: 'O(\\log n)', why: 'Compare the roots, then merge the children back in.' },
    { label: 'Decrease key', tex: 'O(\\log n)', why: 'At most one swap for each level, and a tree of order k has k + 1 levels.' },
    { label: 'Space', tex: '\\Theta(n)', why: 'One node for each key.' },
  ],
  input,
  run: binomialFrames,
  code: { cpp, java, c },
  View: BinomialView,
  legend: [
    { mark: 'active', label: 'In this step' },
    { mark: 'pivot', label: 'The other tree or node' },
  ],
}
