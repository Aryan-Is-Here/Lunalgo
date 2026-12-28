import type { Algorithm } from '../../../engine/types'
import type { Graph } from '../../graph'
import c from './floyd_warshall.c?raw'
import cpp from './floyd_warshall.cpp?raw'
import java from './FloydWarshall.java?raw'
import { input } from './input'
import { floydWarshallFrames, type FloydWarshallState } from './steps'
import { FloydWarshallView } from './View'

export const algorithm: Algorithm<Graph, FloydWarshallState> = {
  aside: '(everywhere to everywhere)',
  about: [
    'Floyd-Warshall finds the shortest way between every pair of places at once. It starts with a table that knows only direct roads and improves it one place at a time.',
    'In round k, ways may also pass through place k. For every pair there is just one question: is it shorter to go to k first and continue from there? Both parts are in the table already. Once every place has had its turn, every distance is final.',
  ],
  uses: [
    'Distance tables between all cities on a map',
    'Finding out who can reach whom in a network',
    'Small graphs in which nearly everything is connected',
  ],
  advantages: [
    'Three short loops, hardly any code',
    'Negative weights are fine, as long as no loop has a negative total',
    'Every answer is ready to look up afterwards',
  ],
  disadvantages: [
    'V³ steps, too slow for thousands of vertices',
    'Does the full work even when there are few edges',
    'Wasteful if you need the distances from one place only',
  ],
  costs: [
    { label: 'Time', tex: '\\Theta(V^3)', why: 'Three nested loops over all vertices, whatever the edges are.' },
    { label: 'Dijkstra from each', tex: 'O(VE \\log V)', why: 'Faster when there are few edges, but only without negative weights.' },
    { label: 'Space', tex: '\\Theta(V^2)', why: 'One table, updated in place.' },
  ],
  input,
  run: floydWarshallFrames,
  code: { cpp, java, c },
  View: FloydWarshallView,
  legend: [
    { mark: 'active', label: 'From i to j' },
    { mark: 'pivot', label: 'Through k' },
    { mark: 'stale', label: 'Can’t change this round' },
    { mark: 'done', label: 'Final' },
  ],
}
