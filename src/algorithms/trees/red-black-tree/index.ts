import type { Algorithm } from '../../../engine/types'
import type { TreeInput } from '../keys'
import { input } from './input'
import deleteC from './red_black_delete.c?raw'
import deleteCpp from './red_black_delete.cpp?raw'
import insertC from './red_black_insert.c?raw'
import insertCpp from './red_black_insert.cpp?raw'
import deleteJava from './RedBlackDelete.java?raw'
import insertJava from './RedBlackInsert.java?raw'
import { redBlackFrames, type RedBlackState } from './steps'
import { RedBlackView } from './View'

const code = {
  insert: { cpp: insertCpp, java: insertJava, c: insertC },
  delete: { cpp: deleteCpp, java: deleteJava, c: deleteC },
}

export const algorithm: Algorithm<TreeInput, RedBlackState> = {
  aside: '(balance by color)',
  about: [
    'A search tree keeps smaller keys to the left and larger ones to the right. If keys arrive in a bad order, a plain one turns into a long chain. A red-black tree prevents that by coloring every node and keeping three rules: the root is black, a red node never has a red child, and every path from the root down to an empty place has the same number of black nodes.',
    'So no path can be more than twice as long as another. When adding or removing a key breaks a rule, a few new colors and at most three rotations repair it.',
  ],
  uses: [
    'Sorted maps and sets, such as std::map in C++ and TreeMap in Java',
    'Finding the nearest larger or smaller key, or all keys in a range',
    'Schedulers and timers that always need the smallest entry',
  ],
  advantages: [
    'Finding, adding and removing never take more than logarithmic time',
    'At most two rotations when adding and three when removing',
    'Keeps the keys in order all the time',
  ],
  disadvantages: [
    'Many cases, so it is easy to get wrong',
    'Slightly deeper than an AVL tree, so finding takes a little longer',
    'Jumps around in memory. On disks, a B-tree is much better',
  ],
  costs: [
    { label: 'Find', tex: 'O(\\log n)', why: 'One comparison on each level, and there are at most 2 log₂(n + 1) of them.' },
    { label: 'Insert', tex: 'O(\\log n)', why: 'Down to an empty place, then recoloring on the way up and at most two rotations.' },
    { label: 'Delete', tex: 'O(\\log n)', why: 'Down to the node, then recoloring on the way up and at most three rotations.' },
    { label: 'Space', tex: '\\Theta(n)', why: 'One node for each key, with one extra bit for its color.' },
  ],
  input,
  run: redBlackFrames,
  code: ({ operation }) => code[operation],
  View: RedBlackView,
  legend: [
    { mark: 'red', label: 'Red node' },
    { mark: 'black', label: 'Black node' },
    { mark: 'ring', label: 'In this step' },
  ],
}
