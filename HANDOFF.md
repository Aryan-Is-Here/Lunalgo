# Lunalgo handoff

The main guide to the project. Read it at the start of a session, update it at the end of each phase.

## Status

- **Current phase:** 0 is done. **Next: Phase 1, Foundation.**
- **Last updated:** 2026-12-28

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
| Hosting | GitHub Pages from a public repository named `lunalgo`. Not WordPress |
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
- [ ] **1. Foundation:** inner-page theme, routes, step engine, player controls, code panel, zoom pane, algorithm page template, GitHub Pages setup. Prove it with merge sort end to end
- [ ] **2. Recurrence solver:** all forms, three methods, cost derivations
- [ ] **3. Sorting:** quick (first and last pivot), heap (all six functions), counting, radix, bucket
- [ ] **4. Divide and Conquer:** QuickHull, binary search (recursive and iterative), Strassen
- [ ] **5. Greedy:** activity selection, fractional knapsack, Huffman, job sequencing, Kruskal, Prim, Dijkstra, Bellman-Ford
- [ ] **6. Dynamic Programming:** 0/1 knapsack, LCS, matrix chain, Floyd-Warshall, travelling salesman
- [ ] **7. Backtracking:** N-Queens, Sudoku, subset sum, graph coloring, Hamiltonian cycle, all with a state space tree
- [ ] **8. Trees:** red-black, B-tree, Fibonacci heap, binomial heap
- [ ] **9. Launch pass:** accessibility, phones, speed, link home page cards to real pages

Publishing can start any time after Phase 1, with later sections marked as coming.

### Phase 1 checklist

- [ ] Add `katex`, `d3-hierarchy`, `vitest`
- [ ] Inner-page theme as a second set of role variables in `global.css`
- [ ] `base: '/lunalgo/'` in Vite, matching router `basename`, and hard-coded `/img/...` paths fixed in `Nav`, `MoonDrop`, `Hero`, `Everyday`
- [ ] Routes: `/algorithms`, `/algorithms/:section`, `/algorithms/:section/:id`, loaded on demand
- [ ] Engine, player, code panel, zoom pane, algorithm page template
- [ ] Merge sort, with tests
- [ ] Build script: `index.html` per known route plus `404.html`
- [ ] GitHub Actions workflow: test, build, publish

## Project map

Vite 8, React 19, TypeScript, react-router 7, plain CSS. No backend.

| Path | What it holds |
|---|---|
| `src/site.ts` | Name and contact links used by the footer |
| `src/App.tsx` | Routes |
| `src/components/` | `Action` (button), `FitStack` (poster headline), `Tabs` (keyboard-ready tabs), `ShapeDefs` (cut-out shapes), `Nav`, `Footer` |
| `src/home/` | Home page sections. `MoonDrop` moves the moon between headlines, `usePopIn` springs cards in once |
| `src/pages/NextUp.tsx` | Placeholder for pages not built yet |
| `src/styles/global.css` | Palette, role variables, shared components |
| `src/styles/home.css` | Home page only |
| `scripts/duotone.mjs` | Recolors photos from `assets-src/originals/` into `public/img/`. Run with `npm run images` |

Planned: `src/engine/`, `src/views/`, `src/algorithms/<section>/<id>/`, `src/solver/`.

## Conventions

- **Six colors only:** wine `#260212`, burgundy `#4f0423`, red `#e10600`, blush `#ffc7c6`, black, white. Style with role variables (`--page`, `--display`, `--soft`), not raw colors.
- **Red on blush is 3.4:1**, readable only at large sizes. Small text on blush is wine.
- **Flat:** no gradients, shadows or glows.
- **Motion** must show something or answer an action. 300ms for color, 600ms with the spring curve for pop-ins, nothing looping. Respect `prefers-reduced-motion`.
- **Fonts:** Anton for tall headlines and labels, Archivo (width 125, weight 900) for wide ones, Archivo for text. Archivo has no Greek letters, so Θ and other math go through KaTeX.
- **Headlines** pair a claim with an aside in brackets, one wide line and one tall line, through `FitStack`.
- **Copy:** plain, short, US spelling.

## Working notes

- Dev server: launch entry `lunalgo` in `E:\Projects\.claude\launch.json` (outside this repository), port 5180. Or `npm run dev`.
- `npm run build` type-checks, then builds.
- `g++`, `gcc` and JDK 17 are installed, so the C++, C and Java samples can be compiled and run in tests.
- The browser pane can pause CSS transitions between tool calls. Wait, then take a screenshot, before trusting a computed color.

## Waiting on the user

- Create the public GitHub repository `lunalgo` before the first push. Address: `https://aryan-is-here.github.io/lunalgo/`. Ask before pushing.
- `src/site.ts` holds a phone number and email, and commits carry the git author email. All become public, including in git history, on the first push. Confirm once more at that point.

## Known issues

None.
