import type { Algorithm } from '../../../engine/types'
import type { StartInput } from '../../graph'
import type { HeapGraphState } from '../heapGraph'
import c from './dijkstra.c?raw'
import cpp from './dijkstra.cpp?raw'
import java from './Dijkstra.java?raw'
import { input } from './input'
import { dijkstraFrames } from './steps'
import { DijkstraView } from './View'

export const algorithm: Algorithm<StartInput, HeapGraphState> = {
  aside: '(closest one next)',
  about: [
    'Dijkstra’s algorithm finds the shortest way from one place to every other place in a network, as long as no step has a negative length.',
    'It always continues from the closest place it hasn’t finished yet. Nothing can shorten the way there anymore, because every detour starts with something at least as far. So that distance is final, and its edges may shorten the way to its neighbors.',
  ],
  uses: [
    'Directions on a map',
    'Routing data through a network, as in the OSPF protocol',
    'Finding paths in games, often with an extra hint toward the goal (A*)',
  ],
  advantages: [
    'Finds the shortest ways to all places in one run',
    'Can stop early when only one goal matters',
    'Fast, even on networks with millions of roads',
  ],
  disadvantages: [
    'Gives wrong answers when weights are negative',
    'Searches in all directions, because it doesn’t know where the goal is',
    'One run covers a single starting point',
  ],
  costs: [
    { label: 'Time', tex: 'O((V + E) \\log V)', why: 'Every edge puts at most one entry into the heap, and each costs log V to add and remove.' },
    { label: 'Array, no heap', tex: '\\Theta(V^2)', why: 'Finding the closest vertex takes V steps, V times. Better when E is close to V².' },
    { label: 'Space', tex: 'O(V + E)', why: 'The neighbor lists, the distances, and a heap with up to one entry per edge.' },
  ],
  input,
  run: dijkstraFrames,
  code: { cpp, java, c },
  View: DijkstraView,
  legend: [
    { mark: 'active', label: 'Just taken out' },
    { mark: 'pivot', label: 'Neighbor, or best edge so far' },
    { mark: 'done', label: 'Settled' },
    { mark: 'gone', label: 'Outdated' },
  ],
}
