import type { Algorithm } from '../../../engine/types'
import type { KnapsackInput } from '../../knapsack'
import { input } from './input'
import c from './knapsack.c?raw'
import cpp from './knapsack.cpp?raw'
import java from './Knapsack.java?raw'
import { knapsackFrames, type KnapsackState } from './steps'
import { KnapsackView } from './View'

export const algorithm: Algorithm<KnapsackInput, KnapsackState> = {
  aside: '(take it or leave it)',
  about: [
    'You have a bag that holds a certain weight, and items that each have a value and a weight. Every item goes in whole or stays out: 1 or 0, which gives the problem its name. Taking the best value per kilo first can go wrong here, because it may leave a gap that nothing fills.',
    'So answer smaller questions first: what is the best bag with only the first few items and less room? For each new item there are just two options, with it or without it, and both answers are in the row above. Since every item is tried both ways, their order doesn’t matter and nothing has to be sorted first. At the end, walking back through the table shows which items were packed.',
  ],
  uses: [
    'Choosing projects or adverts under a fixed budget',
    'Loading a truck, a container or a satellite',
    'Cutting material with as little waste as possible',
  ],
  advantages: [
    'Always finds the best set of whole items',
    'One table answers every smaller bag as well',
    'Far fewer steps than trying all 2ⁿ sets',
  ],
  disadvantages: [
    'The table grows with the number W itself, so huge limits are too slow',
    'Weights have to be whole numbers',
    'For items you can cut, the greedy method is much faster',
  ],
  costs: [
    { label: 'Time', tex: '\\Theta(nW)', why: 'One cell for each item and each kilo of room, each filled with one comparison.' },
    { label: 'Walk back', tex: '\\Theta(n)', why: 'One step up for each item.' },
    { label: 'Space', tex: '\\Theta(nW)', why: 'The whole table. If only the value matters, one row is enough: Θ(W).' },
  ],
  input,
  run: knapsackFrames,
  code: { cpp, java, c },
  View: KnapsackView,
  legend: [
    { mark: 'active', label: 'This cell' },
    { mark: 'pivot', label: 'Depends on' },
    { mark: 'done', label: 'Way back' },
    { mark: 'stale', label: 'Not filled yet' },
  ],
}
