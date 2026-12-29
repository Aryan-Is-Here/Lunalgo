import type { Algorithm } from '../../../engine/types'
import type { HeapInput } from '../heaps'
import c from './fibonacci_heap.c?raw'
import cpp from './fibonacci_heap.cpp?raw'
import java from './FibonacciHeap.java?raw'
import { input } from './input'
import { fibonacciFrames, type FibonacciState } from './steps'
import { FibonacciView } from './View'

export const algorithm: Algorithm<HeapInput, FibonacciState> = {
  aside: '(tidy up later)',
  about: [
    'A heap gives quick access to its smallest key. This one is a loose set of trees in which no child is smaller than its parent, plus a pointer to the smallest root. Adding a key only puts one more root next to the others.',
    'The work is put off until the minimum is taken out. Only then are trees with equally many children linked, until all are different. Lowering a key cuts its node off instead of moving it up. A node that loses a second child is cut off too, which keeps the trees bushy. That rule leads to Fibonacci numbers, and to the name.',
  ],
  uses: [
    'Dijkstra’s and Prim’s algorithms on graphs with very many edges, in theory',
    'Proving how fast graph algorithms can be',
    'Learning amortized analysis: cheap steps save up for an expensive one',
  ],
  advantages: [
    'Adding a key takes constant time',
    'Lowering a key takes constant time on average over many steps',
    'Two heaps can be merged in constant time by joining their roots',
  ],
  disadvantages: [
    'A single step can take very long, even if the average is low',
    'Many pointers for each node, so simpler heaps are usually faster in practice',
    'Finding a key takes a pointer to its node, because nothing is sorted',
  ],
  costs: [
    { label: 'Insert', tex: '\\Theta(1)', why: 'One more root and one comparison.' },
    { label: 'Extract min', tex: 'O(\\log n) \\text{ amortized}', why: 'Linking uses up roots that earlier steps have paid for. At most about log n trees remain.' },
    { label: 'Decrease key', tex: '\\Theta(1) \\text{ amortized}', why: 'Every further cut removes a mark that an earlier step has paid for.' },
    { label: 'One extract min', tex: 'O(n)', why: 'The worst case: after n inserts there are n roots to look at.' },
    { label: 'Space', tex: '\\Theta(n)', why: 'One node for each key, with four pointers.' },
  ],
  input,
  run: fibonacciFrames,
  code: { cpp, java, c },
  View: FibonacciView,
  legend: [
    { mark: 'active', label: 'In this step' },
    { mark: 'pivot', label: 'The other node' },
    { mark: 'done', label: 'Marked: lost a child' },
  ],
}
