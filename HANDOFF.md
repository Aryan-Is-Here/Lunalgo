# Lunalgo handoff

The main guide to the project. Read it at the start of a session, update it at the end of each phase.

## Status

- **Current phase:** 9 is done, so every planned phase is built.
- **Published:** everything up to Phase 9, and the README.
- **After Phase 9:** `README.md` with screenshots in `docs/images/`, and the star section on the home page. Then, because visitors struggled to use the visualizers: a guide (`src/visualizer/Guide.tsx`) that opens once on a first visit, a "How to use" button, Run now plays the steps, and the algorithms page suggests merge sort as a first one.
- **Audit of every simulation (2027-01-02):** each one was compared with an independent method, including on graphs in separate parts, ties and single items. Every result was right. Fixed: Bellman-Ford claimed there was no negative cycle when the start just couldn't reach it, and a few sentences that read wrong for tiny inputs. 0/1 knapsack needs no sorting, since the order of its items can't change the answer. Only fractional knapsack sorts, by value per kilo.
- **Last updated:** 2027-01-02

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
| Hosting | GitHub Pages from the public repository `Aryan-Is-Here/lunalgo`. Not WordPress |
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
- [x] **9. Launch pass:** accessibility, phones, speed, home page algorithm cards link to their pages

### Ready to reuse

- **Merge sort** is the simplest pattern to copy. **Quick sort** shows options that change the code, **heap sort** shows options that change the operation. "Adding an algorithm" in `docs/algorithms.md` has the steps.
- **Player** (`usePlayer`, `Controls`), **`ZoomPane`** with `layoutTree`, and **`Tex`** serve both the visualizers and the solver.
- **Drawing parts** in `src/views/`: array cells, call bars, round tree nodes, graphs (`layoutGraph` and `GraphDrawing`) and tables (`Table`). "Views" in `docs/algorithms.md` says what each does.
- **State space tree:** `backtracking/search.ts` records any search and `SearchView` draws it beside a board. **`useGlide`** moves nodes to new places, for trees that change shape.
- **Solver links:** `src/solver/links.ts` has an entry for every algorithm, with a recurrence, a cost derivation or both.

### Checking accessibility and phone layout

Phase 9 ran `axe-core` over all 41 pages (including home and 404) at phone and desktop widths, with no problems left. It isn't a dependency: `npm install --no-save axe-core`, load `node_modules/axe-core/axe.min.js` in a page or an iframe and call `axe.run()`. Colors still changing during the page's first 300ms give false contrast warnings.

## Project map

Vite 8, React 19, TypeScript, react-router 7, plain CSS. No backend.

| Path | What it holds |
|---|---|
| `src/site.ts` | Name and contact links used by the footer |
| `src/App.tsx` | Routes, loaded on demand, and the inner-page theme switch |
| `src/components/` | `Action` (button), `FitStack` (poster headline), `Tabs` (keyboard-ready tabs), `ShapeDefs` (cut-out shapes), `Tex` (math), `LoadGuard` (failed page load), `Nav`, `Footer` |
| `src/home/` | Home page sections, ending with a request to star the repository (`Star`). `MoonDrop` moves the moon between headlines, `usePopIn` springs cards in once |
| `src/pages/` | `Listing` (all algorithms, one section), `AlgorithmPage` (template), `SolverPage`, `NextUp` (placeholder and 404) |
| `src/solver/` | Solver logic without UI: parser, classifier, one module per method, numeric checks, algorithm links, loop counts |
| `src/derivation/` | Solver UI: `Solution` (answer, method tabs, player), `Sheet` (lines so far), `TreeView`, side panels |
| `src/engine/` | Types, frame recorder, reading typed input (`input.ts`), wording for messages (`text.ts`), code tags, `usePlayer` |
| `src/views/` | `ZoomPane`, `CellRow` (array cells, brackets, call bars), `Disc` (tree node), `Table`, `GraphDrawing`, `layout.ts` (trees), `graph.ts` (graphs), `useGlide` (moving nodes) |
| `src/visualizer/` | Input bar, stage, controls, code panel, and the guide for new visitors. The guide finds its parts by class name and remembers it was seen in `localStorage` |
| `src/algorithms/catalog.ts` | All 31 algorithms. An entry with `load` is live, one without says "Coming" |
| `src/algorithms/graph.ts`, `knapsack.ts` | Input that several algorithms share: typed and random graphs, items for a bag |
| `src/algorithms/backtracking/search.ts`, `SearchView.tsx` | State space tree: recording a search, drawing it, jumping to a step |
| `src/algorithms/trees/keys.ts`, `heaps.ts`, `HeapTrees.tsx` | Input for the two search trees and the two heaps, and the drawing the heaps share |
| `src/algorithms/<section>/<id>/` | One algorithm: text, input, steps, view, code in three languages |
| `tests/` | `pages/` holds checks every algorithm must pass and draws every step, `samples/` compiles and runs the code shown, `<section>.test.ts` checks results against an independent method, `messages.test.ts` checks the wording for tiny or odd inputs, `recurrences.ts` lists textbook recurrences with their answers |
| `src/styles/global.css` | Palette, role variables, shared components |
| `src/styles/home.css` | Home page, plus `.lede` and `.next-up` |
| `src/styles/inner.css`, `solver.css` | Inner pages and the visualizer, the solver |
| `scripts/duotone.mjs` | Recolors photos from `assets-src/originals/` into `public/img/`, each in two sizes. Run with `npm run images` |
| `scripts/pages.mjs` | After a build, writes `index.html` for every route and `404.html`, with the inner-page theme and links to the files that page needs |
| `.github/workflows/deploy.yml` | Tests, builds and publishes on each push to `main` |

## Conventions

- **Six colors only:** wine `#260212`, burgundy `#4f0423`, red `#e10600`, blush `#ffc7c6`, black, white. Style with role variables (`--page`, `--display`, `--soft`), not raw colors.
- **Red on blush is 3.4:1**, readable only at large sizes. Small text on blush is wine.
- **Flat:** no gradients, shadows or glows.
- **Motion** must show something or answer an action. 300ms for color, 600ms with the spring curve for pop-ins, nothing looping. Respect `prefers-reduced-motion`.
- **Fonts:** Anton for tall headlines and labels, Archivo (width 125, weight 900) for wide ones, Archivo for text. Archivo has no Greek letters, so Θ and other math go through KaTeX.
- **Headlines** pair a claim with an aside in brackets, one wide line and one tall line, through `FitStack`.
- **Copy:** plain, short, US spelling.
- **Files in `public/`:** use `asset('img/x.webp')`, never `/img/x.webp`, and `photo('x', sizes)` for photos. The site lives under the repository's name, spelled the same way. `vite.config.ts` reads it when publishing and uses `/lunalgo/` locally.
- **Keyboard and screen readers:** following a link moves the focus to the new page or section (`App.tsx`). Buttons that can't act use `aria-disabled`, so they keep the focus. In a drawing, Shift and an arrow key pan, and plain arrow keys step.
- **On phones** (620px and below) the legend sits above the drawing and the zoom buttons below it. Touch targets are at least 44px high there. A drawing too wide to fit starts at its left edge, where row names are, unless it asks for `wide="middle"`.
- **CSS class names are shared by the whole site.** `inner.css` also loads on the home page, so check that a new name isn't taken.
- **Scroll wheel** zooms a drawing only after clicking it or with Ctrl held, so it never traps page scrolling.

## Working notes

- Dev server: launch entry `lunalgo` in `E:\Projects\.claude\launch.json` (outside this repository), port 5180, page at `/lunalgo/`. Or `npm run dev`. If a page goes blank after many files change at once, restart it.
- `npm run build` type-checks, builds, then writes the route pages. `npm test` takes about a minute, including compiling the samples. `vite.config.ts` limits its workers so that it also passes on a busy computer.
- `g++`, `gcc` and JDK 17 are installed, so tests compile and run the C++, C and Java samples. A missing compiler skips them locally and fails on GitHub.
- Editing files while a page is open reloads it and can leave it scrolled to the wrong place. Reload before judging scroll positions.
- The browser pane can pause CSS transitions between tool calls. Wait, then take a screenshot, before trusting a computed color.

## Waiting on the user

- Nothing blocking. The site is live at `https://aryan-is-here.github.io/lunalgo/`. The repository was renamed from `Lunalgo` on 2026-12-29, so the capitalized address no longer works.
- Every push to `main` publishes the site. Ask before pushing.
- The phone number was removed from the site and from git history before the first push. Don't add it back. The email in `src/site.ts` is public on purpose.

## Known issues

- Phone layout and pinch zoom were tested with simulated sizes and touches only, not on a real phone.
- Clicking a node in a state space tree needs a mouse or touch. With the keyboard, stepping reaches the same boards.
