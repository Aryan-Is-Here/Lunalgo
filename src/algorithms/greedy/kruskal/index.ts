import type { Algorithm } from '../../../engine/types'
import type { Graph } from '../../graph'
import { input } from './input'
import c from './kruskal.c?raw'
import cpp from './kruskal.cpp?raw'
import java from './Kruskal.java?raw'
import { kruskalFrames, type KruskalState } from './steps'
import { KruskalView } from './View'

export const algorithm: Algorithm<Graph, KruskalState> = {
  aside: '(cheapest edge first)',
  about: [
    'A minimum spanning tree connects every vertex of a graph for the least total weight. Think of laying cable between towns: everyone has to be reachable, and nobody pays for a loop.',
    'Kruskal’s algorithm goes through the edges from cheapest to dearest and takes each one, unless its two ends are connected already. To check that fast, every vertex points to a parent, and following the parents up leads to the one that stands for its whole group.',
  ],
  uses: [
    'Planning cable, pipe and road networks',
    'Grouping similar items: stop early and the parts left are the clusters',
    'Graphs that come as a plain list of edges',
  ],
  advantages: [
    'Simple idea, and the code is short',
    'Fast on graphs with few edges',
    'Works on graphs in separate parts, giving one tree for each',
  ],
  disadvantages: [
    'All edges have to be known and sorted first',
    'Prim is usually faster when almost everything is connected to everything',
    'Needs union-find to check for loops quickly',
  ],
  costs: [
    { label: 'Time', tex: 'O(E \\log E)', why: 'Sorting the edges decides. The group checks take O(E log V), which is no more.' },
    { label: 'Sorted edges', tex: 'O(E \\log V)', why: 'Joining smaller groups under larger ones keeps every climb below log V steps.' },
    { label: 'Space', tex: 'O(V + E)', why: 'The sorted edges, and a parent and a size for every vertex.' },
  ],
  input,
  run: kruskalFrames,
  code: { cpp, java, c },
  View: KruskalView,
  legend: [
    { mark: 'active', label: 'In this step' },
    { mark: 'pivot', label: 'Group leader, or a loop' },
    { mark: 'done', label: 'In the tree' },
    { mark: 'gone', label: 'Skipped' },
  ],
}
