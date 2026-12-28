import type { Algorithm } from '../../../engine/types'
import type { KnapsackInput } from '../../knapsack'
import c from './fractional_knapsack.c?raw'
import cpp from './fractional_knapsack.cpp?raw'
import java from './FractionalKnapsack.java?raw'
import { input } from './input'
import { fractionalFrames, type FractionalState } from './steps'
import { FractionalView } from './View'

export const algorithm: Algorithm<KnapsackInput, FractionalState> = {
  aside: '(cut to fit)',
  about: [
    'You have a bag that holds a certain weight and items that each have a value and a weight. Items can be cut, so you may take part of one. The goal is the most valuable bag.',
    'Work out what each item is worth per kilo and pack the best first. When the next one no longer fits, cut off just enough to fill the bag. Every kilo of space then holds the most valuable kilo that was still available.',
  ],
  uses: [
    'Loading goods that can be divided, such as grain, fuel or metal',
    'Spreading a budget over investments that can be bought in parts',
    'A quick upper limit when searching for the best whole-item bag',
  ],
  advantages: [
    'Always finds the best bag when items can be cut',
    'At most one item is ever cut',
    'Much faster than the table that whole items need',
  ],
  disadvantages: [
    'Wrong for items that can’t be cut. That is the 0/1 knapsack',
    'Needs an exact value and weight for everything',
    'Considers one limit only, not weight and volume together',
  ],
  costs: [
    { label: 'Time', tex: '\\Theta(n \\log n)', why: 'Sorting by value per kilo decides. Packing is one pass.' },
    { label: 'Sorted input', tex: 'O(n)', why: 'If the items already come best first, only the packing is left.' },
    { label: 'Space', tex: 'O(n)', why: 'The sorted copy of the items.' },
  ],
  input,
  run: fractionalFrames,
  code: { cpp, java, c },
  View: FractionalView,
  legend: [
    { mark: 'active', label: 'In this step' },
    { mark: 'done', label: 'Packed' },
    { mark: 'gone', label: 'Moved or left behind' },
  ],
}
