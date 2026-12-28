import { stratify, tree } from 'd3-hierarchy'

export type Box = { x: number; y: number; width: number; height: number }
type Item = { id: string; parent: string | null; width: number }

/**
 * Tidy tree layout for nodes of different widths. Returns each node's box, with
 * every parent centered over its children.
 */
export function layoutTree(items: Item[], { height, rowGap, gap }: { height: number; rowGap: number; gap: number }) {
  const root = stratify<Item>().id((d) => d.id).parentId((d) => d.parent)(items)
  const placed = tree<Item>()
    .nodeSize([1, height + rowGap])
    .separation((a, b) => (a.data.width + b.data.width) / 2 + (a.parent === b.parent ? gap : gap * 1.5))(root)
  return new Map<string, Box>(
    placed.descendants().map((node) => [
      node.data.id,
      { x: node.x - node.data.width / 2, y: node.y, width: node.data.width, height },
    ]),
  )
}

export function surround(boxes: Iterable<Box>): Box {
  const all = [...boxes]
  const x = Math.min(...all.map((b) => b.x))
  const y = Math.min(...all.map((b) => b.y))
  return {
    x, y,
    width: Math.max(...all.map((b) => b.x + b.width)) - x,
    height: Math.max(...all.map((b) => b.y + b.height)) - y,
  }
}
