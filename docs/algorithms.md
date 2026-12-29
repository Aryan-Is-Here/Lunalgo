# Algorithm and visualizer spec

## Step engine

Each algorithm is a pure function from a valid input to a list of complete frames. Going back is showing the previous frame, so nothing is ever undone.

A frame holds:

- `state`: everything the view needs to draw, including what is active, compared, settled or pruned
- `vars`: variable names and values to list beside the code. Keep the same names in every frame, `null` when not set
- `counts`: running totals, such as comparisons
- `tag`: which code line is running
- `message`: one sentence on what just happened

Rules:

- Frames never share mutable data.
- A frame cap stops runaway inputs. Input limits should make it unreachable.
- Random input always passes the same validation as typed input.

**Code sync:** the C++, Java and C sources mark lines with `//@name`. Markers are stripped before display and map a frame's `tag` to a line in each language. Every tag used must exist in all three, and every tag marked must be used. Several lines can share a tag.

**Controls:** Back, Play/Pause, Next, Restart, speed, scrub bar. Keys: left and right arrows, space. Keys must not fire while typing in an input.

## Views

| View | Used by |
|---|---|
| Array (bars, cells, buckets) | Sorting, binary search |
| Tree and forest | Heap sort, merge and quick recursion, Huffman, Trees section, state space trees |
| Graph | Kruskal, Prim, Dijkstra, Bellman-Ford, Floyd-Warshall, TSP, coloring, Hamiltonian cycle |
| Grid | DP tables, Strassen matrices, N-Queens and Sudoku boards |
| Points | QuickHull |
| Intervals | Activity selection, job sequencing |

Built so far, all in `src/views/`:

- `CellRow`: array cells with pointers, sliding values (`arrivals`, `swapped`), and `Span` brackets above them
- `RangeBars`: calls as bars under the array they work on (quick sort, binary search)
- `Disc`: a round tree node (heap)
- `layoutTree`: tidy tree layout (merge sort, recursion trees)
- `layoutGraph` and `GraphDrawing`: places vertices without crossings where it can, then draws edges, arrows, weights and vertex labels. The layout depends only on the graph, so vertices never move between steps
- `useGlide`: moves nodes to their new places over 300ms, for trees that change shape (Trees section). Lines drawn between the returned spots stay attached
- `Table`: a grid with row and column headings (DP tables, distance tables, the item table of a knapsack). `cellBox` gives the box to pass as `target`

`greedy/HeapGraphView.tsx` is the whole drawing for Prim and Dijkstra. Points, intervals, matrices and buckets are drawn in their own algorithm's `View.tsx`. All sit in one SVG pane with wheel, pinch and button zoom, drag to pan, fit, and follow the active item.

**State space tree:** `search()` in `backtracking/search.ts` records the choices of a search, and `SearchView` draws the board on the left and the tree on the right. Active path, solutions, ruled-out and given-up branches differ by more than color. Clicking a choice shows the board at that point and can jump to its step. The layout is the same in every step, so choices never move.

**Trees section:** in the red-black tree every key keeps its own column. The Fibonacci heap shows its roots in the order of their ring. The binomial heap has a column for each order, laid out like a sum of binary numbers. `HeapTrees` draws the trees of both heaps.

## Algorithm page

What it does, use cases, advantages, disadvantages, time and space, visualizer, then the solver button. "Go to visualizer" at the top skips down.

## Adding an algorithm

Copy the shape of `src/algorithms/sorting/merge-sort/`:

1. `steps.ts`: the frames, as a pure function with no UI code.
2. `input.ts`: fields, limits, example, random. A field with `options` becomes a row of buttons that run at once, as in heap sort. `shown` hides a field an option doesn't need, and `adapt` supplies an input when the typed one doesn't fit a new option.
3. The three source files with `//@tag` markers, no line over 72 characters, and no `main`. If options change the code, `code` can be a function of the input, as in quick sort.
4. `View.tsx`: draws one frame inside `ZoomPane`. Pass the cells in play as `target` so the pane can follow them.
5. `index.ts`: page text, costs, legend.
6. `src/solver/links.ts`: its recurrence is there already. If the table below says "Cost", write the loop count beside the others (`costs.ts` for sorting, `greedy-costs.ts`, `dynamic-costs.ts`, `tree-costs.ts`) and link it. A test fails while a finished algorithm has no link.
7. Add `load` to its entry in `catalog.ts`. The pages, links and routes follow from that.
8. Tests: `tests/pages/<section>.test.ts` checks every finished algorithm in the catalog by itself, so a new section only needs that two-line file. Write result checks in `tests/<section>.test.ts`, and add the code samples to `tests/samples/<section>.test.ts`.

## The 31 algorithms

All of them are built.

"Recurrence" opens the solver pre-filled. "Cost" opens a stepped loop count.

| Section | Algorithm | Solver button | Time |
|---|---|---|---|
| Sorting | Merge sort | Recurrence `2T(n/2) + n` | Θ(n log n) |
| | Quick sort, first and last pivot | Recurrence, worst `T(n-1) + n`, best `2T(n/2) + n` | Θ(n²) worst, Θ(n log n) average |
| | Heap sort, six functions as options | Recurrence for `max_heapify`: `T(2n/3) + 1`. Cost for `build_heap` and `heap_sort` | O(log n), Θ(n), O(n log n) |
| | Counting sort | Cost | Θ(n + k) |
| | Radix sort | Cost | Θ(d(n + k)) |
| | Bucket sort | Cost | Θ(n) average, Θ(n²) worst |
| Divide and Conquer | QuickHull | Recurrence, worst `T(n-1) + n`, balanced `2T(n/2) + n` | O(n²) worst |
| | Binary search, both forms | Recurrence `T(n/2) + 1` | O(log n) |
| | Strassen | Recurrence `7T(n/2) + n^2` | Θ(n^2.81) |
| Greedy | Activity selection | Cost | O(n log n) |
| | Fractional knapsack | Cost | O(n log n) |
| | Huffman coding | Cost | O(n log n) |
| | Job sequencing, simple slot scan | Cost | O(n²) |
| | Kruskal | Cost | O(E log E) |
| | Prim, binary heap | Cost | O(E log V) |
| | Dijkstra, binary heap | Cost | O((V + E) log V) |
| | Bellman-Ford | Cost | O(VE) |
| Dynamic Programming | 0/1 knapsack | Cost | Θ(nW) |
| | LCS | Cost | Θ(mn) |
| | Matrix chain | Cost | Θ(n³) |
| | Floyd-Warshall | Cost | Θ(V³) |
| | Travelling salesman, Held-Karp | Cost | Θ(n² 2ⁿ) |
| Backtracking | N-Queens | Recurrence, upper bound `nT(n-1) + n^2` | O(n!) |
| | Sudoku, m empty cells | Recurrence, upper bound `9T(n-1) + 1`, n = empty cells | O(9^m) |
| | Subset sum | Recurrence `2T(n-1) + 1` | O(2ⁿ) |
| | Graph coloring, m colors | Recurrence for m = 3: `3T(n-1) + n` | O(m^V), times checking |
| | Hamiltonian cycle | Recurrence, upper bound `(n-1)T(n-1) + n` | O(n!) |
| Trees | Red-black tree | Cost: height at most 2 log(n + 1) | O(log n) |
| | B-tree, minimum degree t | Cost: height at most log_t((n + 1)/2) | O(t log_t n) |
| | Fibonacci heap | Cost: amortized, potential method | O(1) insert and decrease-key, O(log n) extract-min |
| | Binomial heap | Cost: at most ⌊log n⌋ + 1 trees | O(log n) |

Check each entry against a textbook when it is built.

**Graph input** is typed as `A-B 4` for an edge or `A>B 4` for a directed one. `graphInput` in `src/algorithms/graph.ts` takes the rules (directed or not, weight range, size limits, and `check` for anything else, such as being connected) and supplies parsing and messages. `weighted: false` is for edges without weights. `startInput` adds a start vertex. `randomGraph` and `randomDirected` make examples.

**Input limits:** arrays 12 items; graphs 7 vertices; DP tables about 10 by 12; N-Queens 7; TSP 5 cities; Hamiltonian cycle 7; subset sum 7 items; Strassen 2×2 and 4×4; Sudoku 4×4 by default, 9×9 as an option; red-black tree and both heaps 12 keys; B-tree 16. A 9×9 Sudoku has a large tree, so its pane starts zoomed in and follows the current choice.

## Tests for every algorithm

- Final result against an independent simple answer on fixed and random inputs: sorted order, brute-force optimum on small cases, structure rules after every tree or heap operation.
- Every tag exists in all three sources, and the sources compile and give the same result.
- Bad input gives a message, never a crash.
