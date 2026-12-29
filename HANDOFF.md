# Lunalgo handoff

The main guide to the project. Read it at the start of a session, update it at the end of each phase.

## Status

- **Current phase:** 8 is done, so all 31 algorithms are built. **Next: Phase 9, the launch pass.**
- **Published:** everything up to Phase 6. Phases 7 and 8 are committed locally and wait for the user's go-ahead to push.
- **Last updated:** 2026-12-29

## Goal

A free website that teaches the design and analysis of algorithms by showing the work:

- a **recurrence solver** that derives the answer step by step with three methods: Master Theorem, recursion tree, substitution
- **31 algorithm visualizers** in six sections, each stepping forward, back and pausing, with the running line of code highlighted

It must deploy at no cost.

## Decisions (made with the user, do not reopen)

| Topic | Decision |
|---|---|
| Home page | Finished and approved. Keep its look |
| Inner page colors | The reverse of home: blush page, wine text, red headlines and active step, wine code panels and header |
| Hosting | GitHub Pages from the public repository `Aryan-Is-Here/Lunalgo`. Not WordPress |
| Solver input | Divide and conquer, subtract and conquer, uneven splits, Fibonacci style, square roots, plus `nT(n-1)` for backtracking |
| Drawing | 2D with zoom and pan. No 3D |
| No natural recurrence | Button says "See the cost derivation" and opens a stepped loop count on the solver page |
| Algorithm page | One scrolling page: description, use cases, advantages, disadvantages, costs, then visualizer, then solver button |
| Code | C++ by default, Java and C as tabs |
| Input | Typed by the user or random, for every algorithm |
| Trees section | Red-black tree, B-tree, Fibonacci heap, binomial heap |
| Bellman-Ford | Stays in Greedy, with a note on its page that it isn't actually greedy |
| Convex hull | QuickHull |

## Phases

Every phase ends with tests, a browser check, an update to this file and a local commit.

- [x] Home page
- [x] **0. Handoff:** these files and a local git repository
- [x] **1. Foundation:** inner-page theme, routes, step engine, player controls, code panel, zoom pane, algorithm page template, GitHub Pages setup. Prove it with merge sort end to end
- [x] **2. Recurrence solver:** all forms, three methods, cost derivations
- [x] **3. Sorting:** quick (first and last pivot), heap (all six functions), counting, radix, bucket
- [x] **4. Divide and Conquer:** QuickHull, binary search (recursive and iterative), Strassen
- [x] **5. Greedy:** activity selection, fractional knapsack, Huffman, job sequencing, Kruskal, Prim, Dijkstra, Bellman-Ford
- [x] **6. Dynamic Programming:** 0/1 knapsack, LCS, matrix chain, Floyd-Warshall, travelling salesman
- [x] **7. Backtracking:** N-Queens, Sudoku, subset sum, graph coloring, Hamiltonian cycle, all with a state space tree
- [x] **8. Trees:** red-black, B-tree, Fibonacci heap, binomial heap
- [ ] **9. Launch pass:** accessibility, phones, speed, link home page cards to real pages

### Ready to reuse

- **Merge sort** is the simplest pattern to copy. **Quick sort** shows options that change the code, **heap sort** shows options that change the operation. "Adding an algorithm" in `docs/algorithms.md` has the steps.
- **Player** (`usePlayer`, `Controls`), **`ZoomPane`** with `layoutTree`, and **`Tex`** serve both the visualizers and the solver.
- **Drawing parts** in `src/views/`: array cells, call bars, round tree nodes, graphs (`layoutGraph` and `GraphDrawing`) and tables (`Table`). "Views" in `docs/algorithms.md` says what each does.
- **State space tree:** `backtracking/search.ts` records any search and `SearchView` draws it beside a board. **`useGlide`** moves nodes to new places, for trees that change shape.
- **Solver links:** `src/solver/links.ts` has an entry for every algorithm, with a recurrence, a cost derivation or both.

### For Phase 9

- The home page cards don't link to real pages yet.
- On a phone, wide drawings such as a merge of binomial heaps start zoomed in, so row labels can be out of sight until you drag or press Fit.

## Project map

Vite 8, React 19, TypeScript, react-router 7, plain CSS. No backend.

| Path | What it holds |
|---|---|
| `src/site.ts` | Name and contact links used by the footer |
| `src/App.tsx` | Routes, loaded on demand, and the inner-page theme switch |
| `src/components/` | `Action` (button), `FitStack` (poster headline), `Tabs` (keyboard-ready tabs), `ShapeDefs` (cut-out shapes), `Tex` (math), `LoadGuard` (failed page load), `Nav`, `Footer` |
| `src/home/` | Home page sections. `MoonDrop` moves the moon between headlines, `usePopIn` springs cards in once |
| `src/pages/` | `Listing` (all algorithms, one section), `AlgorithmPage` (template), `SolverPage`, `NextUp` (placeholder and 404) |
| `src/solver/` | Solver logic without UI: parser, classifier, one module per method, numeric checks, algorithm links, loop counts |
| `src/derivation/` | Solver UI: `Solution` (answer, method tabs, player), `Sheet` (lines so far), `TreeView`, side panels |
| `src/engine/` | Types, frame recorder, reading typed input (`input.ts`), wording for messages (`text.ts`), code tags, `usePlayer` |
| `src/views/` | `ZoomPane`, `CellRow` (array cells, brackets, call bars), `Disc` (tree node), `Table`, `GraphDrawing`, `layout.ts` (trees), `graph.ts` (graphs), `useGlide` (moving nodes) |
| `src/visualizer/` | Input bar, stage, controls, code panel |
| `src/algorithms/catalog.ts` | All 31 algorithms. An entry with `load` is live, one without says "Coming" |
| `src/algorithms/graph.ts`, `knapsack.ts` | Input that several algorithms share: typed and random graphs, items for a bag |
| `src/algorithms/backtracking/search.ts`, `SearchView.tsx` | State space tree: recording a search, drawing it, jumping to a step |
| `src/algorithms/trees/keys.ts`, `heaps.ts`, `HeapTrees.tsx` | Input for the two search trees and the two heaps, and the drawing the heaps share |
| `src/algorithms/<section>/<id>/` | One algorithm: text, input, steps, view, code in three languages |
| `tests/` | `pages/` holds checks every algorithm must pass and draws every step, `samples/` compiles and runs the code shown, `<section>.test.ts` checks results against an independent method, `recurrences.ts` lists textbook recurrences with their answers |
| `src/styles/global.css` | Palette, role variables, shared components |
| `src/styles/home.css` | Home page, plus `.lede` and `.next-up` |
| `src/styles/inner.css`, `solver.css` | Inner pages and the visualizer, the solver |
| `scripts/duotone.mjs` | Recolors photos from `assets-src/originals/` into `public/img/`. Run with `npm run images` |
| `scripts/pages.mjs` | After a build, writes `index.html` for every route and `404.html` |
| `.github/workflows/deploy.yml` | Tests, builds and publishes on each push to `main` |

## Conventions

- **Six colors only:** wine `#260212`, burgundy `#4f0423`, red `#e10600`, blush `#ffc7c6`, black, white. Style with role variables (`--page`, `--display`, `--soft`), not raw colors.
- **Red on blush is 3.4:1**, readable only at large sizes. Small text on blush is wine.
- **Flat:** no gradients, shadows or glows.
- **Motion** must show something or answer an action. 300ms for color, 600ms with the spring curve for pop-ins, nothing looping. Respect `prefers-reduced-motion`.
- **Fonts:** Anton for tall headlines and labels, Archivo (width 125, weight 900) for wide ones, Archivo for text. Archivo has no Greek letters, so Θ and other math go through KaTeX.
- **Headlines** pair a claim with an aside in brackets, one wide line and one tall line, through `FitStack`.
- **Copy:** plain, short, US spelling.
- **Files in `public/`:** use `asset('img/x.webp')`, never `/img/x.webp`. The site lives under `/Lunalgo/`, spelled like the repository.
- **Scroll wheel** zooms a drawing only after clicking it or with Ctrl held, so it never traps page scrolling.

## Working notes

- Dev server: launch entry `lunalgo` in `E:\Projects\.claude\launch.json` (outside this repository), port 5180, opens `/Lunalgo/`. Or `npm run dev`. If a page goes blank after many files change at once, restart it.
- `npm run build` type-checks, builds, then writes the route pages. `npm test` takes about a minute, including compiling the samples. `vite.config.ts` limits its workers so that it also passes on a busy computer.
- `g++`, `gcc` and JDK 17 are installed, so tests compile and run the C++, C and Java samples. A missing compiler skips them locally and fails on GitHub.
- Editing files while a page is open reloads it and can leave it scrolled to the wrong place. Reload before judging scroll positions.
- The browser pane can pause CSS transitions between tool calls. Wait, then take a screenshot, before trusting a computed color.

## Waiting on the user

- Nothing blocking. The site is live at `https://aryan-is-here.github.io/Lunalgo/`.
- Every push to `main` publishes the site. Ask before pushing.
- The phone number was removed from the site and from git history before the first push. Don't add it back. The email in `src/site.ts` is public on purpose.

## Known issues

- Pinch zoom was tested with simulated touches only, not on a real phone.
