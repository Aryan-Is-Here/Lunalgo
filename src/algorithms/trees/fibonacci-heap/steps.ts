import { recorder } from '../../../engine/recorder'
import { listed, plural } from '../../../engine/text'
import type { Frame, Vars } from '../../../engine/types'
import type { HeapInput } from '../heaps'
import type { HeapNode } from '../HeapTrees'

export type FibonacciState = {
  nodes: (HeapNode & { marked: boolean })[]
  /** In the order of their ring, though not starting at the minimum. */
  roots: number[]
  min: number | null
  at: number | null
  touched: number[]
  /** While tidying up: the tree kept for each degree. */
  seen: (number | null)[] | null
}

type Node = { id: number; key: number; kids: Node[]; parent: Node | null; marked: boolean }

export function fibonacciFrames({ operation, numbers, times, changes }: HeapInput): Frame<FibonacciState>[] {
  const counts: Record<string, number> =
    operation === 'insert' ? { roots: 0 } : operation === 'extract' ? { roots: 0, links: 0 } : { roots: 0, 'marked nodes': 0, cuts: 0 }
  const { frames, push } = recorder<FibonacciState>()
  let next = 0
  let roots: Node[] = []
  let min: Node | null = null
  let seen: (Node | null)[] | null = null
  let quiet = operation === 'decrease'
  let vars: Vars = operation === 'insert' ? { key: null, min: null } : operation === 'extract' ? { min: null, x: null, y: null, degree: null } : { key: null, x: null, p: null, min: null }

  const all = (list: Node[]): Node[] => list.flatMap((node) => [node, ...all(node.kids)])
  const show = (tag: string, message: string, at: Node | null = null, touched: Node[] = [], now: Vars = {}) => {
    if (quiet) return
    const nodes = all(roots)
    counts.roots = roots.length
    if ('marked nodes' in counts) counts['marked nodes'] = nodes.filter((node) => node.marked).length
    vars = { ...vars, ...now, min: min?.key ?? null }
    push({
      state: {
        nodes: nodes.map(({ id, key, kids, marked }) => ({ id, key, kids: kids.map((kid) => kid.id), marked })),
        roots: roots.map((root) => root.id),
        min: min?.id ?? null,
        at: at?.id ?? null,
        touched: touched.map((node) => node.id),
        seen: seen && seen.map((node) => node?.id ?? null),
      },
      vars,
      counts,
      tag,
      message,
    })
  }

  /** Joins the ring at its end, which is just before the node it is entered at. */
  function join(entrance: Node | null, x: Node) {
    const i = entrance ? roots.indexOf(entrance) : 0
    roots.splice(i > 0 ? i : roots.length, 0, x)
  }

  function insert(key: number) {
    const x: Node = { id: next++, key, kids: [], parent: null, marked: false }
    const before = min
    join(min, x)
    min ??= x
    show('insert', before ? `${key} joins the roots as a tree of its own. Nothing gets compared or moved, except for one look at the minimum.` : `The heap is empty, so ${key} is its only root and its minimum.`, x, [], { key })
    if (before && key < before.key) {
      min = x
      show('insertMin', `${key} is smaller than ${before.key}, so it is the new minimum.`, x, [before])
    }
  }

  function consolidate(start: Node | null) {
    const kept: (Node | null)[] = seen = []
    const from = start ? roots.indexOf(start) : 0
    // The rest of the ring, once around.
    for (const root of [...roots.slice(from), ...roots.slice(0, from)]) {
      let x = root
      const degree = () => x.kids.length
      const same = kept[degree()]
      show('pick', `Next root: ${x.key}, with ${plural(degree(), 'child', 'children')}. ${same ? `${same.key} has just as many, so the two get linked.` : 'No other tree with that many so far.'}`, x, same ? [same] : [], { x: x.key, y: same?.key ?? null, degree: degree() })
      for (let y = kept[degree()]; y; y = kept[degree()]) {
        kept[degree()] = null
        if (y.key < x.key) [x, y] = [y, x]
        roots.splice(roots.indexOf(y), 1)
        x.kids.push(y)
        y.parent = x
        y.marked = false
        if ('links' in counts) counts.links++
        const again = kept[degree()]
        show('link', `${x.key} is smaller than ${y.key}, so ${y.key} becomes its child. Now ${x.key} has ${plural(degree(), 'child', 'children')}${again ? `, and so does ${again.key}. Link again` : ''}.`, x, [y], { x: x.key, y: y.key, degree: degree() })
      }
      while (kept.length < degree()) kept.push(null)
      kept[degree()] = x
      show('store', `Remember ${x.key} as the tree with ${plural(degree(), 'child', 'children')}.`, x, [], { x: x.key, y: null, degree: degree() })
    }
    roots = []
    min = null
    for (const x of kept) {
      if (!x) continue
      join(min, x)
      if (!min || x.key < min.key) min = x
    }
    seen = null
    const last = min as Node | null
    show('rebuild', last ? roots.length === 1
      ? `1 tree is left, so its root ${last.key} is the new minimum.`
      : `${roots.length} trees are left, each with a different number of children. The smallest root is ${last.key}, so it is the new minimum.` : 'Nothing is left. The heap is empty.', last, [], { x: null, y: null, degree: null })
  }

  function extractMin() {
    const z = min!
    show('min', `The minimum is always at hand: ${z.key}.`, z)
    if (z.kids.length) {
      const kids = [...z.kids]
      for (const kid of kids) {
        kid.parent = null
        join(z, kid)
      }
      z.kids = []
      show('children', `${kids.length === 1 ? 'Its child becomes a root' : `Its ${kids.length} children become roots`}: ${listed(kids.map((kid) => kid.key))}.`, z, kids)
    }
    const i = roots.indexOf(z)
    roots.splice(i, 1)
    const start = roots.length ? roots[i % roots.length] : null
    min = start
    show('remove', start ? `Take out ${z.key}. To find the next minimum, every root has to be looked at, so this is the time to tidy up.` : `Take out ${z.key}. It was the last key.`)
    consolidate(start)
  }

  function cut(x: Node) {
    const p = x.parent!
    p.kids.splice(p.kids.indexOf(x), 1)
    x.parent = null
    x.marked = false
    join(min, x)
    if ('cuts' in counts) counts.cuts++
  }

  function decreaseKey(from: number, key: number) {
    const x = all(roots).find((node) => node.key === from)!
    x.key = key
    let p = x.parent
    show('lower', `Lower ${from} to ${key}.`, x, [], { key, x: key, p: p?.key ?? null })
    if (!p) show('compare', `${key} is a root, so it has no parent that could be larger.`, x)
    else if (key > p.key) show('compare', `Its parent ${p.key} is still smaller, so it can stay where it is.`, x, [p])
    else {
      show('compare', `Now it is smaller than its parent ${p.key}, which isn’t allowed.`, x, [p])
      cut(x)
      show('cut', `Cut ${key} off and make it a root.${p.parent ? '' : ` ${p.key} is a root, so losing a child doesn’t matter.`}`, x, [p])
      while (p.parent && p.marked) {
        const up: Node = p.parent
        cut(p)
        show('cascade', `${p.key} was marked: it had already lost a child before. So it is cut off too, and loses its mark.`, p, [up], { p: up.key })
        p = up
      }
      if (p.parent) {
        p.marked = true
        show('mark', `${p.key} has lost its first child, so mark it. If it loses another one, it has to go as well.`, p)
      }
    }
    if (key < min!.key) {
      const before = min!
      min = x
      show('newMin', `${key} is smaller than ${before.key}, so it is the new minimum.`, x, [before])
    }
  }

  if (operation === 'extract') {
    quiet = true
    numbers.forEach(insert)
    quiet = false
    show('min', `${numbers.length === 1 ? 'One key was inserted, as a tree of its own.' : `${numbers.length} keys were inserted, and each is still a tree of its own.`} ${times === 1 ? 'Take out the smallest one.' : `Take out the smallest one, ${times} times.`}`)
    for (let i = 0; i < times; i++) extractMin()
  } else if (operation === 'insert') {
    numbers.forEach(insert)
    show('insert', `${numbers.length === 1 ? 'The only key is in, as a tree of its own.' : `All ${numbers.length} keys are in, and every one is still a tree of its own.`} Tidying up waits until the minimum is taken out.`)
  } else {
    numbers.forEach(insert)
    extractMin()
    quiet = false
    show('lower', `Your keys, after the smallest one was taken out once, so that trees have formed. ${plural(changes.length, 'key gets', 'keys get')} lowered now.`)
    for (const [from, to] of changes) decreaseKey(from, to)
  }
  return frames
}
