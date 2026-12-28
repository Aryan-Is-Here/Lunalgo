import type { Algorithm } from '../../../engine/types'
import type { StartInput } from '../../graph'
import type { HeapGraphState } from '../heapGraph'
import { input } from './input'
import c from './prim.c?raw'
import cpp from './prim.cpp?raw'
import java from './Prim.java?raw'
import { primFrames } from './steps'
import { PrimView } from './View'

export const algorithm: Algorithm<StartInput, HeapGraphState> = {
  aside: '(one growing tree)',
  about: [
    'Prim’s algorithm solves the same problem as Kruskal: connect every vertex for the least total weight. Instead of collecting edges from all over the graph, it grows a single tree from one starting point.',
    'At every step it adds the cheapest edge that leads from the tree to a vertex outside it. A heap keeps the candidates in order. When a cheaper edge to a vertex turns up, it goes into the heap as well, and the outdated entry is ignored later.',
  ],
  uses: [
    'Laying cable or pipe outward from one source',
    'Graphs in which most vertices are connected to each other',
    'Drawing mazes: with random weights, the tree is one',
  ],
  advantages: [
    'Always one connected tree, even halfway through',
    'Doesn’t need the edges sorted in advance',
    'With a plain array instead of a heap, V² on dense graphs',
  ],
  disadvantages: [
    'Covers only the part of the graph that holds the start',
    'Needs a list of neighbors for every vertex, not only the edges',
    'The heap can hold several entries for one vertex',
  ],
  costs: [
    { label: 'Time', tex: 'O(E \\log V)', why: 'Every edge puts at most one entry into the heap in each direction.' },
    { label: 'Array, no heap', tex: '\\Theta(V^2)', why: 'Finding the smallest key takes V steps, V times. Better when E is close to V².' },
    { label: 'Fibonacci heap', tex: 'O(E + V \\log V)', why: 'Lowering a key takes constant time on average. Rarely worth the trouble.' },
    { label: 'Space', tex: 'O(V + E)', why: 'The neighbor lists, and a heap with up to one entry per edge.' },
  ],
  input,
  run: primFrames,
  code: { cpp, java, c },
  View: PrimView,
  legend: [
    { mark: 'active', label: 'Just taken out' },
    { mark: 'pivot', label: 'Neighbor, or best edge so far' },
    { mark: 'done', label: 'In the tree' },
    { mark: 'gone', label: 'Outdated' },
  ],
}
