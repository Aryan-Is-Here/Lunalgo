import { recorder } from '../../../engine/recorder'
import { listed, plural } from '../../../engine/text'
import type { Frame } from '../../../engine/types'
import type { TreeInput } from '../keys'

export type RedBlackNode = { id: number; key: number; red: boolean; left: number | null; right: number | null }

export type RedBlackState = {
  nodes: RedBlackNode[]
  root: number | null
  /** Nodes this step is about, by id, with the name each has in the code. */
  names: Record<number, string>
  /** The key on its way in, which has no node yet. */
  incoming: { id: number; key: number } | null
  /** The node a search or an insertion has reached. */
  at: number | null
  /** An empty place that counts as short of a black node. */
  gap: { parent: number; side: number } | null
}

type Node = { id: number; key: number; red: boolean; parent: Node; child: [Node, Node] }

const sides = ['left', 'right'] as const

export function redBlackFrames({ operation, numbers, remove }: TreeInput): Frame<RedBlackState>[] {
  const counts = { comparisons: 0, recolorings: 0, rotations: 0 }
  const { frames, push } = recorder<RedBlackState>()
  const nil = { id: -1, key: 0, red: false } as Node
  nil.parent = nil
  nil.child = [nil, nil]
  let root = nil
  let next = 0
  let size = 0
  /** Building the tree to delete from is not part of the show. */
  let quiet = operation === 'delete'
  let current: number | null = null

  const all = (x: Node): Node[] => (x === nil ? [] : [...all(x.child[0]), x, ...all(x.child[1])])
  const height = (x: Node): number => (x === nil ? 0 : 1 + Math.max(...x.child.map(height)))
  const side = (x: Node) => (x === x.parent.child[1] ? 1 : 0)
  const label = (x: Node) => (x === nil ? 'nil' : `${x.key}`)

  type Roles = Partial<Record<'z' | 'p' | 'g' | 'uncle' | 'x' | 'w' | 'near' | 'far' | 'y', Node>>
  const show = (tag: string, message: string, roles: Roles = {}, more: Partial<RedBlackState> = {}) => {
    if (quiet) return
    const names: Record<number, string> = {}
    for (const [name, node] of Object.entries(roles)) if (node !== nil && !(node.id in names)) names[node.id] = name
    const short = roles.x === nil && nil.parent !== nil ? { parent: nil.parent.id, side: side(nil) } : null
    const value = (node: Node | undefined) => (node ? label(node) : null)
    push({
      state: {
        nodes: all(root).map(({ id, key, red, child: [l, r] }) => ({ id, key, red, left: l === nil ? null : l.id, right: r === nil ? null : r.id })),
        root: root === nil ? null : root.id,
        names, incoming: null, at: null, gap: short, ...more,
      },
      vars: operation === 'insert'
        ? { key: current, z: value(roles.z), p: value(roles.p), g: value(roles.g), uncle: value(roles.uncle) }
        : { key: current, z: value(roles.z), x: value(roles.x), p: value(roles.p), w: value(roles.w) },
      counts,
      tag,
      message,
    })
  }
  const paint = (x: Node, red: boolean) => {
    if (x.red !== red) counts.recolorings++
    x.red = red
  }

  function rotate(x: Node, d: number) {
    counts.rotations++
    const y = x.child[1 - d]
    x.child[1 - d] = y.child[d]
    if (y.child[d] !== nil) y.child[d].parent = x
    y.parent = x.parent
    if (x === root) root = y
    else x.parent.child[side(x)] = y
    y.child[d] = x
    x.parent = y
  }

  function insert(key: number) {
    current = key
    const id = next++
    const incoming = { id, key }
    let p = nil
    let x = root
    while (x !== nil) {
      p = x
      const d = key > x.key ? 1 : 0
      counts.comparisons++
      show('down', `${key} is ${d ? 'larger' : 'smaller'} than ${x.key}, so go ${sides[d]}.${x.child[d] === nil ? ' That place is empty.' : ''}`, {}, { incoming, at: x.id })
      x = x.child[d]
    }
    let z: Node = { id, key, red: true, parent: p, child: [nil, nil] }
    if (p === nil) root = z
    else p.child[key > p.key ? 1 : 0] = z
    size++
    show('place', p === nil
      ? `The tree is empty, so ${key} becomes the root. New nodes start out red.`
      : `Put ${key} ${key > p.key ? 'right' : 'left'} of ${p.key}. It starts out red, because a new black node would make one path longer than the others.`, { z, p })

    while (z.parent.red) {
      p = z.parent
      let g = p.parent
      const d = side(p)
      const uncle = g.child[1 - d]
      show('check', `${z.key} is red, and so is its parent ${p.key}. Two reds in a row aren’t allowed. The uncle, ${label(uncle)}, decides what to do.`, { z, p, g, uncle })
      if (uncle.red) {
        paint(p, false)
        paint(uncle, false)
        paint(g, true)
        show('uncle', `The uncle ${uncle.key} is red as well. Make both black and their parent ${g.key} red. No path changes its number of black nodes, but ${g.key} may now clash higher up.`, { z: g, p, uncle })
        z = g
        continue
      }
      if (z === p.child[1 - d]) {
        rotate(p, d)
        show('inner', `The uncle is black, and ${z.key} sits on the inside. Rotate ${sides[d]} at ${p.key} so that both reds lie in one line.`, { z: p, p: z, g })
        z = p
        p = z.parent
      }
      paint(p, false)
      paint(g, true)
      g = p.parent
      rotate(g, 1 - d)
      show('outer', `The uncle is black, and both reds lie in one line. Make ${p.key} black and ${g.key} red, then rotate ${sides[1 - d]} at ${g.key}. That settles it.`, { z, p, g })
    }
    if (root.red) {
      paint(root, false)
      show('root', `The root is always black, so ${root.key} turns black. That adds one black node to every path at once.`, { z: root })
    }
  }

  function repair(x: Node) {
    while (x !== root && !x.red) {
      const p = x.parent
      const d = side(x)
      let w = p.child[1 - d]
      const who = x === nil ? 'the empty place' : `${x.key}`
      show('short', `Paths through ${who} ${sides[d]} of ${p.key} are one black node short. Look at its sibling, ${w.key}.`, { x, p, w })
      if (w.red) {
        paint(w, false)
        paint(p, true)
        rotate(p, d)
        show('sibling', `The sibling ${w.key} is red. Swap its color with ${p.key} and rotate ${sides[d]} at ${p.key}. Now the sibling is ${p.child[1 - d].key}, which is black.`, { x, p, w: p.child[1 - d] })
        w = p.child[1 - d]
      }
      const near = w.child[d]
      const far = w.child[1 - d]
      if (!near.red && !far.red) {
        paint(w, true)
        show('pass', `The sibling ${w.key} is black and has no red child. Make it red, so both sides are short by one. That moves the problem up to ${p.key}.`, { x: p, w })
        x = p
        continue
      }
      if (!far.red) {
        paint(near, false)
        paint(w, true)
        rotate(w, 1 - d)
        show('near', `The sibling’s red child ${near.key} is on the near side. Swap colors with ${w.key} and rotate ${sides[1 - d]} at ${w.key}. That puts a red child on the far side.`, { x, p, w: near, far: w })
        w = near
      }
      const outer = w.child[1 - d]
      if (w.red !== p.red) counts.recolorings++
      w.red = p.red
      paint(p, false)
      paint(outer, false)
      rotate(p, d)
      show('far', `The sibling ${w.key} has a red child ${outer.key} on the far side. ${w.key} takes the color of ${p.key}, both ${p.key} and ${outer.key} turn black, and a rotation ${sides[d]} at ${p.key} gives the short side its missing black node.`, { p, w, far: outer })
      return
    }
    if (x.red) {
      paint(x, false)
      show('settle', `${x.key} is red. Make it black, and the missing black node is back.`, { x })
    }
  }

  function take(key: number) {
    current = key
    let z = root
    for (;;) {
      counts.comparisons++
      if (z.key === key) break
      const d = key > z.key ? 1 : 0
      show('find', `Look for ${key}. It is ${d ? 'larger' : 'smaller'} than ${z.key}, so go ${sides[d]}.`, {}, { at: z.id })
      z = z.child[d]
    }
    show('find', `Found ${key}.`, { z }, { at: z.id })
    if (z.child[0] !== nil && z.child[1] !== nil) {
      let y = z.child[1]
      while (y.child[0] !== nil) y = y.child[0]
      show('next', `${key} has two children, so it can’t simply go. The next larger key is ${y.key}: one step right, then left as far as possible.`, { z, y })
      z.key = y.key
      show('copy', `Copy ${y.key} over ${key}. Now the old ${y.key} is the node to remove, and it has no left child.`, { z: y })
      z = y
    }
    const x = z.child[z.child[0] === nil ? 1 : 0]
    x.parent = z.parent
    if (z === root) root = x
    else z.parent.child[side(z)] = x
    size--
    const what = `Take the ${z.red ? 'red' : 'black'} node ${z.key} out.${x === nil ? '' : ` Its child ${x.key} moves up.`}`
    show('splice', z.red
      ? `${what} A red node doesn’t count for the black height, so nothing else changes.`
      : root === nil ? `${what} The tree is empty now.`
        : x === root ? `${what} Every path loses the same black node, so the tree stays in balance.`
          : `${what} Every path through it now has one black node too few.`, z.red || root === nil ? {} : { x })
    if (!z.red) repair(x)
    nil.parent = nil
  }

  numbers.forEach(insert)
  const summary = () => `The longest path has ${plural(height(root), 'node')}, and with ${plural(size, 'key')} it can never have more than ${Math.floor(2 * Math.log2(size + 1))}.`
  if (operation === 'insert') {
    current = null
    show('root', `${size === 1 ? 'The only key is' : `All ${size} keys are`} in. ${summary()}`)
    return frames
  }
  quiet = false
  Object.assign(counts, { comparisons: 0, recolorings: 0, rotations: 0 })
  current = remove[0]
  show('find', `The tree made from your keys. ${plural(remove.length, 'key goes', 'keys go')} now: ${listed(remove)}.`)
  remove.forEach(take)
  current = null
  show('settle', size ? `Done. ${summary()}` : 'Done. Nothing is left in the tree.')
  return frames
}
