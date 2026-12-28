import type { Algorithm } from '../../../engine/types'
import java from './Heap.java?raw'
import c from './heap_sort.c?raw'
import cpp from './heap_sort.cpp?raw'
import { input, type HeapInput } from './input'
import { heapFrames, type HeapState } from './steps'
import { HeapView } from './View'

export const algorithm: Algorithm<HeapInput, HeapState> = {
  aside: '(biggest on top)',
  about: [
    'A max-heap is a tree in which no item is larger than its parent, so the largest is always on top. It needs no links: the children of position i sit at positions 2i + 1 and 2i + 2 of a plain array.',
    'Heap sort builds one, moves the top item to the end of the array, repairs the heap with the items that remain, and repeats. The same six functions also make a priority queue, so you can run each one on its own below.',
  ],
  uses: [
    'Priority queues: schedulers, simulations, and Dijkstra’s shortest paths',
    'Sorting where slow worst cases and extra memory are both unacceptable',
    'Keeping the k largest items of a long stream',
  ],
  advantages: [
    'Never worse than n log n',
    'Sorts inside the same array',
    'Building the heap takes only linear time',
  ],
  disadvantages: [
    'Usually slower than quick sort, because it jumps around in memory',
    'Not stable: equal items can swap places',
    'Gains almost nothing from a list that is already sorted',
  ],
  costs: [
    { label: 'Heap sort', tex: 'O(n \\log n)', why: 'n - 1 times, the last item goes on top and sinks at most log n levels.' },
    { label: 'Build heap', tex: '\\Theta(n)', why: 'Most items sit near the bottom and have almost no room to sink.' },
    { label: 'Max-heapify', tex: 'O(\\log n)', why: 'Two comparisons on each level on the way down.' },
    { label: 'Extract max', tex: 'O(\\log n)', why: 'Taking the top is instant. Repairing the heap is one max-heapify.' },
    { label: 'Insert', tex: 'O(\\log n)', why: 'A new item starts at the bottom and climbs at most to the top.' },
    { label: 'Increase key', tex: 'O(\\log n)', why: 'One comparison on each level on the way up.' },
    { label: 'Space', tex: 'O(\\log n)', why: 'Only the waiting calls of max-heapify. Written as a loop, it needs none.' },
  ],
  input,
  run: heapFrames,
  code: { cpp, java, c },
  View: HeapView,
  legend: [
    { mark: 'pivot', label: 'On the move' },
    { mark: 'active', label: 'Compared or swapped' },
    { mark: 'done', label: 'Off the heap' },
  ],
}
