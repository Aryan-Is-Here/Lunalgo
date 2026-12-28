import type { Cost } from './costs'

export const knapsack: Cost = {
  given: 'There are $n$ items, and the bag holds $W$ kilos. Weights are whole numbers.',
  lines: [
    { does: 'Fill row 0', code: 'for c = 0 to W: best[0][c] = 0', runs: 'W + 1', why: 'Without items, every bag is worth nothing.' },
    { does: 'Go through the items', code: 'for i = 1 to n', runs: 'n', why: 'One row for each item.' },
    { does: 'Fill the row', code: 'for c = 0 to W: compare with and without item i', runs: 'n(W + 1)', why: 'Each of the $n$ rows has $W + 1$ cells. A cell takes two lookups and one comparison.' },
    { does: 'Walk back', code: 'for i = n down to 1: was item i packed?', runs: 'n', why: 'One step up for each item.' },
  ],
  sum: [
    { text: 'Every line costs a constant each time it runs, so add them up.', tex: ['(W + 1) + n + n(W + 1) + n = nW + W + 3n + 1'] },
    { text: 'The product outweighs the rest, so the running time is:', tex: ['T(n, W) = \\Theta(nW)'], mark: 'answer' },
    { text: 'This looks polynomial, but it isn’t in the usual sense. Writing $W$ down takes only about $\\log W$ digits, so one more digit makes the table ten times as wide. Such running times are called pseudo-polynomial.' },
  ],
}

export const lcs: Cost = {
  given: 'The words have $m$ and $n$ letters.',
  lines: [
    { does: 'Fill the edges', code: 'length[i][0] = 0; length[0][j] = 0', runs: 'm + n + 1', why: 'With no letters on one side, nothing is shared.' },
    { does: 'Compare all pairs', code: 'for i = 1 to m: for j = 1 to n: compare a[i] and b[j]', runs: 'm \\cdot n', why: 'The loop over $j$ is inside the loop over $i$, so multiply.' },
    { does: 'Fill the cell', code: 'length[i][j] = diagonal + 1, or max(up, left)', runs: 'm \\cdot n', why: 'One or two lookups, whether the letters match or not.' },
    { does: 'Walk back', code: 'while i > 0 and j > 0: go up, left or both', runs: '\\le m + n', why: 'Every step makes $i$ or $j$ smaller.' },
  ],
  sum: [
    { text: 'Add the lines up.', tex: ['(m + n + 1) + 2mn + (m + n)'] },
    { text: 'The products outweigh the rest, so the running time is:', tex: ['T(m, n) = \\Theta(mn)'], mark: 'answer' },
    { text: 'The table is what makes this fast. Without it, two calls for every mismatch would work out the same answers again and again, and the number of calls would grow exponentially.' },
  ],
}

export const matrixChain: Cost = {
  given: 'There are $n$ matrices. A chain of length $L$ can start at $n - L + 1$ places, and can be cut in $L - 1$ places.',
  lines: [
    { does: 'Go through the lengths', code: 'for L = 2 to n', runs: 'n - 1', why: 'Short chains first, so longer ones can look them up.' },
    { does: 'Pick a start', code: 'for i = 1 to n-L+1', runs: '\\sum_{L=2}^{n} (n - L + 1)', why: 'Longer chains have fewer places to start.' },
    { does: 'Try every cut', code: 'for k = i to j-1: compare cost', runs: '\\sum_{L=2}^{n} (n - L + 1)(L - 1)', why: 'Two lookups, two multiplications and a comparison for each cut.' },
  ],
  sum: [
    { text: 'The innermost line decides. Write $m = L - 1$ to make its sum simpler.', tex: ['\\sum_{m=1}^{n-1} (n - m)\\,m = n \\sum_{m=1}^{n-1} m - \\sum_{m=1}^{n-1} m^2'] },
    { text: 'Both sums have well-known formulas.', tex: ['n \\cdot \\frac{n(n-1)}{2} - \\frac{(n-1)n(2n-1)}{6}'] },
    { text: 'Together they give:', tex: ['\\frac{n(n-1)(n+1)}{6} = \\frac{n^3 - n}{6}'] },
    { text: 'So the running time is:', tex: ['T(n) = \\Theta(n^3)'], mark: 'answer' },
    { text: 'For 6 matrices that is 35 cuts to try, which is what the counter in the visualizer reaches.' },
  ],
}

export const floydWarshall: Cost = {
  given: 'The graph has $V$ vertices. How many edges it has makes no difference to the bound.',
  lines: [
    { does: 'Pick a stop', code: 'for k = 0 to V-1', runs: 'V', why: 'Every vertex gets one round in which ways may pass through it.' },
    { does: 'Pick a start', code: 'for i = 0 to V-1', runs: 'V^2', why: 'All $V$ rows, in each of the $V$ rounds.' },
    { does: 'Pick a goal', code: 'for j = 0 to V-1: compare d[i][k] + d[k][j] with d[i][j]', runs: 'V^3', why: 'All $V$ columns for each row in each round. One sum and one comparison.' },
  ],
  sum: [
    { text: 'Add the three loops.', tex: ['V + V^2 + V^3'] },
    { text: 'The innermost one outweighs the others, so the running time is:', tex: ['T(V) = \\Theta(V^3)'], mark: 'answer' },
    { text: 'Rows without a way to $k$ are skipped, which helps while the table is still full of $\\infty$. In a graph where everything can be reached, nothing is skipped.' },
  ],
}

export const heldKarp: Cost = {
  given: 'There are $n$ cities, and the trip starts in the first. A set always contains that city and any of the other $n - 1$, so there are $2^{n-1}$ sets.',
  lines: [
    { does: 'Clear the table', code: 'best[S][j] = infinity', runs: 'n\\,2^n', why: 'The table has room for every set of cities, and $n$ places to end in.' },
    { does: 'Go through the sets', code: 'for each set S with city 0', runs: '2^{n-1} - 1', why: 'Smaller numbers first, so every part of a set comes before the set itself. The set with only the first city is given.' },
    { does: 'Pick where it ends', code: 'for each j in S', runs: '(n - 1)\\,2^{n-2}', why: 'Each of the other $n - 1$ cities is in half of the sets.' },
    { does: 'Pick the city before', code: 'for i = 0 to n-1: compare best[S - j][i] + d[i][j]', runs: 'n(n - 1)\\,2^{n-2}', why: 'One lookup, one sum and one comparison for each.' },
    { does: 'Close the tour', code: 'for each j: add the way home', runs: 'n - 1', why: 'The best of them is the answer.' },
  ],
  sum: [
    { text: 'The innermost loop decides.', tex: ['n(n - 1)\\,2^{n-2} = \\frac{n^2 - n}{4} \\cdot 2^n'] },
    { text: 'The constant factor and the smaller term drop out, so the running time is:', tex: ['T(n) = \\Theta(n^2\\,2^n)'], mark: 'answer' },
    { text: 'That is still exponential, but compare it with trying all $(n - 1)!$ orders. For 20 cities, $n^2\\,2^n$ is about $4 \\cdot 10^8$, while $19!$ is about $10^{17}$.' },
  ],
}
