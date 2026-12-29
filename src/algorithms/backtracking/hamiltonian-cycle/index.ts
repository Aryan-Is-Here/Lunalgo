import type { Algorithm } from '../../../engine/types'
import type { Graph } from '../../graph'
import type { SearchTree } from '../search'
import { searchLegend } from '../SearchView'
import c from './hamiltonian.c?raw'
import cpp from './hamiltonian.cpp?raw'
import java from './Hamiltonian.java?raw'
import { input } from './input'
import { cycleFrames, type CycleState } from './steps'
import { CycleView } from './View'

export const algorithm: Algorithm<Graph, CycleState & { tree: SearchTree }> = {
  aside: '(everywhere once)',
  about: [
    'A Hamiltonian cycle is a round trip along the edges of a graph that visits every vertex exactly once and ends where it began. Some graphs have one and some don’t, and no fast way to tell is known.',
    'Backtracking walks from vertex to vertex. If it gets stuck, or can’t return to the start at the end, it takes the last step back and goes somewhere else.',
  ],
  uses: [
    'Round trips on a network where some connections are missing',
    'Puzzles such as the knight’s tour on a chessboard',
    'The starting point for the travelling salesman problem, which also asks for the shortest one',
  ],
  advantages: [
    'Finds a cycle if there is one, and proves it if there isn’t',
    'Never walks along an edge that doesn’t exist, which cuts most orders away',
    'Works for graphs with one-way edges too',
  ],
  disadvantages: [
    'Factorial in the worst case, so only small graphs are practical',
    'Notices some hopeless paths only at the very end',
    'Forgets what it has learned: the same dead end can come up many times',
  ],
  costs: [
    { label: 'Time', tex: 'O(n!)', why: 'From A there are n - 1 places to go, then n - 2, and so on. Missing edges cut that down.' },
    { label: 'Held-Karp', tex: 'O(n^2\\,2^n)', why: 'With dynamic programming instead, which remembers sets of visited vertices.' },
    { label: 'Space', tex: '\\Theta(n)', why: 'The path, the list of used vertices, and one waiting call for each step.' },
  ],
  input,
  run: cycleFrames,
  code: { cpp, java, c },
  View: CycleView,
  legend: searchLegend,
}
