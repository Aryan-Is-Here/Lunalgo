import type { Frame, ViewProps } from '../../../engine/types'
import { CELL, CellRow, type Mark } from '../../../views/CellRow'
import { around, type Spot } from '../../../views/graph'
import { surround, type Box } from '../../../views/layout'
import { useGlide } from '../../../views/useGlide'
import { ZoomPane } from '../../../views/ZoomPane'
import { HeapTrees, LEVEL, NODE, placeTree } from '../HeapTrees'
import type { FibonacciState } from './steps'

const GAP = 10
const TABLE = -128

/** All trees next to each other, with their roots in one line. */
function layout({ nodes, roots }: FibonacciState) {
  const by = new Map(nodes.map((node) => [node.id, node]))
  const spots = new Map<number, Spot>()
  let x = 0
  let levels = 1
  for (const root of roots) {
    const tree = placeTree(root, by)
    for (const [id, spot] of tree.spots) spots.set(id, { x: x + spot.x, y: spot.y })
    x += tree.width + GAP
    levels = Math.max(levels, tree.levels)
  }
  return { spots, width: Math.max(0, x - GAP), levels }
}

type Shape = { content: Box; degrees: number }
const shapes = new WeakMap<Frame<FibonacciState>[], Shape>()
function shapeOf(frames: Frame<FibonacciState>[]): Shape {
  let shape = shapes.get(frames)
  if (!shape) {
    const all = frames.map(({ state }) => layout(state))
    const degrees = Math.max(0, ...frames.map(({ state }) => state.seen?.length ?? 0))
    const top = degrees ? TABLE - 26 : -52
    const width = Math.max(degrees * CELL + 90, ...all.map((one) => one.width))
    shapes.set(frames, (shape = { degrees, content: { x: -8, y: top, width: width + 16, height: (Math.max(...all.map((one) => one.levels)) - 1) * LEVEL + NODE + 12 - top } }))
  }
  return shape
}

export function FibonacciView({ frame, frames }: ViewProps<FibonacciState>) {
  const { nodes, roots, min, at, touched, seen } = frame.state
  const { content, degrees } = shapeOf(frames)
  const goal = layout(frame.state).spots
  const spots = useGlide(goal)
  const keys = new Map(nodes.map(({ id, key }) => [id, key]))
  const focus = [...(at === null ? [] : [at]), ...touched].filter((id) => goal.has(id))
  const target = focus.length ? surround(focus.map((id) => around(goal.get(id)!))) : content
  const mark = (id: number, marked = false): Mark => (id === at ? 'active' : touched.includes(id) ? 'pivot' : marked ? 'done' : 'plain')

  return (
    <ZoomPane content={content} target={target} label="The Fibonacci heap">
      {seen && (
        <CellRow
          x={84}
          y={TABLE}
          label="children"
          firstIndex={0}
          cells={Array.from({ length: degrees }, (_, i) => {
            const id = seen[i] ?? null
            return { value: id === null ? '' : keys.get(id)!, mark: id === null ? 'plain' as const : mark(id) }
          })}
        />
      )}
      {roots.length > 1 && <path className="edge root-line" d={roots.map((id, i) => `${i ? 'L' : 'M'}${spots.get(id)!.x} ${spots.get(id)!.y}`).join('')} />}
      <HeapTrees nodes={nodes} spots={spots} look={(node) => ({ mark: mark(node.id, nodes.find(({ id }) => id === node.id)!.marked), tag: node.id === min ? 'min' : undefined })} />
    </ZoomPane>
  )
}
