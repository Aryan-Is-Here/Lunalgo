import { recorder } from '../../../engine/recorder'
import { listed, plural } from '../../../engine/text'
import type { Frame } from '../../../engine/types'
import type { TreeInput } from '../keys'

export type BTreeNode = { id: number; keys: number[]; kids: number[] }
export type BTreeState = {
  nodes: BTreeNode[]
  root: number
  /** The node in this step. */
  at: number | null
  /** Other nodes that change in it. */
  touched: number[]
  /** Keys that are compared, moved or new. */
  marked: number[]
  /** The key on its way in or out. */
  key: number | null
}

type Node = { id: number; keys: number[]; kids: Node[] }

export function bTreeFrames({ operation, numbers, remove, t }: TreeInput): Frame<BTreeState>[] {
  const count: Record<string, number> = operation === 'insert' ? { 'nodes visited': 0, splits: 0 } : { 'nodes visited': 0, 'keys borrowed': 0, merges: 0 }
  const { frames, push } = recorder<BTreeState>()
  let next = 0
  const make = (keys: number[] = [], kids: Node[] = []): Node => ({ id: next++, keys, kids })
  let root = make()
  let size = 0
  let quiet = operation === 'delete'
  let current: number | null = null
  const full = 2 * t - 1

  const all = (x: Node): Node[] => [x, ...x.kids.flatMap(all)]
  const leaf = (x: Node) => !x.kids.length
  const name = (x: Node) => (x.keys.length ? `[${x.keys.join(' ')}]` : 'an empty node')
  const position = (x: Node, key: number) => x.keys.filter((k) => k < key).length

  const show = (tag: string, message: string, x: Node | null = null, i: number | null = null, touched: Node[] = [], marked: number[] = []) => {
    if (quiet) return
    push({
      state: { nodes: all(root).map(({ id, keys, kids }) => ({ id, keys, kids: kids.map((kid) => kid.id) })), root: root.id, at: x?.id ?? null, touched: touched.map((n) => n.id), marked, key: current },
      vars: { t, key: current, x: x && x.keys.length ? x.keys.join(' ') : null, i },
      counts: count,
      tag,
      message,
    })
  }

  /** Says between which keys of x the way goes on. */
  const between = (x: Node, i: number) =>
    i === 0 ? `less than ${x.keys[0]}` : i === x.keys.length ? `more than ${x.keys[i - 1]}` : `between ${x.keys[i - 1]} and ${x.keys[i]}`

  function split(p: Node, i: number) {
    if (!quiet) count.splits++
    const left = p.kids[i]
    const right = make(left.keys.splice(t), left.kids.splice(t))
    const middle = left.keys.pop()!
    p.keys.splice(i, 0, middle)
    p.kids.splice(i + 1, 0, right)
    return { left, right, middle }
  }

  function insert(key: number) {
    current = key
    if (root.keys.length === full) {
      root = make([], [root])
      const { left, right, middle } = split(root, 0)
      show('grow', `The root is full: it has ${full} keys. Split it. The middle key ${middle} becomes a new root, and the tree grows one level taller.`, root, null, [left, right], [middle])
    }
    let x = root
    while (!leaf(x)) {
      count['nodes visited']++
      let i = position(x, key)
      show('choose', `${key} is ${between(x, i)}, so the way leads to ${name(x.kids[i])}.`, x, i, [], [x.keys[i - 1], x.keys[i]].filter((k) => k !== undefined))
      if (x.kids[i].keys.length === full) {
        const { left, right, middle } = split(x, i)
        if (key > middle) i++
        show('split', `That node is full, so split it before going in. Its middle key ${middle} moves up. ${key} is ${key > middle ? 'larger' : 'smaller'} than ${middle}, so go ${key > middle ? 'right' : 'left'} of it.`, x, i, [left, right], [middle])
      }
      x = x.kids[i]
      show('down', `Go down to ${name(x)}.`, x)
    }
    count['nodes visited']++
    const i = position(x, key)
    x.keys.splice(i, 0, key)
    size++
    show('place', x === root && size === 1 ? `The tree is empty, so ${key} is its first key.` : `This is a leaf with room, so ${key} goes in here. Now it has ${plural(x.keys.length, 'key')} of at most ${full}.`, x, i, [], [key])
  }

  function merge(x: Node, i: number) {
    count.merges++
    const [a, b] = [x.kids[i], x.kids[i + 1]]
    const middle = x.keys[i]
    a.keys.push(middle, ...b.keys)
    a.kids.push(...b.kids)
    x.keys.splice(i, 1)
    x.kids.splice(i + 1, 1)
    return { a, middle }
  }

  function removeFrom(x: Node, key: number) {
    count['nodes visited']++
    let i = position(x, key)
    const here = x.keys[i] === key
    show('look', here ? `${key} is in this node.` : `${key} is ${between(x, i)}, so it must be below, in the part under ${name(x.kids[i])}.`, x, i, [], here ? [key] : [x.keys[i - 1], x.keys[i]].filter((k) => k !== undefined))
    if (here && leaf(x)) {
      x.keys.splice(i, 1)
      show('leaf', `This is a leaf, so ${key} can simply go.${x === root ? '' : ` ${plural(x.keys.length, 'key stays', 'keys stay')}, and ${t - 1} would be enough.`}`, x, i)
      return
    }
    if (here && x.kids[i].keys.length >= t) {
      let y = x.kids[i]
      while (!leaf(y)) y = y.kids.at(-1)!
      const before = y.keys.at(-1)!
      x.keys[i] = before
      show('before', `The part before ${key} has a key to spare. Its largest key ${before} takes the place of ${key}. Next, remove ${before} from where it was.`, x, i, [y], [before])
      current = before
      removeFrom(x.kids[i], before)
      return
    }
    if (here && x.kids[i + 1].keys.length >= t) {
      let y = x.kids[i + 1]
      while (!leaf(y)) y = y.kids[0]
      const after = y.keys[0]
      x.keys[i] = after
      show('after', `Only the part after ${key} has a key to spare. Its smallest key ${after} takes the place of ${key}. Next, remove ${after} from where it was.`, x, i, [y], [after])
      current = after
      removeFrom(x.kids[i + 1], after)
      return
    }
    if (here) {
      const { a } = merge(x, i)
      show('join', `Neither neighbor can spare a key. Pull ${key} down and merge it with both of them into one node. Then remove it there.`, x, i, [a], [key])
      removeFrom(a, key)
      return
    }
    const kid = x.kids[i]
    if (kid.keys.length < t) {
      const thin = `${name(kid)} has only ${plural(kid.keys.length, 'key')} and couldn’t lose one.`
      const [left, right] = [x.kids[i - 1], x.kids[i + 1]]
      if (left && left.keys.length >= t) {
        const [up, down] = [left.keys.pop()!, x.keys[i - 1]]
        kid.keys.unshift(down)
        x.keys[i - 1] = up
        if (!leaf(left)) kid.kids.unshift(left.kids.pop()!)
        count['keys borrowed']++
        show('left', `${thin} Its left neighbor can spare one: ${up} moves up, and ${down} moves down to help.`, x, i, [left, kid], [up, down])
      } else if (right && right.keys.length >= t) {
        const [up, down] = [right.keys.shift()!, x.keys[i]]
        kid.keys.push(down)
        x.keys[i] = up
        if (!leaf(right)) kid.kids.push(right.kids.shift()!)
        count['keys borrowed']++
        show('right', `${thin} Its right neighbor can spare one: ${up} moves up, and ${down} moves down to help.`, x, i, [right, kid], [up, down])
      } else {
        if (!right) i--
        const { a, middle } = merge(x, i)
        show('merge', `${thin} No neighbor can spare one either. Merge it with its ${right ? 'right' : 'left'} neighbor, with ${middle} coming down between them.`, x, i, [a], [middle])
      }
    }
    show('down', `Go down to ${name(x.kids[i])}.`, x.kids[i], i)
    removeFrom(x.kids[i], key)
  }

  function take(key: number) {
    current = key
    removeFrom(root, key)
    size--
    current = key
    if (!root.keys.length && !leaf(root)) {
      root = root.kids[0]
      show('shrink', `The root has no key left, so its only child becomes the root. The tree is one level shorter. ${key} is gone.`, root)
    } else show('done', size ? `${key} is gone, and every node still has enough keys.` : `${key} is gone, and the tree is empty.`)
  }

  const height = (x: Node): number => (leaf(x) ? 1 : 1 + height(x.kids[0]))
  numbers.forEach(insert)
  if (operation === 'insert') {
    current = null
    show('place', `${size === 1 ? 'The only key is' : `All ${size} keys are`} in, on ${plural(height(root), 'level')}. All leaves are on the same one.`)
    return frames
  }
  quiet = false
  for (const key of Object.keys(count)) count[key] = 0
  current = remove[0]
  show('look', `The tree made from your keys. ${plural(remove.length, 'key goes', 'keys go')} now: ${listed(remove)}.`)
  remove.forEach(take)
  return frames
}
