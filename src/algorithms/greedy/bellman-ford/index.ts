import type { Algorithm } from '../../../engine/types'
import type { StartInput } from '../../graph'
import c from './bellman_ford.c?raw'
import cpp from './bellman_ford.cpp?raw'
import java from './BellmanFord.java?raw'
import { input } from './input'
import { bellmanFordFrames, type BellmanFordState } from './steps'
import { BellmanFordView } from './View'

export const algorithm: Algorithm<StartInput, BellmanFordState> = {
  aside: '(check it all, again)',
  about: [
    'Bellman-Ford finds the shortest way from one place to every other, just like Dijkstra, but it also copes with negative weights. It checks every edge, round after round. After round k, every shortest way with at most k edges has been found, and none needs more than V - 1.',
    'If something still improves after that, the start can reach a negative cycle: a loop that gets cheaper every time you go around it.',
    'Bellman-Ford isn’t actually greedy. It never settles on a choice and keeps correcting earlier ones, which is closer to dynamic programming. It is listed here so you can compare it with Dijkstra.',
  ],
  uses: [
    'Networks where some steps bring something back, such as refunds or energy regained downhill',
    'Finding currency trades that turn into free money',
    'Routing between neighbors that only know each other, as in the RIP protocol',
  ],
  advantages: [
    'Negative weights are no problem',
    'Reports negative cycles instead of giving a wrong answer',
    'Needs only a list of edges, no heap',
  ],
  disadvantages: [
    'Much slower than Dijkstra on large graphs',
    'Checks edges again even when nothing near them changed',
    'One run covers a single starting point',
  ],
  costs: [
    { label: 'Best', tex: '\\Theta(V + E)', why: 'Setting the distances, then two rounds: with the edges in a lucky order, the second round changes nothing.' },
    { label: 'Worst', tex: '\\Theta(VE)', why: 'V - 1 rounds, each checking all E edges.' },
    { label: 'Space', tex: '\\Theta(V)', why: 'One distance for each vertex. The table shows older rounds only to compare.' },
  ],
  input,
  run: bellmanFordFrames,
  code: { cpp, java, c },
  View: BellmanFordView,
  legend: [
    { mark: 'active', label: 'Edge in this step' },
    { mark: 'pivot', label: 'Where it starts' },
    { mark: 'done', label: 'Final' },
    { mark: 'gone', label: 'Earlier round' },
  ],
}
