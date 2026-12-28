import type { Algorithm, Sources } from '../../../engine/types'
import iterativeC from './binary_search_iterative.c?raw'
import iterativeCpp from './binary_search_iterative.cpp?raw'
import recursiveC from './binary_search_recursive.c?raw'
import recursiveCpp from './binary_search_recursive.cpp?raw'
import iterativeJava from './BinarySearchIterative.java?raw'
import recursiveJava from './BinarySearchRecursive.java?raw'
import { input, type SearchInput } from './input'
import { binarySearchFrames, type SearchState } from './steps'
import { BinarySearchView } from './View'

const sources: Record<SearchInput['form'], Sources> = {
  recursive: { cpp: recursiveCpp, java: recursiveJava, c: recursiveC },
  iterative: { cpp: iterativeCpp, java: iterativeJava, c: iterativeC },
}

export const algorithm: Algorithm<SearchInput, SearchState> = {
  aside: '(halve and halve again)',
  about: [
    'Binary search looks at the middle of a sorted list. If that isn’t the number you want, the order tells you which half to throw away. Repeat with the half that’s left.',
    'Halving is fast: a million items take at most 20 looks, and doubling the list adds just one more. Both forms below do the same work. The recursive one keeps its place in waiting calls, the iterative one in two variables.',
  ],
  uses: [
    'Finding an entry in anything kept in order, such as a dictionary or an index',
    'Finding where a value would go, or how many are smaller',
    'Guessing an answer when you can only ask “too low or too high?”',
  ],
  advantages: [
    'At most log n + 1 looks',
    'The iterative form needs no extra memory',
    'Works on any yes-or-no question that switches once along a line',
  ],
  disadvantages: [
    'The list has to be sorted first',
    'Needs to jump to any position at once, so linked lists don’t work',
    'Adding items to a sorted array means moving everything after them',
  ],
  costs: [
    { label: 'Best', tex: '\\Theta(1)', why: 'The first middle is the number you want.' },
    { label: 'Average', tex: '\\Theta(\\log n)', why: 'About half of all items take the full number of looks.' },
    { label: 'Worst', tex: '\\Theta(\\log n)', why: 'Halve n until one item is left, or none.' },
    { label: 'Space', tex: 'O(\\log n)', why: 'One waiting call per halving. The iterative form needs only O(1).' },
  ],
  input,
  run: binarySearchFrames,
  code: ({ form }) => sources[form],
  View: BinarySearchView,
  legend: [
    { mark: 'active', label: 'Middle' },
    { mark: 'done', label: 'Found' },
    { mark: 'gone', label: 'Ruled out' },
  ],
}
