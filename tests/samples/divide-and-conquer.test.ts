import { input as searchInput, type SearchInput } from '../../src/algorithms/divide-and-conquer/binary-search/input'
import { input as hullInput } from '../../src/algorithms/divide-and-conquer/convex-hull/input'
import { quickHullFrames } from '../../src/algorithms/divide-and-conquer/convex-hull/steps'
import { input as strassenInput } from '../../src/algorithms/divide-and-conquer/strassen/input'
import { strassenFrames } from '../../src/algorithms/divide-and-conquer/strassen/steps'
import { checkSamples, type Sample } from '../compile'

// A line is the target, then the sorted list.
const searches = [
  searchInput.initial, { ...searchInput.initial, target: -5 }, { ...searchInput.initial, target: 500 }, { ...searchInput.initial, numbers: [7], target: 7 },
  ...Array.from({ length: 80 }, () => searchInput.random()),
]
const search = (form: SearchInput['form'], suffix: string, call: Sample['body']): Sample => ({
  name: `binary search, ${form}`,
  folder: 'src/algorithms/divide-and-conquer/binary-search',
  files: { cpp: `binary_search_${form}.cpp`, java: `BinarySearch${suffix}.java`, c: `binary_search_${form}.c` },
  body: call,
  cases: searches.map(({ numbers, target }) => [target, ...numbers]),
  expected: searches.map(({ numbers, target }) => [numbers.indexOf(target)]),
})

// A line is one point after another.
const hulls = [hullInput.initial, [{ x: 0, y: 0 }, { x: 2, y: 2 }, { x: 4, y: 4 }], ...Array.from({ length: 80 }, () => hullInput.random())]
const flat = (points: { x: number; y: number }[]) => points.flatMap(({ x, y }) => [x, y])

// A line is the size, then A and B row by row.
const products = [strassenInput.initial, ...Array.from({ length: 60 }, () => strassenInput.random())]

checkSamples([
  search('recursive', 'Recursive', {
    cpp: 'vector<int> a(v.begin() + 1, v.end()); out.push_back(binarySearch(a, 0, (int)a.size() - 1, v[0]));',
    java: 'out.add(BinarySearch.binarySearch(Arrays.copyOfRange(v, 1, v.length), 0, v.length - 2, v[0]));',
    c: 'out[m++] = binarySearch(v + 1, 0, size - 2, v[0]);',
  }),
  search('iterative', 'Iterative', {
    cpp: 'vector<int> a(v.begin() + 1, v.end()); out.push_back(binarySearch(a, v[0]));',
    java: 'out.add(BinarySearch.binarySearch(Arrays.copyOfRange(v, 1, v.length), v[0]));',
    c: 'out[m++] = binarySearch(v + 1, size - 1, v[0]);',
  }),
  {
    name: 'QuickHull',
    folder: 'src/algorithms/divide-and-conquer/convex-hull',
    files: { cpp: 'quick_hull.cpp', java: 'QuickHull.java', c: 'quick_hull.c' },
    body: {
      cpp: 'vector<Point> points; for (size_t i = 0; i < v.size(); i += 2) points.push_back({v[i], v[i + 1]}); for (Point p : quickHull(points)) { out.push_back(p.x); out.push_back(p.y); }',
      java: 'List<Point> points = new ArrayList<>(); for (int i = 0; i < v.length; i += 2) points.add(new Point(v[i], v[i + 1])); for (Point p : QuickHull.quickHull(points)) { out.add(p.x()); out.add(p.y()); }',
      c: 'Point points[64], hull[64]; for (int i = 0; i < size; i += 2) points[i / 2] = (Point){v[i], v[i + 1]}; int n = quickHull(points, size / 2, hull); for (int i = 0; i < n; i++) { out[m++] = hull[i].x; out[m++] = hull[i].y; }',
    },
    cases: hulls.map(flat),
    expected: hulls.map((points) => {
      const { state } = quickHullFrames(points).at(-1)!
      return flat(state.corners.map((i) => state.points[i]))
    }),
  },
  {
    name: 'Strassen',
    folder: 'src/algorithms/divide-and-conquer/strassen',
    files: { cpp: 'strassen.cpp', java: 'Strassen.java', c: 'strassen.c' },
    body: {
      cpp: 'int n = v[0]; Matrix A(n, vector<int>(n)), B = A; for (int i = 0; i < n * n; i++) { A[i / n][i % n] = v[1 + i]; B[i / n][i % n] = v[1 + n * n + i]; } for (auto& row : strassen(A, B)) for (int x : row) out.push_back(x);',
      java: 'int n = v[0]; int[][] A = new int[n][n], B = new int[n][n]; for (int i = 0; i < n * n; i++) { A[i / n][i % n] = v[1 + i]; B[i / n][i % n] = v[1 + n * n + i]; } for (int[] row : Strassen.strassen(A, B)) for (int x : row) out.add(x);',
      c: 'int n = v[0]; Matrix A = {n}, B = {n}; for (int i = 0; i < n * n; i++) { A.v[i / n][i % n] = v[1 + i]; B.v[i / n][i % n] = v[1 + n * n + i]; } Matrix C = strassen(A, B); for (int i = 0; i < n * n; i++) out[m++] = C.v[i / n][i % n];',
    },
    cases: products.map(({ size, A, B }) => [size, ...A.flat(), ...B.flat()]),
    expected: products.map((value) => (strassenFrames(value).at(-1)!.state.panels[0].C as number[][]).flat()),
  },
])
