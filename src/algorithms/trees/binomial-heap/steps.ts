import { recorder } from '../../../engine/recorder'
import { listed, plural } from '../../../engine/text'
import type { Frame, Vars } from '../../../engine/types'
import type { HeapInput } from '../heaps'
import type { HeapNode } from '../HeapTrees'

export type Row = 'heap' | 'new' | 'result'
export type BinomialState = {
  nodes: HeapNode[]
  /** For each row, the root of the tree of each order. */
  rows: Partial<Record<Row, (number | null)[]>>
  /** A linked tree waiting to be added to the next order. */
  carry: number | null
  /** The order this step is about. */
  order: number | null
  at: number | null
  touched: number[]
}

type Node = { id: number; key: number; kids: Node[]; parent: Node | null }
type Trees = (Node | null)[]

const digits: Record<string, Vars> = {
  insert: { key: null, k: null, carry: null },
  merge: { k: null, carry: null },
  extract: { min: null, k: null, carry: null },
  decrease: { key: null, x: null, parent: null },
}

export function binomialFrames({ operation, numbers, others, times, changes }: HeapInput): Frame<BinomialState>[] {
  const counts: Record<string, number> = operation === 'decrease' ? { comparisons: 0, swaps: 0 } : { links: 0 }
  const { frames, push } = recorder<BinomialState>()
  let next = 0
  let quiet = false
  let vars = digits[operation]
  let rows: Partial<Record<Row, Trees>> = { heap: [] }
  let carry: Node | null = null

  const all = (list: Trees): Node[] => list.flatMap((node) => (node ? [node, ...all(node.kids)] : []))
  const show = (tag: string, message: string, { order = null, at = null, touched = [], now = {} }: { order?: number | null; at?: Node | null; touched?: Node[]; now?: Vars } = {}) => {
    if (quiet) return
    if ('carry' in vars) vars = { ...vars, k: order, carry: carry?.key ?? null }
    vars = { ...vars, ...now }
    push({
      state: {
        nodes: all([...Object.values(rows).flat(), carry]).map(({ id, key, kids }) => ({ id, key, kids: kids.map((kid) => kid.id) })),
        rows: Object.fromEntries(Object.entries(rows).map(([name, trees]) => [name, trees.map((tree) => tree?.id ?? null)])),
        carry: carry?.id ?? null,
        order,
        at: at?.id ?? null,
        touched: touched.map((node) => node.id),
      },
      vars,
      counts,
      tag,
      message,
    })
  }

  /** Which trees a heap has. They match the binary digits of its size. */
  function shape(trees: Trees) {
    const size = all(trees).length
    const orders = trees.flatMap((tree, k) => (tree ? [k] : [])).reverse()
    return `${plural(size, 'key')}, or ${size.toString(2)} in binary: ${orders.length === 1 ? 'one tree of order' : 'trees of orders'} ${listed(orders)}`
  }

  function link(a: Node, b: Node, k: number) {
    if (b.key < a.key) [a, b] = [b, a]
    a.kids.push(b)
    b.parent = a
    if (!quiet) counts.links++
    carry = a
    show('link', `${a.key} is smaller than ${b.key}, so ${b.key} becomes its child. The new tree has order ${k + 1} and is carried over.`, { order: k, at: a, touched: [b] })
  }

  /** Works like adding binary numbers, with trees as digits. */
  function merge() {
    const [a, b] = [rows.heap!, rows.new!]
    const out: Trees = []
    rows.result = out
    for (let k = 0; k < a.length || k < b.length || carry; k++) {
      const [x, y] = [a[k] ?? null, b[k] ?? null]
      const old: Node | null = carry
      if (x && y) {
        out.push(old)
        carry = null
        show('both', `Order ${k}: both have a tree, ${x.key} and ${y.key}. Like 1 + 1, that makes one for the next place.${old ? ` The carried ${old.key} stays here.` : ''}`, { order: k, at: x, touched: [y] })
        a[k] = b[k] = null
        link(x, y, k)
      } else if (old && (x || y)) {
        const other = (x ?? y)!
        show('carry', `Order ${k}: the carried ${old.key} meets ${other.key}. That makes one for the next place again.`, { order: k, at: old, touched: [other] })
        if (x) a[k] = null
        else b[k] = null
        out.push(null)
        carry = null
        link(old, other, k)
      } else {
        const one = x ?? y ?? old
        out.push(one)
        if (x) a[k] = null
        if (y) b[k] = null
        carry = null
        if (one) show('keep', `Order ${k}: ${one === old ? `only the carried ${one.key}. It` : `only ${one.key}, and nothing carried. It`} goes to the result as it is.`, { order: k, at: one })
      }
    }
    while (out.length && !out.at(-1)) out.pop()
    rows = { heap: out }
    show('merged', out.length ? `Done. The heap has ${shape(out)}.` : 'Done. The heap is empty.')
  }

  function insert(key: number) {
    const x: Node = { id: next++, key, kids: [], parent: null }
    rows.new = [x]
    show('insert', `${key} is a heap with a single tree of order 0. Merge it with the rest, like adding 1.`, { at: x, now: { key } })
    merge()
  }

  /** Builds a heap without showing it. */
  function build(keys: number[]) {
    quiet = true
    rows = { heap: [] }
    keys.forEach(insert)
    quiet = false
    return rows.heap!
  }

  function extractMin() {
    const roots = rows.heap!.filter((tree) => tree !== null)
    const z = roots.reduce((best, tree) => (tree.key < best.key ? tree : best))
    const k = rows.heap!.indexOf(z)
    show('min', roots.length === 1
      ? `Every tree has its smallest key at the top. There is only one tree, so its root ${z.key} is the smallest key.`
      : `Every tree has its smallest key at the top, so compare the ${roots.length} roots. ${z.key} is the smallest.`, { at: z, touched: roots.filter((tree) => tree !== z), now: { min: z.key } })
    rows.heap![k] = null
    for (const kid of z.kids) kid.parent = null
    rows.new = [...z.kids]
    show('take', z.kids.length ? `Take out ${z.key}. ${z.kids.length === 1 ? 'Its only child is a tree of order 0, so it forms a heap of its own.' : `Its children are trees of orders ${listed(z.kids.map((_, i) => i).reverse())}, so they form a heap of their own.`}` : `Take out ${z.key}. ${roots.length === 1 ? 'It was the last key.' : 'It has no children, so there is nothing to add to the rest.'}`, { touched: z.kids })
    show('start', z.kids.length
      ? 'Merge what is left with the children, starting at order 0.'
      : roots.length === 1 ? 'Merge as always, this time two empty heaps.' : 'Merge as always. Merging with an empty heap leaves every tree as it is.')
    merge()
  }

  function decreaseKey(from: number, key: number) {
    let x = all(rows.heap!).find((node) => node.key === from)!
    x.key = key
    show('lower', `Lower ${from} to ${key}.`, { at: x, now: { key, x: key, parent: x.parent?.key ?? null } })
    while (x.parent) {
      const p: Node = x.parent
      const smaller = key < p.key
      counts.comparisons++
      show('above', smaller ? `${key} is smaller than its parent ${p.key}, so it has to move up.` : `Its parent ${p.key} is smaller, so ${key} is in the right place.`, { at: x, touched: [p], now: { parent: p.key } })
      if (!smaller) return
      // The drawing follows the keys, so they take their ids along.
      ;[x.key, p.key, x.id, p.id] = [p.key, x.key, p.id, x.id]
      counts.swaps++
      show('rise', `Swap ${key} and ${x.key}.`, { at: p, touched: [x], now: { parent: p.parent?.key ?? null } })
      x = p
    }
    show('above', `${key} is a root now, so nothing is above it.`, { at: x, now: { parent: null } })
  }

  if (operation === 'insert') {
    numbers.forEach(insert)
    return frames
  }
  if (operation === 'merge') {
    const second = build(others)
    rows = { heap: build(numbers), new: second }
    show('start', `Two heaps, with ${plural(numbers.length, 'key')} and ${plural(others.length, 'key')}. In binary: ${numbers.length.toString(2)} + ${others.length.toString(2)}. Add them from right to left.`)
    merge()
    return frames
  }
  build(numbers)
  if (operation === 'extract') {
    for (let i = 0; i < times; i++) extractMin()
  } else {
    show('lower', `The heap has ${shape(rows.heap!)}. ${plural(changes.length, 'key gets', 'keys get')} lowered now.`)
    for (const [from, to] of changes) decreaseKey(from, to)
  }
  return frames
}
