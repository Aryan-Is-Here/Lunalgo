import type { Algorithm } from '../../../engine/types'
import type { SearchTree } from '../search'
import { searchLegend } from '../SearchView'
import { input, type SubsetInput } from './input'
import { subsetFrames, type SubsetState } from './steps'
import c from './subset_sum.c?raw'
import cpp from './subset_sum.cpp?raw'
import java from './SubsetSum.java?raw'
import { SubsetView } from './View'

export const algorithm: Algorithm<SubsetInput, SubsetState & { tree: SearchTree }> = {
  aside: '(take it or leave it)',
  about: [
    'Given some positive numbers and a target, find every group of them that adds up to exactly that target.',
    'Each number is either in or out, so the choices form a tree with two branches at every step. Backtracking doesn’t walk all of it. It turns around as soon as the sum is too large, or when even everything that is left couldn’t reach the target.',
  ],
  uses: [
    'Finding which payments make up a given total',
    'Splitting work or cargo into equal shares',
    'Showing that a problem is hard: many others can be turned into this one',
  ],
  advantages: [
    'Finds every solution, not only one',
    'Two simple rules cut away large parts of the tree',
    'Needs little memory, even with very large numbers',
  ],
  disadvantages: [
    'In the worst case, every extra number doubles the work',
    'The rules only hold if no number is negative',
    'For small targets, dynamic programming is faster',
  ],
  costs: [
    { label: 'Time', tex: 'O(2^n)', why: 'In or out for each of the n numbers. A full tree has 2ⁿ⁺¹ - 1 calls.' },
    { label: 'Dynamic programming', tex: 'O(n \\cdot \\text{target})', why: 'With a table instead, to find out whether some subset works.' },
    { label: 'Space', tex: '\\Theta(n)', why: 'One waiting call for each number decided, besides the subsets it hands back.' },
  ],
  input,
  run: subsetFrames,
  code: { cpp, java, c },
  View: SubsetView,
  legend: searchLegend,
}
