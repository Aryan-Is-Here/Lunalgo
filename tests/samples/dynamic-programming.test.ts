import { input as warshallInput } from '../../src/algorithms/dynamic-programming/floyd-warshall/input'
import { floydWarshallFrames } from '../../src/algorithms/dynamic-programming/floyd-warshall/steps'
import { input as knapsackInput } from '../../src/algorithms/dynamic-programming/knapsack/input'
import { knapsackFrames } from '../../src/algorithms/dynamic-programming/knapsack/steps'
import { input as lcsInput } from '../../src/algorithms/dynamic-programming/longest-common-subsequence/input'
import { lcsFrames } from '../../src/algorithms/dynamic-programming/longest-common-subsequence/steps'
import { input as chainInput } from '../../src/algorithms/dynamic-programming/matrix-chain/input'
import { matrixChainFrames } from '../../src/algorithms/dynamic-programming/matrix-chain/steps'
import { input as tourInput } from '../../src/algorithms/dynamic-programming/travelling-salesman/input'
import { tourFrames } from '../../src/algorithms/dynamic-programming/travelling-salesman/steps'
import type { InputSpec } from '../../src/engine/types'
import { checkSamples } from '../compile'

const some = <Input>(spec: InputSpec<Input>, count = 80) => [spec.initial, ...Array.from({ length: count }, () => spec.random())]
const folder = (id: string) => `src/algorithms/dynamic-programming/${id}`

const bags = some(knapsackInput)
const words = some(lcsInput)
const chains = some(chainInput)
const roads = some(warshallInput)
const tours = some(tourInput)
const FAR = 1000000000
const code = (text: string) => [...text].map((character) => character.charCodeAt(0))

checkSamples([
  {
    name: '0/1 knapsack',
    folder: folder('knapsack'),
    files: { cpp: 'knapsack.cpp', java: 'Knapsack.java', c: 'knapsack.c' },
    body: {
      cpp: 'vector<Item> items; for (size_t i = 1; i < v.size(); i += 2) items.push_back({v[i], v[i + 1]}); out = knapsack(items, v[0]);',
      java: 'List<Item> items = new ArrayList<>(); for (int i = 1; i < v.length; i += 2) items.add(new Item(v[i], v[i + 1])); out = Knapsack.knapsack(items, v[0]);',
      c: 'Item items[64]; int n = 0; for (int i = 1; i < size; i += 2) items[n++] = (Item){v[i], v[i + 1]}; m = knapsack(items, n, v[0], out);',
    },
    cases: bags.map(({ items, capacity }) => [capacity, ...items.flatMap(({ value, weight }) => [value, weight])]),
    expected: bags.map((bag) => knapsackFrames(bag).at(-1)!.state.packed),
  },
  {
    // A line is the length of the first word, then the letters of both.
    name: 'longest common subsequence',
    folder: folder('longest-common-subsequence'),
    files: { cpp: 'lcs.cpp', java: 'Lcs.java', c: 'lcs.c' },
    body: {
      cpp: 'string a(v.begin() + 1, v.begin() + 1 + v[0]), b(v.begin() + 1 + v[0], v.end()); for (char x : lcs(a, b)) out.push_back(x);',
      java: 'String a = new String(v, 1, v[0]), b = new String(v, 1 + v[0], v.length - 1 - v[0]); for (char x : Lcs.lcs(a, b).toCharArray()) out.add((int) x);',
      c: 'char a[32] = {0}, b[32] = {0}, shared[32]; for (int i = 1; i < size; i++) { if (i <= v[0]) a[i - 1] = v[i]; else b[i - 1 - v[0]] = v[i]; } lcs(a, b, shared); for (char *x = shared; *x; x++) out[m++] = *x;',
    },
    cases: words.map(({ a, b }) => [a.length, ...code(a), ...code(b)]),
    expected: words.map((pair) => code(lcsFrames(pair).at(-1)!.state.shared)),
  },
  {
    // The cost, then the cut of every part. C prints its brackets, so only the cuts are compared.
    name: 'matrix chain',
    folder: folder('matrix-chain'),
    files: { cpp: 'matrix_chain.cpp', java: 'MatrixChain.java', c: 'matrix_chain.c' },
    body: {
      cpp: 'Table split; out.push_back(matrixChain(v, split)); int n = v.size() - 1; for (int i = 1; i <= n; i++) for (int j = i + 1; j <= n; j++) out.push_back(split[i][j]); string text = order(split, 1, n); out.push_back(text.size());',
      java: 'int n = v.length - 1; int[][] split = new int[n + 1][n + 1]; out.add(MatrixChain.matrixChain(v, split)); for (int i = 1; i <= n; i++) for (int j = i + 1; j <= n; j++) out.add(split[i][j]); out.add(MatrixChain.order(split, 1, n).length());',
      c: 'int split[MAX][MAX], n = size - 1; out[m++] = matrixChain(v, n, split); for (int i = 1; i <= n; i++) for (int j = i + 1; j <= n; j++) out[m++] = split[i][j]; out[m++] = 5 * n - 3; if (n < 0) order(split, 1, n);',
    },
    cases: chains,
    expected: chains.map((p) => {
      const { cost, split } = matrixChainFrames(p).at(-1)!.state
      const n = p.length - 1
      // Two characters for each of n names, and three for each of n - 1 pairs: ( space ).
      return [cost[1][n]!, ...split.slice(1).flatMap((row, i) => row.slice(i + 2) as number[]), 5 * n - 3]
    }),
  },
  {
    name: 'Floyd-Warshall',
    folder: folder('floyd-warshall'),
    files: { cpp: 'floyd_warshall.cpp', java: 'FloydWarshall.java', c: 'floyd_warshall.c' },
    body: {
      cpp: 'int n = v[0]; vector<vector<int>> d(n, vector<int>(n)); for (int i = 0; i < n * n; i++) d[i / n][i % n] = v[1 + i]; floydWarshall(d); for (auto& row : d) for (int x : row) out.push_back(x);',
      java: 'int n = v[0]; int[][] d = new int[n][n]; for (int i = 0; i < n * n; i++) d[i / n][i % n] = v[1 + i]; FloydWarshall.floydWarshall(d); for (int[] row : d) for (int x : row) out.add(x);',
      c: 'int n = v[0], d[n][n]; for (int i = 0; i < n * n; i++) d[i / n][i % n] = v[1 + i]; floydWarshall(n, d); for (int i = 0; i < n * n; i++) out[m++] = d[i / n][i % n];',
    },
    cases: roads.map((graph) => [graph.n, ...floydWarshallFrames(graph)[0].state.d.flat().map((x) => x ?? FAR)]),
    expected: roads.map((graph) => floydWarshallFrames(graph).at(-1)!.state.d.flat().map((x) => x ?? FAR)),
  },
  {
    // A line is the number of cities, then every distance. The answer is the tour itself.
    name: 'travelling salesman',
    folder: folder('travelling-salesman'),
    files: { cpp: 'held_karp.cpp', java: 'HeldKarp.java', c: 'held_karp.c' },
    body: {
      cpp: 'int n = v[0]; Table d(n, vector<int>(n)); for (int i = 0; i < n * n; i++) d[i / n][i % n] = v[1 + i]; out = shortestTour(d);',
      java: 'int n = v[0]; int[][] d = new int[n][n]; for (int i = 0; i < n * n; i++) d[i / n][i % n] = v[1 + i]; out = HeldKarp.shortestTour(d);',
      c: 'int n = v[0], d[n][n]; for (int i = 0; i < n * n; i++) d[i / n][i % n] = v[1 + i]; shortestTour(n, d, out); m = n - 1;',
    },
    cases: tours.map(({ n, edges }) => {
      const d = Array<number>(n * n).fill(0)
      for (const { u, v, w } of edges) d[u * n + v] = d[v * n + u] = w
      return [n, ...d]
    }),
    expected: tours.map((graph) => tourFrames(graph).at(-1)!.state.way.slice(1, -1).reverse()),
  },
])
