import { input as coloringInput } from '../../src/algorithms/backtracking/graph-coloring/input'
import { coloringFrames } from '../../src/algorithms/backtracking/graph-coloring/steps'
import { input as cycleInput } from '../../src/algorithms/backtracking/hamiltonian-cycle/input'
import { cycleFrames } from '../../src/algorithms/backtracking/hamiltonian-cycle/steps'
import { queensFrames } from '../../src/algorithms/backtracking/n-queens/steps'
import { input as subsetInput } from '../../src/algorithms/backtracking/subset-sum/input'
import { subsetFrames } from '../../src/algorithms/backtracking/subset-sum/steps'
import { input as sudokuInput } from '../../src/algorithms/backtracking/sudoku/input'
import { sudokuFrames } from '../../src/algorithms/backtracking/sudoku/steps'
import type { Graph } from '../../src/algorithms/graph'
import type { InputSpec } from '../../src/engine/types'
import { checkSamples } from '../compile'

const some = <Input>(spec: InputSpec<Input>, count = 60) => [spec.initial, ...Array.from({ length: count }, () => spec.random())]
const folder = (id: string) => `src/algorithms/backtracking/${id}`
const matrix = ({ n, edges }: Graph) => {
  const joined = Array<number>(n * n).fill(0)
  for (const { u, v } of edges) joined[u * n + v] = joined[v * n + u] = 1
  return joined
}
const readGraph = {
  cpp: 'int n = v[0]; Graph edge(n, vector<bool>(n)); for (int i = 0; i < n * n; i++) edge[i / n][i % n] = v[2 + i];',
  java: 'int n = v[0]; boolean[][] edge = new boolean[n][n]; for (int i = 0; i < n * n; i++) edge[i / n][i % n] = v[2 + i] == 1;',
  c: 'int n = v[0]; bool edge[n][n]; for (int i = 0; i < n * n; i++) edge[i / n][i % n] = v[2 + i];',
}

const sizes = [1, 2, 3, 4, 5, 6, 7]
// The C test program only holds 128 numbers, so its 9 × 9 grids just fit.
const grids = some(sudokuInput, 30)
const sums = some(subsetInput)
const maps = some(coloringInput)
const nets = some(cycleInput)

checkSamples([
  {
    name: 'N-Queens',
    folder: folder('n-queens'),
    files: { cpp: 'n_queens.cpp', java: 'NQueens.java', c: 'n_queens.c' },
    body: {
      cpp: 'out = queens(v[0]);',
      java: 'for (int x : NQueens.queens(v[0])) out.add(x);',
      c: 'if (size && queens(v[0], out)) m = v[0];',
    },
    cases: sizes.map((n) => [n]),
    expected: sizes.map((n) => queensFrames(n).at(-1)!.state.queen),
  },
  {
    name: 'sudoku',
    folder: folder('sudoku'),
    files: { cpp: 'sudoku.cpp', java: 'Sudoku.java', c: 'sudoku.c' },
    body: {
      cpp: 'int n = v[0]; Grid g(n, vector<int>(n)); for (int i = 0; i < n * n; i++) g[i / n][i % n] = v[1 + i]; solve(g); for (auto& row : g) for (int x : row) out.push_back(x);',
      java: 'int n = v[0]; int[][] g = new int[n][n]; for (int i = 0; i < n * n; i++) g[i / n][i % n] = v[1 + i]; Sudoku.solve(g, 0); for (int[] row : g) for (int x : row) out.add(x);',
      c: 'int n = v[0], g[n][n]; if (!size) return 1; for (int i = 0; i < n * n; i++) g[i / n][i % n] = v[1 + i]; solve(n, g, 0); for (int i = 0; i < n * n; i++) out[m++] = g[i / n][i % n];',
    },
    cases: grids.map(({ size, cells }) => [size, ...[...cells].map(Number)]),
    expected: grids.map((grid) => [...sudokuFrames(grid).at(-1)!.state.cells].map(Number)),
  },
  {
    // Subsets are printed one after another. C prints them itself and returns the count.
    name: 'subset sum',
    folder: folder('subset-sum'),
    files: { cpp: 'subset_sum.cpp', java: 'SubsetSum.java', c: 'subset_sum.c' },
    body: {
      cpp: 'auto found = subsets(List(v.begin() + 1, v.end()), v[0]); for (auto& set : found) for (int x : set) out.push_back(x); out.push_back(found.size());',
      java: 'List<List<Integer>> found = SubsetSum.subsets(Arrays.copyOfRange(v, 1, v.length), v[0]); for (List<Integer> set : found) out.addAll(set); out.add(found.size());',
      c: 'out[m++] = subsets(v + 1, size - 1, v[0]);',
    },
    cases: sums.map(({ numbers, target }) => [target, ...numbers]),
    expected: sums.map((sum) => { const { found } = subsetFrames(sum).at(-1)!.state; return [...found.flat(), found.length] }),
  },
  {
    name: 'graph coloring',
    folder: folder('graph-coloring'),
    files: { cpp: 'graph_coloring.cpp', java: 'GraphColoring.java', c: 'graph_coloring.c' },
    body: {
      cpp: `${readGraph.cpp} out = coloring(edge, v[1]);`,
      java: `${readGraph.java} for (int x : GraphColoring.coloring(edge, v[1])) out.add(x);`,
      c: `${readGraph.c} if (size && coloring(n, edge, v[1], out)) m = n;`,
    },
    cases: maps.map((map) => [map.n, map.colors, ...matrix(map)]),
    expected: maps.map((map) => coloringFrames(map).at(-1)!).map(({ tag, state }) => (tag === 'solved' ? state.color : [])),
  },
  {
    name: 'Hamiltonian cycle',
    folder: folder('hamiltonian-cycle'),
    files: { cpp: 'hamiltonian.cpp', java: 'Hamiltonian.java', c: 'hamiltonian.c' },
    body: {
      cpp: `${readGraph.cpp} out = hamiltonian(edge);`,
      java: `${readGraph.java} for (int x : Hamiltonian.hamiltonian(edge)) out.add(x);`,
      c: `${readGraph.c} if (size && hamiltonian(n, edge, out)) m = n;`,
    },
    cases: nets.map((net) => [net.n, 0, ...matrix(net)]),
    expected: nets.map((net) => cycleFrames(net).at(-1)!.state.path).map((path, i) => (path.length > nets[i].n ? path.slice(0, -1) : [])),
  },
])
