import type { Cost } from './costs'

export const activitySelection: Cost = {
  given: 'There are $n$ activities, each with a start and a finish time.',
  lines: [
    { does: 'Sort', code: 'sort by finish time', runs: '1', why: 'One call to a good sorting algorithm. It costs $\\Theta(n \\log n)$, not a constant.' },
    { does: 'Compare', code: 'for each x: if x.start >= last', runs: 'n', why: 'Every activity is looked at once, and never again.' },
    { does: 'Choose', code: 'add x; last = x.finish', runs: '\\le n', why: 'Only for the activities that fit.' },
  ],
  sum: [
    { text: 'Add the sorting and the pass over the list.', tex: ['T(n) = \\Theta(n \\log n) + \\Theta(n) + O(n)'] },
    { text: 'The sorting outweighs everything else, so the running time is:', tex: ['T(n) = \\Theta(n \\log n)'], mark: 'answer' },
    { text: 'If the activities arrive sorted by finish time, the first line disappears and $\\Theta(n)$ is left.' },
  ],
}

export const fractionalKnapsack: Cost = {
  given: 'There are $n$ items, each with a value and a weight. What the bag holds doesn’t matter for the running time.',
  lines: [
    { does: 'Sort', code: 'sort by value / weight, best first', runs: '1', why: 'One call to a good sorting algorithm. It costs $\\Theta(n \\log n)$, not a constant.' },
    { does: 'Check the room', code: 'for each x: if room == 0: stop', runs: '\\le n', why: 'The loop ends early once the bag is full.' },
    { does: 'Pack', code: 'take = min(x.weight, room); add it', runs: '\\le n', why: 'A few sums for each item, whether it goes in whole or in part.' },
  ],
  sum: [
    { text: 'Add the sorting and the packing.', tex: ['T(n) = \\Theta(n \\log n) + O(n) + O(n)'] },
    { text: 'The sorting outweighs the packing, so the running time is:', tex: ['T(n) = \\Theta(n \\log n)'], mark: 'answer' },
    { text: 'The 0/1 knapsack can’t cut items, and this shortcut fails there. It takes $\\Theta(nW)$ steps for a bag that holds $W$.' },
  ],
}

export const huffman: Cost = {
  given: 'There are $n$ different symbols, and their counts are known. The heap never holds more than $n$ nodes, so adding to it or taking from it costs $O(\\log n)$.',
  lines: [
    { does: 'Fill the heap', code: 'for each symbol: push a leaf', runs: 'n', why: 'Each push costs at most $O(\\log n)$.' },
    { does: 'Take two nodes', code: 'a = pop(); b = pop()', runs: 'n - 1', why: 'Every join leaves one node less, so it takes $n - 1$ joins to get from $n$ nodes to 1.' },
    { does: 'Join them', code: 'push(node with a and b)', runs: 'n - 1', why: 'One push for each join.' },
    { does: 'Read off the codes', code: 'walk the tree', runs: '2n - 1', why: 'The finished tree has $n$ leaves and $n - 1$ inner nodes. The walk visits each once.' },
  ],
  sum: [
    { text: 'Count the heap operations: $n$ to fill it, and three for each join.', tex: ['n + 3(n - 1) = 4n - 3'] },
    { text: 'Each costs $O(\\log n)$. The walk adds a constant per node.', tex: ['T(n) = (4n - 3) \\cdot O(\\log n) + \\Theta(n)'] },
    { text: 'So the running time is:', tex: ['T(n) = O(n \\log n)'], mark: 'answer' },
    { text: 'Counting the symbols comes first and takes one step for each character of the text.' },
  ],
}

export const jobSequencing: Cost = {
  given: 'There are $n$ jobs and at most $n$ useful slots, because $n$ jobs never need more.',
  lines: [
    { does: 'Sort', code: 'sort by profit, highest first', runs: '1', why: 'One call to a good sorting algorithm. It costs $\\Theta(n \\log n)$, not a constant.' },
    { does: 'Clear the slots', code: 'slot[0..n] = free', runs: 'n + 1', why: 'One entry for each slot, and one that is not used.' },
    { does: 'Look for a free slot', code: 'for each job: for t = min(n, deadline) down to 1', runs: '\\le 0 + 1 + \\cdots + (n-1) + n', why: 'Before job number $i$, at most $i - 1$ slots are taken. So it walks past at most that many, then finds a free one or runs out.' },
    { does: 'Place the job', code: 'slot[t] = job', runs: '\\le n', why: 'At most once for each job.' },
  ],
  sum: [
    { text: 'The walks add up to a familiar sum.', tex: ['\\sum_{i=1}^{n} (i - 1) + n = \\frac{n(n-1)}{2} + n = \\frac{n(n+1)}{2}'] },
    { text: 'Add the rest. The walks outweigh the sorting.', tex: ['T(n) = \\Theta(n \\log n) + \\Theta(n) + O(n^2)'] },
    { text: 'So the running time is:', tex: ['T(n) = O(n^2)'], mark: 'answer' },
    { text: 'It really gets that slow when every deadline is $n$. Union-find can jump straight to the next free slot, which brings the total down to $O(n \\log n)$.' },
  ],
}

export const kruskal: Cost = {
  given: 'The graph has $V$ vertices and $E$ edges. The smaller group always goes under the larger one, so a vertex gets one level deeper only when its group at least doubles. Groups have at most $V$ vertices, so no climb is longer than $\\log V$.',
  lines: [
    { does: 'Sort the edges', code: 'sort by weight', runs: '1', why: 'One call to a good sorting algorithm. It costs $O(E \\log E)$, not a constant.' },
    { does: 'Make the groups', code: 'for each vertex v: parent[v] = v', runs: 'V', why: 'Every vertex starts alone.' },
    { does: 'Find both groups', code: 'for each edge: a = find(u); b = find(v)', runs: '2E', why: 'Two climbs for each edge, each $O(\\log V)$.' },
    { does: 'Join them', code: 'parent[b] = a; size[a] += size[b]', runs: '\\le V - 1', why: 'Every join leaves one group less, and there are only $V$ to begin with.' },
  ],
  sum: [
    { text: 'Multiply each line by what one run of it costs, then add.', tex: ['O(E \\log E) + O(V) + 2E \\cdot O(\\log V) + O(V)'] },
    { text: 'A connected graph has at least $V - 1$ edges, so $V$ is at most $E + 1$. That makes $\\log V$ no larger than about $\\log E$, and the sorting covers the rest.', tex: ['O(E \\log E) + O(E \\log V) + O(V) = O(E \\log E)'] },
    { text: 'So the running time is:', tex: ['T(V, E) = O(E \\log E)'], mark: 'answer' },
    { text: 'A graph has fewer than $V^2$ edges, so $\\log E < 2 \\log V$. That is why some books write $O(E \\log V)$. Both mean the same.' },
  ],
}

export const prim: Cost = {
  given: 'The graph has $V$ vertices and $E$ edges. The heap can hold up to $2E + 1$ entries. Because $E < V^2$, one heap operation costs $O(\\log E) = O(\\log V)$.',
  lines: [
    { does: 'Set the keys', code: 'for each vertex: key = infinity', runs: 'V', why: 'Nothing is known at the start.' },
    { does: 'Take the smallest', code: 'u = pop()', runs: '\\le 2E + 1', why: 'Every entry that goes in comes out once, even outdated ones.' },
    { does: 'Look at the neighbors', code: 'for each edge (u, v): compare w with key[v]', runs: '2E', why: 'Each vertex is added once and then looks at all its edges. Every edge has two ends.' },
    { does: 'Lower a key', code: 'key[v] = w; push(v)', runs: '\\le 2E', why: 'At most once for each look.' },
  ],
  sum: [
    { text: 'Taking out and putting in cost $O(\\log V)$ each. A look costs a constant.', tex: ['O(V) + (2E + 1) \\cdot O(\\log V) + 2E + 2E \\cdot O(\\log V)'] },
    { text: 'A connected graph has at least $V - 1$ edges, so the lone $V$ disappears too. The running time is:', tex: ['T(V, E) = O(E \\log V)'], mark: 'answer' },
    { text: 'When nearly every pair of vertices has an edge, $E$ is about $V^2 / 2$ and this becomes $O(V^2 \\log V)$. A plain array without a heap takes only $\\Theta(V^2)$ then.' },
  ],
}

export const dijkstra: Cost = {
  given: 'The graph has $V$ vertices and $E$ directed edges. The heap can hold up to $E + 1$ entries. Because $E < V^2$, one heap operation costs $O(\\log E) = O(\\log V)$.',
  lines: [
    { does: 'Set the distances', code: 'for each vertex: dist = infinity', runs: 'V', why: 'Nothing is known at the start.' },
    { does: 'Take the closest', code: '(d, u) = pop()', runs: '\\le E + 1', why: 'Every entry that goes in comes out once, even outdated ones.' },
    { does: 'Look at the edges', code: 'for each edge (u, v): compare d + w with dist[v]', runs: '\\le E', why: 'Each vertex is settled once, so each edge is looked at once.' },
    { does: 'Shorten a distance', code: 'dist[v] = d + w; push(v)', runs: '\\le E', why: 'At most once for each look.' },
  ],
  sum: [
    { text: 'Taking out and putting in cost $O(\\log V)$ each. A look costs a constant.', tex: ['O(V) + (E + 1) \\cdot O(\\log V) + E + E \\cdot O(\\log V)'] },
    { text: 'Gather the terms.', tex: ['O(V) + O(E \\log V)'] },
    { text: 'That is within the bound usually given, which also covers versions that put every vertex into the heap at the start:', tex: ['T(V, E) = O((V + E) \\log V)'], mark: 'answer' },
    { text: 'If every vertex can be reached, $E$ is at least $V - 1$ and this is simply $O(E \\log V)$.' },
  ],
}

export const bellmanFord: Cost = {
  given: 'The graph has $V$ vertices and $E$ directed edges. A shortest way never visits a vertex twice, so it has at most $V - 1$ edges.',
  lines: [
    { does: 'Set the distances', code: 'for each vertex: dist = infinity', runs: 'V', why: 'Only the start is known, at distance 0.' },
    { does: 'Start a round', code: 'for round = 1 to V-1', runs: 'V - 1', why: 'Each round gets at least one more edge of every shortest way right. Stopping early only makes this smaller.' },
    { does: 'Check every edge', code: 'for each edge (u, v): compare dist[u] + w with dist[v]', runs: '(V - 1) \\cdot E', why: 'The edge loop is inside the round loop, so multiply.' },
    { does: 'Look for a negative cycle', code: 'for each edge: check once more', runs: 'E', why: 'One extra pass after the last round.' },
  ],
  sum: [
    { text: 'Every line costs a constant each time it runs, so add them up.', tex: ['V + (V - 1) + (V - 1)E + E = VE + 2V - 1'] },
    { text: 'With at least $V - 1$ edges, the product outweighs the rest. In the worst case the running time is:', tex: ['T(V, E) = \\Theta(VE)'], mark: 'answer' },
    { text: 'On a dense graph $E$ is close to $V^2$, which makes this $\\Theta(V^3)$. Dijkstra needs only $O(V^2 \\log V)$ there, but can’t handle negative weights.' },
  ],
}
