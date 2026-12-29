# Recurrence solver spec

Route `/recurrence-relations`. `?algorithm=<id>` pre-fills it or opens a cost derivation.

Logic lives in `src/solver/` with no UI code: parser, classifier, one module per method. Each method returns a list of steps shown with the same player as the visualizers. Assume `T(1) = 1` and constant work at the base unless the user says otherwise.

## Input

Plain text such as `T(n) = 2T(n/2) + n log n`, with a live KaTeX preview, examples and Random. Accept `^`, `n²`, `sqrt(n)`, `√n`, `log`, `lg`, `n!`, implied multiplication, and a missing `T(n) =`. A parse error names the part that failed and lists the accepted forms.

`f(n)` is read as `c · n^k · (log n)^p`, optionally a sum of these or with an exponential factor. Keep exponents and coefficients as exact fractions.

## Forms and answers

| Form | Shape | Answer |
|---|---|---|
| Divide | `aT(n/b) + f(n)`, a ≥ 1, b > 1 | Master Theorem below |
| Subtract | `aT(n-b) + f(n)` | a = 1: sum of f, so n^k log^p n gives Θ(n^(k+1) log^p n) for k > -1. a > 1 with f polynomial: Θ(a^(n/b)) |
| Uneven | `Σ aᵢT(n/bᵢ) + f(n)` | Bounds from the tree's shortest and longest paths. Cross-check with Akra-Bazzi: find p with Σ aᵢ/bᵢ^p = 1 |
| Fibonacci style | `T(n-1) + T(n-2) + f(n)` | Characteristic equation, giving Θ(rⁿ) for largest root r when f is polynomial and r > 1 |
| Square root | `aT(√n) + f(n)` | Let n = 2^m and S(m) = T(2^m), solve S, substitute back |
| Factorial | `nT(n-1) + f(n)`, `(n-1)T(n-1) + f(n)` | Θ(n!) and Θ((n-1)!) for polynomial f |

An exponential f in the subtract form has to be compared with a^(n/b) before answering.

## Master Theorem

With c = log_b a and f(n) = Θ(n^k log^p n):

1. k < c: Θ(n^c)
2. k = c: p > -1 gives Θ(n^c log^(p+1) n); p = -1 gives Θ(n^c log log n); p < -1 gives Θ(n^c)
3. k > c and a·f(n/b) ≤ d·f(n) for some d < 1: Θ(f(n))

- Compare k with c exactly, by comparing b^k with a, not with rounded logs.
- p = 0 is the basic theorem. For other values, say the extended version is being used.
- Show the regularity check in case 3.

## Recursion tree

Draw the first levels and the general level i, then: size per node, nodes per level, cost per level, height, leaf cost, sum. For uneven splits show both the shortest and longest path. The tree gives a good guess; say that substitution is what proves it.

## Substitution

1. State the guess, taken from another method, or let the user type one.
2. Assume it for smaller inputs.
3. Substitute, simplify, and find constants that work.
4. If a leftover term blocks the proof, show the failure and strengthen the guess by subtracting a lower-order term.
5. Check the base case.
6. Prove the lower bound the same way before claiming Θ. Otherwise claim only O.

A wrong user guess should fail visibly, at the exact line where it breaks.

## When a method does not apply

The tab still opens. It says why in one or two sentences and links to a method that works. Never force an answer.

## Cost derivations

For algorithms without a recurrence: list each loop or operation, how often it runs, then the sum and the bound. A `Cost` in `src/solver/costs.ts`, `greedy-costs.ts`, `dynamic-costs.ts` or `tree-costs.ts` holds this, and `links.ts` attaches it to an algorithm. An algorithm can offer several items, mixing recurrences and loop counts, each with a label. See the table in `docs/algorithms.md`.

## How the code is laid out

| File in `src/solver/` | What it does |
|---|---|
| `fraction.ts`, `growth.ts` | Exact fractions, and growth as rate^n · n! · n^k · log^p n · (log log n)^q |
| `parse.ts` | Text to calls and extra work, with messages for bad input. Also reads guesses |
| `model.ts` | Sorts a recurrence into a form and solves it. This is the answer every method must reach |
| `master.ts`, `characteristic.ts`, `tree.ts`, `substitution.ts` | One derivation each, as a list of `Step` |
| `values.ts` | Runs the recurrence to get the numbers beside a derivation |
| `costs.ts`, `greedy-costs.ts`, `dynamic-costs.ts`, `tree-costs.ts`, `links.ts` | Loop counts, algorithm links, examples, what Random picks from |

- Step text holds math between dollar signs. `row` says how much of the tree or table to show.
- `substitution.ts` picks its constants in `makePlan`. The tests check them numerically, so a wrong proof fails.
- The address holds the input: `?r=` for a typed recurrence, `?algorithm=` with `&case=2` for the second item.

## Tests

- Textbook recurrences for every form and every Master Theorem case, including p = -1 and p < -1.
- Methods agree wherever more than one applies.
- Numeric check: compute T(n) directly for growing n and confirm its ratio to the claimed answer settles.
- Unreadable and unsupported input gives a helpful message.
