import type { Algorithm } from '../../../engine/types'
import type { TreeInput } from '../keys'
import deleteC from './b_tree_delete.c?raw'
import deleteCpp from './b_tree_delete.cpp?raw'
import insertC from './b_tree_insert.c?raw'
import insertCpp from './b_tree_insert.cpp?raw'
import deleteJava from './BTreeDelete.java?raw'
import insertJava from './BTreeInsert.java?raw'
import { input } from './input'
import { bTreeFrames, type BTreeState } from './steps'
import { BTreeView } from './View'

const code = {
  insert: { cpp: insertCpp, java: insertJava, c: insertC },
  delete: { cpp: deleteCpp, java: deleteJava, c: deleteC },
}

export const algorithm: Algorithm<TreeInput, BTreeState> = {
  aside: '(wide, not tall)',
  about: [
    'A B-tree is a search tree whose nodes hold many keys. A node with 3 keys has 4 children: one for everything before the first key, one for each gap, and one for everything after the last. The minimum degree t sets the size: every node has at most 2t - 1 keys, and every node except the root has at least t - 1.',
    'All leaves are on the same level, because the tree grows at the top. When a node is full, it splits and hands its middle key to its parent. When a node has too few keys, it borrows one from a neighbor or merges with it.',
  ],
  uses: [
    'Indexes in databases such as PostgreSQL, MySQL and SQLite',
    'Directories in file systems such as NTFS, Btrfs and APFS',
    'Any large, sorted collection that doesn’t fit into memory',
  ],
  advantages: [
    'Very flat: with t = 500, three levels can hold more than 900 million keys',
    'One node fills one block of a disk, so few slow reads are needed',
    'Stays balanced by itself, with all leaves on one level',
  ],
  disadvantages: [
    'Nodes can be half empty, which wastes space',
    'Adding a key shifts others inside its node',
    'More complicated than a binary tree, above all when deleting',
  ],
  costs: [
    { label: 'Find', tex: 'O(t \\log_t n)', why: 'At most log_t n levels or so, with up to 2t - 1 keys to look through on each.' },
    { label: 'Insert', tex: 'O(t \\log_t n)', why: 'One way down. A split on the way moves about t keys.' },
    { label: 'Delete', tex: 'O(t \\log_t n)', why: 'One way down. Borrowing or merging moves about t keys.' },
    { label: 'Disk reads', tex: 'O(\\log_t n)', why: 'One for each level, however many keys a node has.' },
    { label: 'Space', tex: '\\Theta(n)', why: 'Every node but the root is at least about half full.' },
  ],
  input,
  run: bTreeFrames,
  code: ({ operation }) => code[operation],
  View: BTreeView,
  legend: [
    { mark: 'active', label: 'The key, or keys that moved' },
    { mark: 'pivot', label: 'Compared with' },
  ],
}
