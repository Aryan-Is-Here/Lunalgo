import type { StartInput } from '../../src/algorithms/graph'
import { input as activityInput } from '../../src/algorithms/greedy/activity-selection/input'
import { activityFrames } from '../../src/algorithms/greedy/activity-selection/steps'
import { input as bellmanInput } from '../../src/algorithms/greedy/bellman-ford/input'
import { bellmanFordFrames } from '../../src/algorithms/greedy/bellman-ford/steps'
import { input as dijkstraInput } from '../../src/algorithms/greedy/dijkstra/input'
import { dijkstraFrames } from '../../src/algorithms/greedy/dijkstra/steps'
import { input as fractionalInput } from '../../src/algorithms/greedy/fractional-knapsack/input'
import { fractionalFrames } from '../../src/algorithms/greedy/fractional-knapsack/steps'
import { countSymbols, input as huffmanInput } from '../../src/algorithms/greedy/huffman-coding/input'
import { huffmanFrames } from '../../src/algorithms/greedy/huffman-coding/steps'
import { input as jobInput } from '../../src/algorithms/greedy/job-sequencing/input'
import { jobFrames } from '../../src/algorithms/greedy/job-sequencing/steps'
import { input as kruskalInput } from '../../src/algorithms/greedy/kruskal/input'
import { kruskalFrames } from '../../src/algorithms/greedy/kruskal/steps'
import { input as primInput } from '../../src/algorithms/greedy/prim/input'
import { primFrames } from '../../src/algorithms/greedy/prim/steps'
import type { InputSpec } from '../../src/engine/types'
import { checkSamples } from '../compile'

const some = <Input>(spec: InputSpec<Input>, count = 80) => [spec.initial, ...Array.from({ length: count }, () => spec.random())]
const folder = (id: string) => `src/algorithms/greedy/${id}`

const activities = some(activityInput)
const bags = some(fractionalInput)
const texts = some(huffmanInput)
const jobs = some(jobInput)
const trees = some(kruskalInput)
const prims = some(primInput).map((graph, i) => ({ ...graph, start: i % graph.n }))
const roads = some(dijkstraInput).map((graph, i) => ({ ...graph, start: i % graph.n }))
const loops = some(bellmanInput, 150)

// A line is the number of vertices, the start, then u, v and w of every edge.
const line = ({ n, start, edges }: StartInput) => [n, start, ...edges.flatMap(({ u, v, w }) => [u, v, w])]
const FAR = 9999
/** Builds neighbor lists in the order of the edges. C adds to the front, so it goes backward. */
const lists = (directed: boolean) => ({
  cpp: `int n = v[0]; vector<vector<Edge>> graph(n); for (size_t i = 2; i < v.size(); i += 3) { graph[v[i]].push_back({v[i + 1], v[i + 2]}); ${directed ? '' : 'graph[v[i + 1]].push_back({v[i], v[i + 2]});'} }`,
  java: `int n = v[0]; List<List<Edge>> graph = new ArrayList<>(); for (int i = 0; i < n; i++) graph.add(new ArrayList<>()); for (int i = 2; i < v.length; i += 3) { graph.get(v[i]).add(new Edge(v[i + 1], v[i + 2])); ${directed ? '' : 'graph.get(v[i + 1]).add(new Edge(v[i], v[i + 2]));'} }`,
  c: `int n = v[0], made = 0, edges = (size - 2) / 3; Edge pool[128], *graph[16] = {0}; for (int i = size - 3; i >= 2; i -= 3) { pool[made] = (Edge){v[i + 1], v[i + 2], graph[v[i]]}; graph[v[i]] = &pool[made++]; ${directed ? '' : 'pool[made] = (Edge){v[i], v[i + 2], graph[v[i + 1]]}; graph[v[i + 1]] = &pool[made++];'} }`,
})

checkSamples([
  {
    // Activities that finish together can trade places, so compare finish times.
    name: 'activity selection',
    folder: folder('activity-selection'),
    files: { cpp: 'activity_selection.cpp', java: 'ActivitySelection.java', c: 'activity_selection.c' },
    body: {
      cpp: 'vector<Activity> a; for (size_t i = 0; i < v.size(); i += 2) a.push_back({v[i], v[i + 1]}); for (Activity x : selectActivities(a)) out.push_back(x.finish);',
      java: 'List<Activity> a = new ArrayList<>(); for (int i = 0; i < v.length; i += 2) a.add(new Activity(v[i], v[i + 1])); for (Activity x : ActivitySelection.selectActivities(a)) out.add(x.finish());',
      c: 'Activity a[64], chosen[64]; for (int i = 0; i < size; i += 2) a[i / 2] = (Activity){v[i], v[i + 1]}; int n = selectActivities(a, size / 2, chosen); for (int i = 0; i < n; i++) out[m++] = chosen[i].finish;',
    },
    cases: activities.map((list) => list.flatMap(({ start, finish }) => [start, finish])),
    expected: activities.map((list) => {
      const { rows, chosen } = activityFrames(list).at(-1)!.state
      return rows.filter((row) => chosen.includes(row.name)).map((row) => row.finish)
    }),
  },
  {
    // Thousandths, cut off at a place no fraction here comes close to.
    name: 'fractional knapsack',
    folder: folder('fractional-knapsack'),
    files: { cpp: 'fractional_knapsack.cpp', java: 'FractionalKnapsack.java', c: 'fractional_knapsack.c' },
    body: {
      cpp: 'vector<Item> items; for (size_t i = 1; i < v.size(); i += 2) items.push_back({(double)v[i], (double)v[i + 1]}); out.push_back((int)(fractionalKnapsack(items, v[0]) * 1000 + 0.26));',
      java: 'List<Item> items = new ArrayList<>(); for (int i = 1; i < v.length; i += 2) items.add(new Item(v[i], v[i + 1])); out.add((int) (FractionalKnapsack.fractionalKnapsack(items, v[0]) * 1000 + 0.26));',
      c: 'Item items[64]; int n = 0; for (int i = 1; i < size; i += 2) items[n++] = (Item){v[i], v[i + 1]}; out[m++] = (int)(fractionalKnapsack(items, n, v[0]) * 1000 + 0.26);',
    },
    cases: bags.map(({ items, capacity }) => [capacity, ...items.flatMap(({ value, weight }) => [value, weight])]),
    expected: bags.map((bag) => {
      const { packed, items } = fractionalFrames(bag).at(-1)!.state
      const total = packed.reduce((sum, { name, take }) => { const item = items.find((x) => x.name === name)!; return sum + (item.value * take) / item.weight }, 0)
      return [Math.floor(total * 1000 + 0.26)]
    }),
  },
  {
    // Equal counts can swap codes, so compare the number of bits.
    name: 'Huffman',
    folder: folder('huffman-coding'),
    files: { cpp: 'huffman.cpp', java: 'Huffman.java', c: 'huffman.c' },
    body: {
      cpp: 'map<char, int> counts; for (size_t i = 0; i < v.size(); i++) counts[\'a\' + i] = v[i]; int bits = 0; for (auto& [symbol, code] : huffman(counts)) bits += counts[symbol] * code.size(); out.push_back(bits);',
      java: 'Map<Character, Integer> counts = new TreeMap<>(); for (int i = 0; i < v.length; i++) counts.put((char) (\'a\' + i), v[i]); int bits = 0; for (var e : Huffman.huffman(counts).entrySet()) bits += counts.get(e.getKey()) * e.getValue().length(); out.add(bits);',
      c: 'char symbols[32]; static char codes[128][128]; for (int i = 0; i < size; i++) symbols[i] = \'a\' + i; huffman(symbols, v, size, codes); int bits = 0; for (int i = 0; i < size; i++) bits += v[i] * (int)strlen(codes[(int)symbols[i]]); out[m++] = bits;',
    },
    cases: texts.map(({ text }) => countSymbols(text).map(({ count }) => count)),
    expected: texts.map((value) => {
      const { symbols, codes } = huffmanFrames(value).at(-1)!.state
      return [symbols.reduce((bits, { symbol, count }) => bits + count * codes[symbol].length, 0)]
    }),
  },
  {
    // Equal profits can trade places, so compare the total.
    name: 'job sequencing',
    folder: folder('job-sequencing'),
    files: { cpp: 'job_sequencing.cpp', java: 'JobSequencing.java', c: 'job_sequencing.c' },
    body: {
      cpp: 'vector<Job> jobs; for (int i = 0; i < (int)v.size(); i += 2) jobs.push_back({i, v[i], v[i + 1]}); int total = 0; for (int id : jobSequencing(jobs)) if (id >= 0) total += v[id]; out.push_back(total);',
      java: 'List<Job> jobs = new ArrayList<>(); for (int i = 0; i < v.length; i += 2) jobs.add(new Job(i, v[i], v[i + 1])); int total = 0; for (int id : JobSequencing.jobSequencing(jobs)) if (id >= 0) total += v[id]; out.add(total);',
      c: 'Job jobs[64]; int slot[65], total = 0; for (int i = 0; i < size; i += 2) jobs[i / 2] = (Job){i, v[i], v[i + 1]}; jobSequencing(jobs, size / 2, slot); for (int t = 1; t <= size / 2; t++) if (slot[t] >= 0) total += v[slot[t]]; out[m++] = total;',
    },
    cases: jobs.map((list) => list.flatMap(({ profit, deadline }) => [profit, deadline])),
    expected: jobs.map((list) => [jobFrames(list).at(-1)!.vars.profit as number]),
  },
  {
    // Every minimum spanning tree has the same weights in it.
    name: 'Kruskal',
    folder: folder('kruskal'),
    files: { cpp: 'kruskal.cpp', java: 'Kruskal.java', c: 'kruskal.c' },
    body: {
      cpp: 'vector<Edge> edges; for (size_t i = 2; i < v.size(); i += 3) edges.push_back({v[i], v[i + 1], v[i + 2]}); for (Edge e : kruskal(v[0], edges)) out.push_back(e.w);',
      java: 'List<Edge> edges = new ArrayList<>(); for (int i = 2; i < v.length; i += 3) edges.add(new Edge(v[i], v[i + 1], v[i + 2])); for (Edge e : Kruskal.kruskal(v[0], edges)) out.add(e.w());',
      c: 'Edge edges[64], tree[64]; int count = 0; for (int i = 2; i < size; i += 3) edges[count++] = (Edge){v[i], v[i + 1], v[i + 2]}; int n = kruskal(v[0], edges, count, tree); for (int i = 0; i < n; i++) out[m++] = tree[i].w;',
    },
    cases: trees.map((graph) => line({ ...graph, start: 0 })),
    expected: trees.map((graph) => kruskalFrames(graph).at(-1)!.state.chosen.map((i) => graph.edges[i].w)),
  },
  {
    name: 'Prim',
    folder: folder('prim'),
    files: { cpp: 'prim.cpp', java: 'Prim.java', c: 'prim.c' },
    body: {
      cpp: `${lists(false).cpp} out = prim(graph, v[1]);`,
      java: `${lists(false).java} for (int p : Prim.prim(graph, v[1])) out.add(p);`,
      c: `${lists(false).c} prim(graph, n, edges, v[1], out); m = n;`,
    },
    cases: prims.map(line),
    expected: prims.map((graph) => primFrames(graph).at(-1)!.state.via.map((i, v) => (i === null ? -1 : graph.edges[i].u + graph.edges[i].v - v))),
  },
  {
    name: 'Dijkstra',
    folder: folder('dijkstra'),
    files: { cpp: 'dijkstra.cpp', java: 'Dijkstra.java', c: 'dijkstra.c' },
    body: {
      cpp: `${lists(true).cpp} vector<int> from; for (int d : dijkstra(graph, v[1], from)) out.push_back(d == INT_MAX ? ${FAR} : d); for (int u : from) out.push_back(u);`,
      java: `${lists(true).java} int[] from = new int[n]; for (int d : Dijkstra.dijkstra(graph, v[1], from)) out.add(d == Integer.MAX_VALUE ? ${FAR} : d); for (int u : from) out.add(u);`,
      c: `${lists(true).c} int dist[16], from[16]; dijkstra(graph, n, edges, v[1], dist, from); for (int i = 0; i < n; i++) out[m++] = dist[i] == INT_MAX ? ${FAR} : dist[i]; for (int i = 0; i < n; i++) out[m++] = from[i];`,
    },
    cases: roads.map(line),
    expected: roads.map((graph) => {
      const { best, via } = dijkstraFrames(graph).at(-1)!.state
      return [...best.map((d) => d ?? FAR), ...via.map((i) => (i === null ? -1 : graph.edges[i].u))]
    }),
  },
  {
    // Whether there is no negative cycle, and the distances if so.
    name: 'Bellman-Ford',
    folder: folder('bellman-ford'),
    files: { cpp: 'bellman_ford.cpp', java: 'BellmanFord.java', c: 'bellman_ford.c' },
    body: {
      cpp: `vector<Edge> edges; for (size_t i = 2; i < v.size(); i += 3) edges.push_back({v[i], v[i + 1], v[i + 2]}); vector<int> dist; bool ok = bellmanFord(v[0], edges, v[1], dist); out.push_back(ok); if (ok) for (int d : dist) out.push_back(d == INF ? ${FAR} : d);`,
      java: `List<Edge> edges = new ArrayList<>(); for (int i = 2; i < v.length; i += 3) edges.add(new Edge(v[i], v[i + 1], v[i + 2])); int[] dist = new int[v[0]]; boolean ok = BellmanFord.bellmanFord(edges, v[1], dist); out.add(ok ? 1 : 0); if (ok) for (int d : dist) out.add(d == BellmanFord.INF ? ${FAR} : d);`,
      c: `Edge edges[64]; int count = 0, dist[16]; for (int i = 2; i < size; i += 3) edges[count++] = (Edge){v[i], v[i + 1], v[i + 2]}; bool ok = bellmanFord(v[0], edges, count, v[1], dist); out[m++] = ok; if (ok) for (int i = 0; i < v[0]; i++) out[m++] = dist[i] == INF ? ${FAR} : dist[i];`,
    },
    cases: loops.map(line),
    expected: loops.map((graph) => {
      const { history, cycle } = bellmanFordFrames(graph).at(-1)!.state
      return cycle.length ? [0] : [1, ...history.at(-1)!.map((d) => d ?? FAR)]
    }),
  },
])
