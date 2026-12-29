import type { Frame, ViewProps } from '../../../engine/types'
import { DISC } from '../../../views/Disc'
import { around, type Spot } from '../../../views/graph'
import { surround, type Box } from '../../../views/layout'
import { useGlide } from '../../../views/useGlide'
import { ZoomPane } from '../../../views/ZoomPane'
import type { RedBlackState } from './steps'

const SLOT = 48
const LEVEL = 66
const names: Record<string, string> = { p: 'parent', g: 'grandparent', w: 'sibling', y: 'next larger', near: 'child', far: 'child', x: 'short', z: '' }

type Shape = { slots: Map<number, number>; content: Box }
const shapes = new WeakMap<Frame<RedBlackState>[], Shape>()

/** Every node with its depth, from the root down. */
function depths({ nodes, root }: RedBlackState) {
  const by = new Map(nodes.map((node) => [node.id, node]))
  const found = new Map<number, number>()
  const walk = (id: number | null, depth: number) => {
    if (id === null) return
    found.set(id, depth)
    walk(by.get(id)!.left, depth + 1)
    walk(by.get(id)!.right, depth + 1)
  }
  walk(root, 0)
  return found
}

/** Each key keeps its own column for the whole run, so nodes only ever move up, down or along with their key. */
function shapeOf(frames: Frame<RedBlackState>[]): Shape {
  const known = shapes.get(frames)
  if (known) return known
  const keys = new Set(frames.flatMap(({ state }) => [...state.nodes.map((node) => node.key), ...(state.incoming ? [state.incoming.key] : [])]))
  const slots = new Map([...keys].sort((a, b) => a - b).map((key, i) => [key, i]))
  const deepest = Math.max(0, ...frames.flatMap(({ state }) => [...depths(state).values(), ...(state.gap ? [depths(state).get(state.gap.parent)! + 1] : [])]))
  const top = frames.some(({ state }) => state.incoming) ? -LEVEL - 34 : -36
  const shape = { slots, content: { x: -40, y: top, width: (slots.size - 1) * SLOT + 80, height: deepest * LEVEL + 36 - top } }
  shapes.set(frames, shape)
  return shape
}

export function RedBlackView({ frame, frames }: ViewProps<RedBlackState>) {
  const { nodes, incoming, at, gap } = frame.state
  const { slots, content } = shapeOf(frames)
  const depth = depths(frame.state)
  const goal = new Map<number, Spot>(nodes.map(({ id, key }) => [id, { x: slots.get(key)! * SLOT, y: depth.get(id)! * LEVEL }]))
  // The key hovers above the tree in the column where it will end up.
  if (incoming) goal.set(incoming.id, { x: slots.get(incoming.key)! * SLOT, y: -LEVEL })
  const spots = useGlide(goal)

  const roles = Object.keys(frame.state.names).map(Number)
  const focus = [...roles, ...(at === null ? [] : [at]), ...(incoming ? [incoming.id] : [])].filter((id) => goal.has(id))
  const above = gap && spots.get(gap.parent)
  const hole = above && { x: above.x + (gap.side ? 1 : -1) * SLOT * 0.55, y: above.y + LEVEL }
  const target = focus.length ? surround(focus.map((id) => around(goal.get(id)!))) : content

  return (
    <ZoomPane content={content} target={target} label="The red-black tree">
      {nodes.flatMap(({ id, left, right }) => [left, right].map((child) => child !== null && (
        <path key={child} className="edge" d={`M${spots.get(id)!.x} ${spots.get(id)!.y}L${spots.get(child)!.x} ${spots.get(child)!.y}`} />
      )))}
      {hole && <path className="edge edge-short" d={`M${above.x} ${above.y}L${hole.x} ${hole.y}`} />}
      {nodes.map(({ id, key, red }) => {
        const { x, y } = spots.get(id)!
        const name = frame.state.names[id]
        const on = name !== undefined || id === at
        return (
          <g key={id} className={`cell cell-${red ? 'red' : 'black'}`} transform={`translate(${x} ${y})`}>
            {on && <g className="cell-ring"><circle r={DISC + 6} /></g>}
            <circle r={DISC} />
            <text className="cell-value" dy="0.36em">{key}</text>
            {name && names[name] && <text className="role" x={0} y={-DISC - 12}>{names[name]}</text>}
          </g>
        )
      })}
      {hole && (
        <g className="cell cell-gap" transform={`translate(${hole.x} ${hole.y})`}>
          <circle r={DISC - 6} />
          <text className="role" y={DISC + 6}>short</text>
        </g>
      )}
      {incoming && (
        <g className="cell cell-red" transform={`translate(${spots.get(incoming.id)!.x} ${spots.get(incoming.id)!.y})`}>
          <circle r={DISC} />
          <text className="cell-value" dy="0.36em">{incoming.key}</text>
        </g>
      )}
    </ZoomPane>
  )
}
