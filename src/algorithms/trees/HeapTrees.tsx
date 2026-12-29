import type { Mark } from '../../views/CellRow'
import type { Spot } from '../../views/graph'
import { layoutTree } from '../../views/layout'

export type HeapNode = { id: number; key: number; kids: number[] }
export const NODE = 18
export const LEVEL = 48
export const SLOT = 44

/** Places one tree with its top left corner at 0, 0. Taller branches go left. */
export function placeTree(root: number, by: Map<number, HeapNode>) {
  const items: { id: string; parent: string | null; width: number }[] = []
  const walk = (id: number, parent: string | null) => {
    items.push({ id: `${id}`, parent, width: SLOT - 6 })
    for (const kid of [...by.get(id)!.kids].reverse()) walk(kid, `${id}`)
  }
  walk(root, null)
  const boxes = layoutTree(items, { height: 0, rowGap: LEVEL, gap: 6 })
  const left = Math.min(...[...boxes.values()].map((box) => box.x))
  const spots = new Map<number, Spot>()
  let width = 0
  let levels = 0
  for (const [id, box] of boxes) {
    const x = box.x - left + SLOT / 2
    spots.set(Number(id), { x, y: box.y })
    width = Math.max(width, x + SLOT / 2)
    levels = Math.max(levels, box.y / LEVEL + 1)
  }
  return { spots, width, levels }
}

/** The nodes of some trees and the lines between them. */
export function HeapTrees({ nodes, spots, look }: {
  nodes: HeapNode[]
  spots: Map<number, Spot>
  look: (node: HeapNode) => { mark: Mark; tag?: string }
}) {
  const drawn = nodes.filter((node) => spots.has(node.id))
  return (
    <>
      {drawn.flatMap(({ id, kids }) => kids.filter((kid) => spots.has(kid)).map((kid) => (
        <path key={kid} className="edge" d={`M${spots.get(id)!.x} ${spots.get(id)!.y}L${spots.get(kid)!.x} ${spots.get(kid)!.y}`} />
      )))}
      {drawn.map((node) => {
        const { x, y } = spots.get(node.id)!
        const { mark, tag } = look(node)
        return (
          <g key={node.id} className={`cell small-cell cell-${mark}`} transform={`translate(${x} ${y})`}>
            <circle r={NODE} />
            <text className="cell-value" dy="0.36em">{node.key}</text>
            {tag && <text className="role" y={-NODE - 9}>{tag}</text>}
          </g>
        )
      })}
    </>
  )
}
