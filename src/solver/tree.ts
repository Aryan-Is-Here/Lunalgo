import { div, eq, frac, fracInline, fracTex, isInt, mul, num, ONE, powExact, powInt, type Frac } from './fraction'
import { growthTex, one, plus, poly, same, scaled, zero, type Arg, type Growth, type Real } from './growth'
import { balancePoint, dividedArg, growthRate, minusArg, rootTex, solve, sumTex, type Recurrence } from './model'
import type { Derivation, Step } from './types'

/** Labels use `^{...}` for raised text, which the drawing turns into superscripts. */
export type TreeNode = { id: string; parent: string | null; row: number; label: string; more?: boolean }
export type TreeRow = { name: string; calls: string; each: string; total: string }
export type TreeDrawing = { nodes: TreeNode[]; rows: TreeRow[]; general: TreeRow; leaves: TreeRow }

type Size =
  | { kind: 'share'; part: Frac }
  | { kind: 'less'; by: number }
  | { kind: 'power'; e: Frac }

const plainReal = (x: Real) => (x.frac ? fracInline(x.frac) : x.tex.replace(/\\log_\{([^}]*)\}/, 'log_$1').replace('\\ldots', '…'))

function sizeLabel(size: Size): string {
  if (size.kind === 'share') return `${size.part.n === 1 ? '' : size.part.n}n${size.part.d === 1 ? '' : `/${size.part.d}`}`
  if (size.kind === 'less') return size.by ? `n-${size.by}` : 'n'
  return eq(size.e, ONE) ? 'n' : `n^{${fracInline(size.e)}}`
}

/** One-line version of a growth, for labels inside the drawing. */
export function plain(g: Growth, x = 'n'): string {
  const boxed = x === 'n' ? x : `(${x})`
  const up = (base: string, e: Real) => (same(e, zero) ? '' : e.num === 1 ? base : `${base}^{${plainReal(e)}}`)
  const base = g.rate?.exact && fracInline(g.rate.exact.base)
  const rate = !g.rate ? '' : base ? `${base.includes('/') ? `(${base})` : base}^{${eq(g.rate.exact!.e, ONE) ? '' : `${fracInline(g.rate.exact!.e)} `}${x}}` : `${Math.floor(g.rate.num * 1000) / 1000}…^{${x}}`
  const factorial = g.fact ? (g.k.num === -1 ? '(n-1)!' : `${boxed}!`) : ''
  const k = g.fact && g.k.num === -1 ? '' : up(g.k.num === 1 ? x : boxed, g.k)
  const log = up(g.p.num === 1 ? `log ${boxed}` : `(log ${boxed})`, g.p)
  return [k, rate, factorial, log].filter(Boolean).join(' ') || '1'
}

function draw(kids: { a: number; next: (s: Size) => Size }[], start: Size, countLabel?: string): TreeNode[] {
  const total = kids.reduce((sum, k) => sum + k.a, 0)
  const crowded = total > 3 || countLabel !== undefined
  const depth = total === 1 && !countLabel ? 3 : 2
  const nodes: TreeNode[] = [{ id: '0', parent: null, row: 0, label: sizeLabel(start) }]
  const grow = (parent: string, size: Size, row: number) => {
    if (row > depth) return
    const sizes = kids.flatMap((k) => Array.from({ length: Math.min(k.a, 3) }, () => k.next(size)))
    const shown = countLabel ? Array.from({ length: 3 }, () => sizes[0]) : crowded ? sizes.slice(0, 3) : sizes
    shown.forEach((child, i) => {
      const id = `${parent}.${i}`
      nodes.push({ id, parent, row, label: sizeLabel(child) })
      // With many calls, open only the first so the drawing stays readable.
      if (!crowded || i === 0) grow(id, child, row + 1)
    })
    if (crowded) nodes.push({ id: `${parent}.more`, parent, row, label: countLabel ? '…' : `+${total - 3}`, more: true })
  }
  grow('0', start, 1)
  return nodes.sort((a, b) => a.row - b.row)
}

const levels = (n: number) => Array.from({ length: n }, (_, i) => i)
const raised = (base: number | string, e: string) => `${base}^{${e}}`

export function tree(r: Recurrence): Derivation & { applies: true; drawing: TreeDrawing } {
  const { shape, lead, f } = r
  const answer = solve(r)
  const result = growthTex(answer.growth)
  const g = lead?.g ?? null
  const steep = Boolean(g && (g.fact || (g.rate && g.rate.num > 1)))
  const decays = Boolean(g && !g.fact && g.rate && g.rate.num < 1)
  const steps: Step[] = []

  const first: Step = lead
    ? {
        text: f.length > 1 ? 'The first call does $f(n)$ work of its own. Keep only its fastest-growing part.' : 'Each box is one call. The first call does $f(n)$ work of its own.',
        tex: [`f(n) = ${f.length > 1 ? `${sumTex(f)} \\approx ` : ''}${scaled(lead.c, lead.g)}`],
        row: 0,
      }
    : { text: 'Each box is one call. There is no extra work here, so only the base cases at the bottom cost anything.', row: 0 }
  steps.push(first)

  const finish = (drawing: TreeDrawing) => {
    steps.push(
      { text: 'So the running time is:', tex: [`T(n) = \\Theta\\!\\left(${result}\\right)`], mark: 'answer' },
      { text: 'A tree is a good way to find the answer. To prove it, open the substitution tab.' },
    )
    return { applies: true as const, steps: steps.map((s, i) => ({ ...s, row: s.row ?? steps.slice(0, i).reduce((most, x) => Math.max(most, x.row ?? 0), 0) })), drawing }
  }
  const cost = (arg: Arg) => (lead ? scaled(lead.c, lead.g, arg) : '0')

  // ---------------------------------------------------------------- n/b
  if (shape.form === 'divide' || shape.form === 'uneven') {
    const { parts } = shape
    const calls = parts.reduce((sum, p) => sum + p.a, 0)
    const weights = g?.k.frac && !g.fact && !g.rate ? parts.map((p) => powExact(p.b, g.k.frac!)) : []
    // How the cost of a level compares with the level above.
    const w = weights.length && weights.every(Boolean)
      ? weights.reduce<Frac>((sum, x, i) => frac(sum.n * x!.n + parts[i].a * x!.d * sum.d, sum.d * x!.n), frac(0))
      : null
    const ratio = g ? parts.reduce((sum, p) => sum + p.a * num(p.b) ** -g.k.num, 0) : 0
    const ratioTex = w ? fracTex(w) : ratio.toFixed(3)
    const flatLog = g ? same(g.p, zero) && !g.rate && !g.fact : false

    const nodes = draw(parts.map((p) => ({ a: p.a, next: (s) => ({ kind: 'share', part: div((s as { part: Frac }).part, p.b) }) })), { kind: 'share', part: ONE })
    const depth = nodes.at(-1)!.row
    const levelTotal = (i: number) => {
      if (!lead) return '0'
      if (flatLog && w) { const c = mul(lead.c, powInt(w, i)); return `${eq(c, ONE) && lead.g.k.num ? '' : `${fracInline(c)} `}${lead.g.k.num ? plain(lead.g) : ''}`.trim() }
      return i === 0 ? plain(lead.g) : `level ${i} of f`
    }
    const single = parts.length === 1
    const { b } = parts[0]
    const drawing: TreeDrawing = {
      nodes,
      rows: levels(depth + 1).map((i) => ({
        name: `Level ${i}`, calls: `${calls ** i}`,
        each: single ? sizeLabel({ kind: 'share', part: powInt(div(ONE, b), i) }) : 'mixed',
        total: flatLog && w ? levelTotal(i) : lead ? (single ? `${calls ** i === 1 ? '' : `${calls ** i} × `}${plain(lead.g, sizeLabel({ kind: 'share', part: powInt(div(ONE, b), i) }))}` : i ? '' : plain(lead.g)) : '0',
      })),
      general: {
        name: 'Level i', calls: calls === 1 ? '1' : raised(calls, 'i'),
        each: single ? (b.d === 1 ? `n/${b.n}^{i}` : `n(${b.d}/${b.n})^{i}`) : 'mixed',
        total: flatLog && w ? `${eq(w, ONE) ? '' : `${isInt(w) ? w.n : `(${fracInline(w)})`}^{i} · `}${eq(lead!.c, ONE) ? '' : `${fracInline(lead!.c)} `}${plain(lead!.g)}` : '',
      },
      leaves: { name: 'Base cases', calls: plain(answer.home), each: '1', total: plain(answer.home) },
    }

    if (lead) {
      const spread = parts.map((p) => `${p.a === 1 ? '' : `${p.a}\\cdot `}${cost(dividedArg(p.b))}`).join(' + ')
      steps.push({
        text: single ? `It makes ${calls === 1 ? 'one call' : `${calls} calls`} on $${dividedArg(b).tex}$. Add up what they cost.` : 'Its calls have different sizes. Add up what they cost together.',
        tex: [`${spread}${flatLog ? ` = ${w ? scaled(mul(lead.c, w), lead.g) : `${ratioTex}\\cdot ${cost({ tex: 'n', kind: 'atom' })}`}` : ''}`],
        row: 1,
      })
    } else steps.push({ text: single ? `It makes ${calls === 1 ? 'one call' : `${calls} calls`} on $${dividedArg(b).tex}$.` : 'Its calls have different sizes.', row: 1 })

    if (single) {
      const size = b.d === 1 ? `\\frac{n}{${b.n}^i}` : `n\\left(\\frac{${b.d}}{${b.n}}\\right)^i`
      const beta = b.d === 1 ? `\\log ${b.n}` : `\\log \\tfrac{${b.n}}{${b.d}}`
      const home = growthTex(answer.home)
      steps.push({
        text: `Level $i$ has $${calls === 1 ? '1' : `${calls}^i`}$ ${calls === 1 ? 'call' : 'calls'} of size $${size}$.${lead && !steep && !decays ? ' Together they cost:' : ''}`,
        tex: lead && !steep && !decays
          ? [`${w && eq(w, ONE) ? '' : `\\left(${ratioTex}\\right)^{i}`}${same(g!.p, zero) ? cost({ tex: 'n', kind: 'atom' }) : `${scaled(lead.c, poly(g!.k))}\\,\\left(\\log n - i${eq(b, frac(2)) ? '' : `\\,${beta}`}\\right)${same(g!.p, one) ? '' : `^{${g!.p.tex}}`}`}`]
          : undefined,
        row: depth + 1,
      }, {
        text: 'The size reaches 1 after $h$ levels. That is the height of the tree.',
        tex: [`${size.replace(/\^i/g, '^h')} = 1 \\;\\Rightarrow\\; h = \\log_{${fracInline(b)}} n`],
        row: depth + 2,
      }, {
        text: calls === 1 ? 'With one call per level there is a single base case at the bottom, costing 1.' : 'Count the base cases at the bottom. Each costs 1.',
        tex: calls === 1 ? undefined : [`${calls}^{\\log_{${fracInline(b)}} n} = n^{\\log_{${fracInline(b)}} ${calls}}${answer.home.k.frac ? ` = ${home}` : ''}`],
        row: depth + 2,
      })
    } else {
      const [short, long] = [parts.at(-1)!.b, parts[0].b]
      steps.push({
        text: `The tree is lopsided. The path that keeps taking $${dividedArg(short).tex}$ is the shortest, and the one that keeps taking $${dividedArg(long).tex}$ is the longest.`,
        tex: [`\\log_{${fracInline(short)}} n \\;\\le\\; \\text{height} \\;\\le\\; \\log_{${fracInline(long)}} n`],
        row: depth + 2,
      })
      // A ratio of 1 without logarithms is covered by the next line.
      if (lead && !steep && !decays && !(answer.regime === 'balanced' && flatLog)) {
        steps.push({
          text: same(g!.p, zero) ? `Every full level costs $${ratioTex}$ times the level above it.` : `Apart from the logarithm, every full level costs $${ratioTex}$ times the level above it.`,
          row: depth + 2,
        })
      }
    }

    if (answer.regime === 'root') {
      steps.push(steep
        ? { text: '$f$ grows so fast that each level costs far less than half of the one above. The first call outweighs all the rest.' }
        : {
            text: 'The levels shrink like a geometric series, so together they cost only a constant times the first one.',
            tex: [`1 + ${ratioTex} + \\left(${ratioTex}\\right)^2 + \\dots \\le ${w ? fracTex(div(ONE, frac(w.d - w.n, w.d))) : (1 / (1 - ratio)).toFixed(3)}`],
          })
    } else if (answer.regime === 'leaves') {
      steps.push({
        text: !lead
          ? 'Nothing above the base cases costs anything, so their number is the answer.'
          : decays
            ? 'The extra work vanishes for large inputs, so it only matters near the bottom, where the base cases already count.'
            : 'Each level costs more than the one above it, so the bottom outweighs everything else. The number of base cases is the answer.',
      })
      if (!single) {
        steps.push({
          text: 'The paths have different lengths, so count the base cases with a recurrence of their own and try $n^p$.',
          tex: [`${parts.map((p) => `${p.a === 1 ? '' : `${p.a}\\cdot `}\\left(${dividedArg(p.b).tex}\\right)^{p}`).join(' + ')} = n^p`, `p ${answer.home.k.frac ? `= ${answer.home.k.tex}` : `\\approx ${answer.home.k.num.toFixed(3)}`}`],
        })
      }
    } else if (answer.regime === 'balanced') {
      if (same(g!.p, zero)) {
        steps.push(single
          ? { text: 'Every level costs the same, so multiply the cost of one level by the number of levels.', tex: [`${cost({ tex: 'n', kind: 'atom' })} \\cdot \\log_{${fracInline(b)}} n`] }
          : { text: 'Every full level costs the same. Both the shortest and the longest path have about $\\log n$ levels, and they differ only by a constant factor.', tex: [`${cost({ tex: 'n', kind: 'atom' })} \\cdot \\Theta(\\log n)`] })
      } else {
        steps.push({
          text: 'The power of $n$ stays the same on every level, and only the logarithm shrinks. Add up the logarithms, counting $j$ up from the bottom.',
          tex: [`${growthTex(poly(g!.k))} \\sum_{j=1}^{\\Theta(\\log n)} ${sumBody(g!.p)} = ${growthTex(poly(g!.k))} \\cdot \\Theta\\!\\left(${growthTex({ ...answer.growth, k: zero })}\\right)`],
        })
      }
    } else {
      steps.push({ text: 'The power of $n$ stays the same on every level, but the logarithms fall away fast enough to add up to a constant.', tex: [`\\sum_{j=1}^{\\infty} ${sumBody(g!.p)} < \\infty`] })
    }
    if (!single && lead) {
      const p = balancePoint(parts)
      const relation = answer.regime === 'root' ? '>' : answer.regime === 'leaves' ? '<' : '='
      steps.push({
        text: 'Cross-check with the Akra-Bazzi theorem, which handles calls of different sizes. It finds the $p$ that balances the calls, then compares it with $k$, the power of $n$ in $f(n)$.',
        tex: [
          `${parts.map((x) => `${x.a === 1 ? '' : `${x.a}\\,`}\\left(${dividedArg(x.b, '').tex.replace('{}', '{1}')}\\right)^{p}`).join(' + ')} = 1 \\;\\Rightarrow\\; p ${p.frac ? '=' : '\\approx'} ${p.frac ? p.tex : p.num.toFixed(3)}`,
          ...(steep || decays ? [] : [`k = ${g!.k.tex} ${relation} p`]),
        ],
      })
    }
    return finish(drawing)
  }

  // ---------------------------------------------------------------- n-b
  if (shape.form === 'subtract' || shape.form === 'linear') {
    const { parts } = shape
    const calls = parts.reduce((sum, p) => sum + p.a, 0)
    const single = parts.length === 1
    const { b } = parts[0]
    const nodes = draw(parts.map((p) => ({ a: p.a, next: (s) => ({ kind: 'less', by: (s as { by: number }).by + p.b }) })), { kind: 'less', by: 0 })
    const depth = nodes.at(-1)!.row
    const { rate, value } = growthRate(parts)
    const home = growthTex(answer.home)
    const row = (i: number): TreeRow => {
      const each = single ? sizeLabel({ kind: 'less', by: b * i }) : 'mixed'
      return { name: `Level ${i}`, calls: `${calls ** i}`, each, total: !lead ? '0' : single ? `${calls ** i === 1 ? '' : `${calls ** i} × `}${plain(lead.g, each)}` : i ? '' : plain(lead.g) }
    }
    const step = b === 1 ? 'i' : `${b}i`
    const drawing: TreeDrawing = {
      nodes, rows: levels(depth + 1).map(row),
      general: { name: 'Level i', calls: calls === 1 ? '1' : raised(calls, 'i'), each: single ? `n-${step}` : 'mixed', total: lead && single ? `${calls === 1 ? '' : `${calls}^{i} × `}${plain(lead.g, `n-${step}`)}` : '' },
      leaves: { name: 'Base cases', calls: plain(answer.home), each: '1', total: plain(answer.home) },
    }
    steps.push({
      text: single ? `It makes ${calls === 1 ? 'one call' : `${calls} calls`} on $${minusArg(b).tex}$.${lead ? ' Together they cost:' : ''}` : `Its ${calls} calls have different sizes.${lead ? ' Together they cost:' : ''}`,
      tex: lead ? [parts.map((p) => `${p.a === 1 ? '' : `${p.a}\\cdot `}${cost(minusArg(p.b))}`).join(' + ')] : undefined,
      row: 1,
    })
    const each: Arg = { tex: `n-${step}`, kind: 'sum' }
    if (single) {
      steps.push({
        text: `Level $i$ has ${calls === 1 ? 'one call' : `$${calls}^i$ calls`} on $n-${step}$.${lead ? ' That level costs:' : ''}`,
        tex: lead ? [`${calls === 1 ? '' : `${calls}^{i}\\cdot `}${cost(each)}`] : undefined,
        row: depth + 1,
      }, {
        text: `The input drops by ${b} each time, so the tree is ${calls === 1 ? 'a chain' : 'much taller than one that divides'}. ${calls === 1 ? 'It ends in one base case.' : 'Count the base cases at the bottom.'}`,
        tex: [`h \\approx ${b === 1 ? 'n' : `\\frac{n}{${b}}`}${calls === 1 ? '' : ` \\qquad ${calls}^{h} = ${home}`}`],
        row: depth + 2,
      })
    } else {
      const [fast, slow] = [parts.at(-1)!.b, b]
      const over = (x: number) => (x === 1 ? 'n' : `n/${x}`)
      steps.push({
        text: `The tree is lopsided. Taking $n-${fast}$ every time gives the shortest path, and $n-${slow}$ the longest. That already traps the number of base cases.`,
        tex: [`${calls}^{${over(fast)}} \\;\\le\\; \\text{base cases} \\;\\le\\; ${calls}^{${over(slow)}}`],
        row: depth + 2,
      }, {
        text: `To pin it down, count the base cases with a recurrence of their own and try $x^n$. The characteristic equation tab solves this one.`,
        tex: [`x^n = ${parts.map((p) => `${p.a === 1 ? '' : p.a}x^{n-${p.b}}`).join(' + ')} \\;\\Rightarrow\\; x ${Number.isInteger(value) ? '=' : '\\approx'} ${Number.isInteger(value) ? value : value.toFixed(3)}`],
      })
    }

    const growing = rate !== null
    if (!lead) steps.push({ text: 'Nothing above the base cases costs anything, so their number is the answer.' })
    else if (answer.regime === 'leaves') {
      steps.push({
        text: growing
          ? 'Going down a level multiplies the calls, while each call costs only a little less. The bottom outweighs everything else, so the number of base cases is the answer.'
          : 'The costs add up to a constant, because $f$ shrinks exponentially.',
      })
    } else if (answer.regime === 'root') {
      steps.push({ text: `$f$ grows faster than the number of calls, so the costs shrink geometrically on the way down. The first call outweighs all the rest.` })
    } else {
      const share = growthTex({ ...lead.g, rate: null }, { tex: 'j', kind: 'atom' })
      steps.push({
        text: `${growing ? `On the way down the calls multiply exactly as fast as the exponential part of $f$ shrinks, so $${home}$ comes out as a common factor.` : 'Add up the chain from the bottom.'} ${answer.regime === 'balanced' ? 'What remains is a plain sum.' : 'What remains is a sum that stays below a constant.'}`,
        tex: [`${growing ? `${home} ` : ''}\\sum_{j} ${share} = ${growing ? `${home} \\cdot ` : ''}\\Theta\\!\\left(${answer.regime === 'balanced' ? growthTex({ ...answer.growth, rate: null }) : '1'}\\right)`],
      })
    }
    return finish(drawing)
  }

  // ---------------------------------------------------------------- nT(n-1)
  if (shape.form === 'factorial') {
    const all = shape.count === 'n'
    const nodes = draw([{ a: 1, next: (s) => ({ kind: 'less', by: (s as { by: number }).by + 1 }) }], { kind: 'less', by: 0 }, 'n')
    const depth = nodes.at(-1)!.row
    const counts = all ? ['1', 'n', 'n(n-1)'] : ['1', 'n-1', '(n-1)(n-2)']
    const home = growthTex(answer.home)
    const total = all ? 'n!' : '(n-1)!'
    const drawing: TreeDrawing = {
      nodes,
      rows: levels(depth + 1).map((i) => ({ name: `Level ${i}`, calls: counts[i], each: sizeLabel({ kind: 'less', by: i }), total: '' })),
      general: { name: 'Level i', calls: all ? 'n!/(n-i)!' : '(n-1)!/(n-1-i)!', each: 'n-i', total: '' },
      leaves: { name: 'Base cases', calls: total, each: '1', total },
    }
    steps.push(
      { text: `It makes $${all ? 'n' : 'n-1'}$ calls on $n-1$. Each of those makes $${all ? 'n-1' : 'n-2'}$ calls, so every level branches one way less.`, tex: [all ? 'n \\cdot (n-1) \\cdot (n-2) \\cdots' : '(n-1) \\cdot (n-2) \\cdot (n-3) \\cdots'], row: 2 },
      { text: 'Level $i$ has the first $i$ of those factors multiplied together.', tex: [all ? '\\frac{n!}{(n-i)!} \\text{ calls on } n-i' : '\\frac{(n-1)!}{(n-1-i)!} \\text{ calls on } n-i'], row: depth + 1 },
      { text: 'The input drops by one each time, so the factors run all the way down to 1.', tex: [`\\text{base cases} = ${home}`], row: depth + 2 },
    )
    if (!lead) steps.push({ text: 'Nothing above the base cases costs anything, so their number is the answer.' })
    else {
      // The growth left over once the factorial is taken out.
      const rest = (x: Growth): Growth => ({ ...x, fact: false, k: all ? x.k : plus(x.k, one) })
      const inside = answer.regime === 'leaves' ? `\\frac{f(j)}{${all ? 'j!' : '(j-1)!'}}` : growthTex(rest(lead.g), { tex: 'j', kind: 'atom' })
      if (answer.regime === 'root') steps.push({ text: '$f$ grows even faster than the number of calls, so the first call outweighs all the rest.' })
      else {
        steps.push({
          text: `Add the work on every level and take $${home}$ out as a common factor. ${answer.regime === 'balanced' ? 'What remains is a plain sum.' : answer.regime === 'leaves' ? 'Factorials outgrow $f$, so the sum that remains stays below a constant.' : 'The sum that remains stays below a constant.'}`,
          tex: [`${home} \\sum_{j} ${inside} = ${home} \\cdot \\Theta\\!\\left(${answer.regime === 'balanced' ? growthTex(rest(answer.growth)) : '1'}\\right)`],
        })
      }
    }
    return finish(drawing)
  }

  // ---------------------------------------------------------------- roots
  if (shape.form !== 'root') throw new Error('Unknown form')
  const { a, r: root } = shape
  const nodes = draw([{ a, next: (s) => ({ kind: 'power', e: div((s as { e: Frac }).e, frac(root)) }) }], { kind: 'power', e: ONE })
  const depth = nodes.at(-1)!.row
  const home = growthTex(answer.home)
  const logs = g && !g.k.num && !g.rate && !g.fact
  const wRoot = g?.p.frac ? powExact(frac(root), g.p.frac) : null
  const w = wRoot ? frac(a * wRoot.d, wRoot.n) : null
  const wTex = w ? fracTex(w) : `${(a / root ** (g?.p.num ?? 0)).toFixed(3)}`
  const row = (i: number): TreeRow => {
    const each = sizeLabel({ kind: 'power', e: frac(1, root ** i) })
    return { name: `Level ${i}`, calls: `${a ** i}`, each, total: !lead ? '0' : `${a ** i === 1 ? '' : `${a ** i} × `}${plain(lead.g, each)}` }
  }
  const drawing: TreeDrawing = {
    nodes, rows: levels(depth + 1).map(row),
    general: { name: 'Level i', calls: a === 1 ? '1' : raised(a, 'i'), each: `n^{1/${root}ⁱ}`, total: '' },
    leaves: { name: 'Base cases', calls: plain(answer.home), each: '2', total: plain(answer.home) },
  }
  steps.push({
    text: `It makes ${a === 1 ? 'one call' : `${a} calls`} on $${rootTex(root)}$.${lead ? ' Together they cost:' : ''}`,
    tex: lead ? [`${a === 1 ? '' : `${a}\\cdot `}${cost({ tex: rootTex(root), kind: 'atom' })}${logs && !same(g.p, zero) ? ` = ${w ? scaled(mul(lead.c, w), lead.g) : `${wTex}\\cdot ${cost({ tex: 'n', kind: 'atom' })}`}` : ''}`] : undefined,
    row: 1,
  }, {
    text: `Level $i$ has $${a === 1 ? 1 : `${a}^i`}$ ${a === 1 ? 'call' : 'calls'}. Each root divides the exponent by ${root}, so the size is:`,
    tex: [`n^{1/${root}^i}`],
    row: depth + 1,
  }, {
    text: 'Repeated roots never reach 1, so stop at size 2. That takes very few levels.',
    tex: [`n^{1/${root}^h} = 2 \\;\\Rightarrow\\; ${root}^h = \\log n \\;\\Rightarrow\\; h = \\log_{${root}} \\log n`],
    row: depth + 2,
  }, {
    text: a === 1 ? 'With one call per level there is a single base case.' : 'Count the base cases at the bottom.',
    tex: a === 1 ? undefined : [`${a}^{\\log_{${root}} \\log n} = (\\log n)^{\\log_{${root}} ${a}}${answer.home.p.frac ? ` = ${home}` : ''}`],
    row: depth + 2,
  })
  if (!lead) steps.push({ text: 'Nothing above the base cases costs anything, so their number is the answer.' })
  else if (answer.regime === 'root') steps.push({ text: logs ? `Every level costs $${wTex}$ times the one above, so the levels shrink like a geometric series. The first call sets the total.` : 'The root shrinks the input so sharply that the first call outweighs all the rest.' })
  else if (answer.regime === 'leaves') steps.push({ text: logs ? `Every level costs $${wTex}$ times the one above, so the bottom outweighs everything else. The number of base cases is the answer.` : 'The extra work vanishes for large inputs, so the number of base cases is the answer.' })
  else steps.push({ text: 'Every level costs the same, so multiply the cost of one level by the number of levels.', tex: [`${cost({ tex: 'n', kind: 'atom' })} \\cdot \\log_{${root}} \\log n`] })
  return finish(drawing)
}

function sumBody(p: Real): string {
  if (p.num === -1) return '\\frac{1}{j}'
  if (p.num < 0) return `\\frac{1}{j^{${p.frac ? fracInline(frac(-p.frac.n, p.frac.d)) : -p.num}}}`
  return p.num === 1 ? 'j' : `j^{${p.tex}}`
}
