import type { Cost } from './costs'

export const redBlackTree: Cost = {
  given: 'The tree holds $n$ keys. Finding, adding and removing all walk along one path, so everything depends on the height $h$, counted in levels.',
  lines: [
    { does: 'Go down', code: 'x = key < x.key ? x.left : x.right', runs: '\\le h', why: 'One comparison on each level, and never back.' },
    { does: 'Recolor on the way up', code: 'x = x.parent.parent  (or x.parent)', runs: '\\le h', why: 'Every round moves the problem up by at least one level.' },
    { does: 'Rotate', code: 'rotate(x)', runs: '\\le 3', why: 'At most two rotations when adding and three when removing. Then the tree is repaired.' },
  ],
  sum: [
    { text: 'So the running time is $O(h)$. How tall can the tree get? Let $b$ be the number of black nodes on each path from the root down. It is the same on every path.' },
    { text: 'Without any red nodes, the tree would have at least $b$ full levels. So it holds at least this many keys:', tex: ['n \\ge 2^b - 1', 'b \\le \\log_2(n + 1)'] },
    { text: 'The root is black and no red node has a red child, so at most every second node on a path is red.', tex: ['h \\le 2b \\le 2 \\log_2(n + 1)'] },
    { text: 'So every operation takes:', tex: ['T(n) = O(h) = O(\\log n)'], mark: 'answer' },
  ],
}

export const bTree: Cost = {
  given: 'The tree holds $n$ keys and has the minimum degree $t$. Every node has at most $2t - 1$ keys, and every node except the root has at least $t - 1$. The height $h$ counts the levels below the root.',
  lines: [
    { does: 'Visit nodes', code: 'x = x.kids[i]', runs: 'h + 1', why: 'One node on each level, from the root to a leaf.' },
    { does: 'Look through its keys', code: 'while x.keys[i] < key: i += 1', runs: '\\le (2t - 1)(h + 1)', why: 'At most $2t - 1$ keys in each node.' },
    { does: 'Split, borrow or merge', code: 'split(x, i)', runs: '\\le h + 1', why: 'At most about once on each level. Each time moves $O(t)$ keys.' },
  ],
  sum: [
    { text: 'So the running time is $O(t \\cdot (h + 1))$. How tall can the tree get? It is tallest when every node is as empty as it may be.' },
    { text: 'Then the root has 1 key and 2 children, and every other node has $t - 1$ keys and $t$ children. That makes $2t^{i-1}$ nodes on level $i$.', tex: ['n \\ge 1 + (t - 1) \\sum_{i=1}^{h} 2t^{i-1}'] },
    { text: 'The sum is a geometric series, and $t - 1$ cancels.', tex: ['n \\ge 1 + 2(t - 1) \\cdot \\frac{t^h - 1}{t - 1} = 2t^h - 1', 'h \\le \\log_t \\frac{n + 1}{2}'] },
    { text: 'So every operation takes:', tex: ['T(n) = O(t \\log_t n)'], mark: 'answer' },
    { text: 'It reads only $O(\\log_t n)$ nodes. On a disk that is what counts, so $t$ is chosen to make a node fill one block.' },
  ],
}

export const binomialMerge: Cost = {
  given: 'The two heaps hold $n$ keys together. A tree of order $k$ has $2^k$ keys, and each heap has at most one tree of each order.',
  lines: [
    { does: 'Go through the orders', code: 'for k = 0, 1, 2, ...', runs: '\\le \\lfloor \\log_2 n \\rfloor + 1', why: 'A tree of order $k$ needs $2^k \\le n$ keys, so no order is larger than $\\log_2 n$.' },
    { does: 'Link two trees', code: 'carry = link(x, y)', runs: '\\le \\lfloor \\log_2 n \\rfloor', why: 'At most once for each order. It takes one comparison and one new child.' },
  ],
  sum: [
    { text: 'Each round costs a constant.', tex: ['T(n) \\le c \\cdot (\\lfloor \\log_2 n \\rfloor + 1)'] },
    { text: 'So merging takes:', tex: ['T(n) = O(\\log n)'], mark: 'answer' },
    { text: 'The other operations follow. Adding a key is a merge. Taking out the minimum looks at every root and then merges once. Lowering a key climbs at most $\\log_2 n$ levels.' },
    { text: 'Adding $n$ keys in a row is cheaper than it looks. Every link leaves one tree less, and every key brings only one, so there are fewer than $n$ links in total. That is a constant for each key on average.' },
  ],
}

export const fibonacciExtract: Cost = {
  given: 'The heap holds $n$ keys in $r$ trees, and $D$ is the largest number of children that a node can have. This counts how often each line runs in one call.',
  lines: [
    { does: 'Free the children', code: 'for each child c of min: add c to the roots', runs: '\\le D', why: 'The minimum is a node like any other.' },
    { does: 'Go through the roots', code: 'for each root x', runs: '\\le r - 1 + D', why: 'The old roots without the minimum, plus its children.' },
    { does: 'Link', code: 'link x with the tree of the same degree', runs: '\\le r - 1 + D', why: 'Every link leaves one root less.' },
    { does: 'Collect what is left', code: 'for d = 0 to D: compare seen[d] with min', runs: '\\le D + 1', why: 'At most one tree for each number of children.' },
  ],
  sum: [
    { text: 'In the right unit of time, one call takes at most:', tex: ['r + D'] },
    { text: 'That can be as bad as $n$. But many roots only exist because many cheap steps came before. To share the cost fairly, give the heap savings of one unit for each root, and two for each marked node. With $m$ marked nodes:', tex: ['\\Phi = r + 2m'] },
    { text: 'Afterwards at most $D + 1$ trees are left, and no new marks. The savings pay for the difference.', tex: ['\\underbrace{r + D}_{\\text{time}} + \\underbrace{(D + 1) - r}_{\\text{change of } \\Phi} = 2D + 1'] },
    { text: 'How large can $D$ get? When a node got its child number $i$, both had at least $i - 1$ children. The child may have lost one since, but not two, or it would have been cut off. So it still has at least $i - 2$.' },
    { text: 'Let $s_d$ be the smallest possible size of a tree whose root has $d$ children. Adding up the children gives Fibonacci numbers:', tex: ['s_d \\ge 2 + \\sum_{i=2}^{d} s_{i-2} \\quad\\Rightarrow\\quad s_d \\ge F_{d+2} \\ge \\varphi^d, \\quad \\varphi \\approx 1.618'] },
    { text: 'A tree can’t have more than $n$ keys, so $\\varphi^D \\le n$.', tex: ['D \\le \\log_\\varphi n = O(\\log n)'] },
    { text: 'So on average over many operations, taking out the minimum costs:', tex: ['T(n) = O(\\log n) \\text{ amortized}'], mark: 'answer' },
  ],
}

export const fibonacciDecrease: Cost = {
  given: 'The call cuts off $c$ nodes: the lowered one, and $c - 1$ marked ones above it. The savings are the same as for extract min: $\\Phi = r + 2m$, with $r$ roots and $m$ marked nodes.',
  lines: [
    { does: 'Lower the key', code: 'x.key = key; compare with its parent', runs: '1', why: 'The caller has a pointer to the node, so nothing is searched.' },
    { does: 'Cut', code: 'cut(x)', runs: 'c', why: 'Each cut changes a few pointers.' },
    { does: 'Mark the last parent', code: 'p.marked = true', runs: '\\le 1', why: 'The chain ends at the first parent without a mark.' },
  ],
  sum: [
    { text: 'In the right unit of time, one call takes at most:', tex: ['c + 1'] },
    { text: 'Every cut adds a root. All but the first one remove a mark, and at most one new mark is added.', tex: ['\\Delta \\Phi \\le c + 2\\bigl(-(c - 1) + 1\\bigr) = 4 - c'] },
    { text: 'The savings pay for however long the chain was.', tex: ['(c + 1) + (4 - c) = 5'] },
    { text: 'So on average over many operations, lowering a key costs:', tex: ['T(n) = \\Theta(1) \\text{ amortized}'], mark: 'answer' },
    { text: 'That is why each mark is worth two units: one pays for the cut, the other for the new root.' },
  ],
}
