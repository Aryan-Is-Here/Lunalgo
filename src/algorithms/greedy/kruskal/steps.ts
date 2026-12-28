import { recorder } from '../../../engine/recorder'
import { letter, listed, plural } from '../../../engine/text'
import type { Frame, Vars } from '../../../engine/types'
import { edgeName, type Edge, type Graph } from '../../graph'

export type KruskalState = {
  n: number
  /** In the order they were typed, which the drawing keeps. */
  drawn: Edge[]
  /** The list as the code has it: positions in `drawn`. */
  order: number[]
  sorted: boolean
  parent: number[] | null
  chosen: number[]
  skipped: number[]
  looking: number | null
  /** The vertices that stand for the two groups. */
  roots: number[]
}

export function kruskalFrames({ n, edges }: Graph): Frame<KruskalState>[] {
  const counts = { 'edges checked': 0, 'edges chosen': 0 }
  const { frames, push } = recorder<KruskalState>()
  let order = edges.map((_, i) => i)
  let sorted = false
  let parent: number[] | null = null
  const size = Array<number>(n).fill(1)
  const chosen: number[] = []
  const skipped: number[] = []
  let total = 0

  const show = (tag: string, message: string, vars: Vars = {}, state: Partial<KruskalState> = {}) =>
    push({ state: { n, drawn: edges, order, sorted, parent, chosen, skipped, looking: null, roots: [], ...state }, vars: { e: null, a: null, b: null, weight: total, ...vars }, counts, tag, message })
  const find = (x: number) => {
    while (parent![x] !== x) x = parent![x]
    return x
  }
  const group = (root: number) => {
    const members = Array.from({ length: n }, (_, v) => v).filter((v) => find(v) === root)
    return members.length === 1 ? `${letter(root)} on its own` : `the group of ${listed(members.map(letter))}`
  }

  show('sort', `${plural(edges.length, 'edge')} between ${plural(n, 'vertex', 'vertices')}. The goal is to connect everything for the least total weight.`)
  order = [...order].sort((a, b) => edges[a].w - edges[b].w)
  sorted = true
  show('sort', `Sort the edges by weight. ${edgeName(edges[order[0]], false)} is the cheapest.`)
  parent = Array.from({ length: n }, (_, v) => v)
  show('groups', 'Every vertex starts as a group of its own, with itself as the parent.')

  for (const i of order) {
    const edge = edges[i]
    const name = edgeName(edge, false)
    counts['edges checked']++
    let [a, b] = [find(edge.u), find(edge.v)]
    const vars = { e: name, a: letter(a), b: letter(b) }
    show('find', a === b
      ? `Next is ${name}, weight ${edge.w}. Both ends lead up to ${letter(a)}.`
      : `Next is ${name}, weight ${edge.w}. ${letter(edge.u)} leads up to ${letter(a)}, and ${letter(edge.v)} to ${letter(b)}.`, vars, { looking: i, roots: [a, b] })
    if (a === b) {
      skipped.push(i)
      show('skip', `${letter(edge.u)} and ${letter(edge.v)} are connected already, so ${name} would close a loop. Skip it.`, vars, { looking: i, roots: [a] })
      continue
    }
    const [one, other] = [group(a), group(b)]
    if (size[a] < size[b]) [a, b] = [b, a]
    parent[b] = a
    size[a] += size[b]
    chosen.push(i)
    total += edge.w
    counts['edges chosen']++
    show('join', `Take ${name}. It joins ${one} and ${other}, with ${letter(a)} on top.`, { ...vars, a: letter(a), b: letter(b) }, { looking: i, roots: [a] })
  }

  const groups = n - chosen.length
  show('done', groups === 1
    ? `${plural(chosen.length, 'edge')} connect${chosen.length === 1 ? 's' : ''} all ${n} vertices, for a total weight of ${total}. That is a minimum spanning tree.`
    : `No edges are left, and the graph is still in ${groups} separate parts. Each part has its own cheapest tree, with a total weight of ${total}.`)
  return frames
}
