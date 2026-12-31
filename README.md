<div align="center">

# Lunalgo

**See every algorithm, step by step.**

A free, interactive website for the design and analysis of algorithms.<br>
Step through 31 algorithms on your own input, and solve recurrence relations line by line.

### [Open Lunalgo](https://aryan-is-here.github.io/lunalgo/)

[![Test and publish](https://github.com/Aryan-Is-Here/lunalgo/actions/workflows/deploy.yml/badge.svg)](https://github.com/Aryan-Is-Here/lunalgo/actions/workflows/deploy.yml)

[Algorithms](https://aryan-is-here.github.io/lunalgo/algorithms) · [Recurrence solver](https://aryan-is-here.github.io/lunalgo/recurrence-relations) · [Run it locally](#run-it-locally)

<a href="https://aryan-is-here.github.io/lunalgo/"><img src="docs/images/home.webp" width="900" alt="The Lunalgo home page, with the headline Algorithm (step by step) and buttons for the recurrence solver and the algorithms"></a>

</div>

## What it does

### Algorithm visualizers

| | |
|:---:|:---:|
| <a href="https://aryan-is-here.github.io/lunalgo/algorithms/sorting/merge-sort"><img src="docs/images/merge-sort.webp" alt="Merge sort drawn as a tree of calls, beside the C++ code"></a><br>**Merge sort** as a tree of calls | <a href="https://aryan-is-here.github.io/lunalgo/algorithms/backtracking/n-queens"><img src="docs/images/n-queens.webp" alt="N-Queens with the board on the left and its state space tree on the right"></a><br>**N-Queens** with its state space tree |
| <a href="https://aryan-is-here.github.io/lunalgo/algorithms/greedy/dijkstra"><img src="docs/images/dijkstra.webp" alt="Dijkstra on a weighted graph, with the distance table and heap"></a><br>**Dijkstra** with its distances and heap | <a href="https://aryan-is-here.github.io/lunalgo/algorithms/trees/red-black-tree"><img src="docs/images/red-black-tree.webp" alt="A red-black tree part way through fixing two red nodes in a row"></a><br>**Red-black tree** repairing itself |

- **Your input or a random one**, for every algorithm.
- **Full control:** play, pause, step forward, step back, change the speed, or drag to any step.
- **The running line of code is highlighted** in C++, Java or C, next to the current value of each variable.
- **One sentence per step** says what just happened and why.
- **Zoom and pan** any drawing with a mouse, touch or the keyboard.
- **A five-step guide** shows new visitors around, and opens again from the "How to use" button.
- **The theory comes first:** each page explains what the algorithm does, where it's used, its advantages and disadvantages, and its time and space cost.

### Recurrence relations solver

<a href="https://aryan-is-here.github.io/lunalgo/recurrence-relations"><img src="docs/images/solver.webp" width="900" alt="The solver working out T(n) = 2T(n/2) + n with a recursion tree, reaching n log n"></a>

Type a recurrence such as `2T(n/2) + n log n` and follow the working with three methods: **Master Theorem**, **recursion tree** and **substitution**. When a method doesn't fit, the solver says why and points to one that does.

| Form | Example |
|---|---|
| Divide and conquer | `T(n) = 2T(n/2) + n` |
| Subtract and conquer | `T(n) = T(n-1) + n` |
| Uneven splits | `T(n) = T(n/3) + T(2n/3) + n` |
| Fibonacci style | `T(n) = T(n-1) + T(n-2) + 1` |
| Square roots | `T(n) = 2T(√n) + log n` |
| Factorial | `T(n) = nT(n-1) + 1` |

Each algorithm page links to the solver with its own recurrence, or with a count of its loops, already filled in.

## All 31 algorithms

| Section | Algorithms |
|---|---|
| [Sorting](https://aryan-is-here.github.io/lunalgo/algorithms/sorting) | [Merge sort](https://aryan-is-here.github.io/lunalgo/algorithms/sorting/merge-sort), [Quick sort](https://aryan-is-here.github.io/lunalgo/algorithms/sorting/quick-sort), [Heap sort](https://aryan-is-here.github.io/lunalgo/algorithms/sorting/heap-sort), [Counting sort](https://aryan-is-here.github.io/lunalgo/algorithms/sorting/counting-sort), [Radix sort](https://aryan-is-here.github.io/lunalgo/algorithms/sorting/radix-sort), [Bucket sort](https://aryan-is-here.github.io/lunalgo/algorithms/sorting/bucket-sort) |
| [Divide and conquer](https://aryan-is-here.github.io/lunalgo/algorithms/divide-and-conquer) | [Convex hull](https://aryan-is-here.github.io/lunalgo/algorithms/divide-and-conquer/convex-hull), [Binary search](https://aryan-is-here.github.io/lunalgo/algorithms/divide-and-conquer/binary-search), [Strassen](https://aryan-is-here.github.io/lunalgo/algorithms/divide-and-conquer/strassen) |
| [Greedy](https://aryan-is-here.github.io/lunalgo/algorithms/greedy) | [Activity selection](https://aryan-is-here.github.io/lunalgo/algorithms/greedy/activity-selection), [Fractional knapsack](https://aryan-is-here.github.io/lunalgo/algorithms/greedy/fractional-knapsack), [Huffman coding](https://aryan-is-here.github.io/lunalgo/algorithms/greedy/huffman-coding), [Job sequencing](https://aryan-is-here.github.io/lunalgo/algorithms/greedy/job-sequencing), [Kruskal](https://aryan-is-here.github.io/lunalgo/algorithms/greedy/kruskal), [Prim](https://aryan-is-here.github.io/lunalgo/algorithms/greedy/prim), [Dijkstra](https://aryan-is-here.github.io/lunalgo/algorithms/greedy/dijkstra), [Bellman-Ford](https://aryan-is-here.github.io/lunalgo/algorithms/greedy/bellman-ford) |
| [Dynamic programming](https://aryan-is-here.github.io/lunalgo/algorithms/dynamic-programming) | [0/1 knapsack](https://aryan-is-here.github.io/lunalgo/algorithms/dynamic-programming/knapsack), [Longest common subsequence](https://aryan-is-here.github.io/lunalgo/algorithms/dynamic-programming/longest-common-subsequence), [Matrix chain](https://aryan-is-here.github.io/lunalgo/algorithms/dynamic-programming/matrix-chain), [Floyd-Warshall](https://aryan-is-here.github.io/lunalgo/algorithms/dynamic-programming/floyd-warshall), [Travelling salesman](https://aryan-is-here.github.io/lunalgo/algorithms/dynamic-programming/travelling-salesman) |
| [Backtracking](https://aryan-is-here.github.io/lunalgo/algorithms/backtracking) | [N-Queens](https://aryan-is-here.github.io/lunalgo/algorithms/backtracking/n-queens), [Sudoku](https://aryan-is-here.github.io/lunalgo/algorithms/backtracking/sudoku), [Subset sum](https://aryan-is-here.github.io/lunalgo/algorithms/backtracking/subset-sum), [Graph coloring](https://aryan-is-here.github.io/lunalgo/algorithms/backtracking/graph-coloring), [Hamiltonian cycle](https://aryan-is-here.github.io/lunalgo/algorithms/backtracking/hamiltonian-cycle) |
| [Trees](https://aryan-is-here.github.io/lunalgo/algorithms/trees) | [Red-black tree](https://aryan-is-here.github.io/lunalgo/algorithms/trees/red-black-tree), [B-tree](https://aryan-is-here.github.io/lunalgo/algorithms/trees/b-tree), [Fibonacci heap](https://aryan-is-here.github.io/lunalgo/algorithms/trees/fibonacci-heap), [Binomial heap](https://aryan-is-here.github.io/lunalgo/algorithms/trees/binomial-heap) |

## Run it locally

You need [Node.js](https://nodejs.org) 24.

```bash
git clone https://github.com/Aryan-Is-Here/lunalgo.git
cd lunalgo
npm install
npm run dev
```

Then open the address it prints, ending in `/lunalgo/`.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server |
| `npm test` | Runs every test |
| `npm run build` | Checks types and writes the finished site to `dist/` |
| `npm run preview` | Serves the finished site |

The tests also compile and run the C++, Java and C code shown on the site, using `g++`, `gcc` and a JDK. On your own computer, a missing compiler skips only its own tests.

## How it works

Lunalgo is a static site with no server, no account and no tracking. It uses **React**, **TypeScript** and **Vite**, with plain CSS, [KaTeX](https://katex.org) for math and [d3-hierarchy](https://d3js.org/d3-hierarchy) for tree layouts.

- **Each algorithm is a pure function** that turns an input into a list of complete frames. Stepping back shows the previous frame, so nothing has to be undone.
- **Hidden tags in the source code** link every frame to its line in all three languages.
- **The solver has no interface code**, so its parser, classifier and methods are tested on their own against textbook recurrences and numeric checks.
- **Every push to `main`** is tested, built and published to GitHub Pages by [GitHub Actions](.github/workflows/deploy.yml).

```
src/
  algorithms/   one folder per algorithm: text, input, steps, drawing, code
  engine/       frames, playback and reading typed input
  solver/       recurrence parser, classifier and methods
  derivation/   the solver's interface
  views/        shared drawing parts: arrays, trees, graphs, tables
  visualizer/   input bar, controls and code panel
tests/          results, pages and compiled code samples
```

To add an algorithm, follow the steps in [docs/algorithms.md](docs/algorithms.md#adding-an-algorithm). [HANDOFF.md](HANDOFF.md) records the project's decisions and conventions.

## Feedback

Found a mistake or want another algorithm? [Open an issue](https://github.com/Aryan-Is-Here/lunalgo/issues).

If Lunalgo helped you, **give the repository a star** ⭐. It helps other students find it.

## Author

Built by **Aryan** · [GitHub](https://github.com/Aryan-Is-Here) · [LinkedIn](https://www.linkedin.com/in/aryan-gupta-09a41b297/)
