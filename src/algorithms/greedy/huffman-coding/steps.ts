import { recorder } from '../../../engine/recorder'
import { plural } from '../../../engine/text'
import type { Frame, Vars } from '../../../engine/types'
import { countSymbols, type Count, type HuffmanInput } from './input'

export type TreeNode = {
  id: number
  /** The symbols below it. A leaf has one. */
  symbols: string
  count: number
  left: number | null
  right: number | null
}

export type HuffmanState = {
  symbols: Count[]
  nodes: TreeNode[]
  /** Nodes without a parent yet, rarest first. */
  heap: number[]
  picked: number[]
  /** The nodes from the root to the leaf that is getting its code. */
  path: number[]
  codes: Record<string, string>
}

/** A space needs a mark to be seen. */
export const visible = (symbols: string) => symbols.replace(/ /g, '␣')

export function huffmanFrames({ text }: HuffmanInput): Frame<HuffmanState>[] {
  const symbols = countSymbols(text)
  const counts = { 'nodes joined': 0 }
  const { frames, push } = recorder<HuffmanState>()
  const nodes: TreeNode[] = symbols.map(({ symbol, count }, id) => ({ id, symbols: symbol, count, left: null, right: null }))
  // Equal counts leave in the order they arrived.
  const byCount = (x: number, y: number) => nodes[x].count - nodes[y].count || x - y
  const heap = nodes.map((node) => node.id).sort(byCount)
  const codes: Record<string, string> = {}
  const name = (id: number) => `${visible(nodes[id].symbols)} (${nodes[id].count})`

  const show = (tag: string, message: string, vars: Vars = {}, state: Partial<HuffmanState> = {}) =>
    push({ state: { symbols, nodes, heap, picked: [], path: [], codes, ...state }, vars: { a: null, b: null, sum: null, code: null, ...vars }, counts, tag, message })

  const all = symbols.reduce((sum, { count }) => sum + count, 0)
  show('fill', `${plural(all, 'character')}, ${symbols.length} different ones. Make a leaf for each and keep them in a heap, rarest on top.`)

  while (heap.length > 1) {
    const a = heap.shift()!
    show('first', `Take the rarest node out of the heap: ${name(a)}.`, { a: nodes[a].count }, { picked: [a] })
    const b = heap.shift()!
    show('second', `Take the next rarest: ${name(b)}.`, { a: nodes[a].count, b: nodes[b].count }, { picked: [a, b] })
    const id = nodes.length
    const sum = nodes[a].count + nodes[b].count
    nodes.push({ id, symbols: nodes[a].symbols + nodes[b].symbols, count: sum, left: a, right: b })
    heap.push(id)
    heap.sort(byCount)
    counts['nodes joined']++
    show('join', `Join them under a new node with ${nodes[a].count} + ${nodes[b].count} = ${sum}, and put that back into the heap.`, { a: nodes[a].count, b: nodes[b].count, sum }, { picked: [a, b, id] })
  }

  const root = heap[0]
  show('assign', 'One node is left, the root. Walk down from it: each step to the left adds a 0, each step to the right a 1.', {}, { path: [root] })
  let bits = 0
  function assign(id: number, code: string, path: number[]) {
    const { left, right, symbols: symbol, count } = nodes[id]
    if (left === null || right === null) {
      codes[symbol] = code
      bits += count * code.length
      show('leaf', `The way to ${visible(symbol)} is ${code}, so that is its code. It appears ${plural(count, 'time')} and takes ${plural(code.length, 'bit')} each.`, { code }, { path })
      return
    }
    assign(left, `${code}0`, [...path, left])
    assign(right, `${code}1`, [...path, right])
  }
  assign(root, '', [root])

  const fixed = Math.ceil(Math.log2(symbols.length))
  show('done', `The text takes ${plural(bits, 'bit')}. Codes of equal length would need ${fixed} per character, ${all * fixed} in total.`)
  return frames
}
