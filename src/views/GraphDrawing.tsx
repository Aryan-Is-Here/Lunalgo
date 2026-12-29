import { letter } from '../engine/text'
import type { Mark } from './CellRow'
import { DISC, Disc } from './Disc'
import { pointOn, type Curve, type GraphLayout } from './graph'

/** Where an arrow into a vertex touches its circle, and the way it points. */
function tip(curve: Curve) {
  let t = 1
  while (t > 0.5 && Math.hypot(pointOn(curve, t).x - curve.to.x, pointOn(curve, t).y - curve.to.y) < DISC + 2) t -= 0.004
  const [end, before] = [pointOn(curve, t), pointOn(curve, t - 0.03)]
  return { ...end, turn: (Math.atan2(end.y - before.y, end.x - before.x) * 180) / Math.PI }
}

/**
 * A graph with its weights. Edges use the same marks as cells:
 * active is part of this step, done is chosen, gone is ruled out,
 * pivot is what the active one is compared with.
 */
export function GraphDrawing({ layout, weights, directed = false, vertex, link }: {
  layout: GraphLayout
  weights?: number[]
  directed?: boolean
  vertex: (i: number) => { mark: Mark; tag?: string | number; tint?: number }
  link: (i: number) => Mark
}) {
  const { spots, curves, labels } = layout
  // Marked edges go on top of plain ones.
  const rank = { gone: 0, stale: 0, plain: 1, done: 2, pivot: 3, active: 4, on: 4 }
  const order = curves.map((_, i) => i).sort((a, b) => rank[link(a)] - rank[link(b)])
  return (
    <g className="graph">
      {order.map((i) => {
        const curve = curves[i]
        const head = directed ? tip(curve) : null
        return (
          <g key={i} className={`link link-${link(i)}`}>
            <path d={`M${curve.from.x} ${curve.from.y}Q${curve.bend.x} ${curve.bend.y} ${curve.to.x} ${curve.to.y}`} />
            {head && <path className="link-head" d="M0 0L-13 6.5V-6.5Z" transform={`translate(${head.x} ${head.y}) rotate(${head.turn})`} />}
          </g>
        )
      })}
      {weights && order.map((i) => <text key={i} className={`link-weight link-weight-${link(i)}`} x={labels[i].x} y={labels[i].y} dy="0.36em">{weights[i]}</text>)}
      {spots.map((spot, i) => <Disc key={i} x={spot.x} y={spot.y} value={letter(i)} {...vertex(i)} />)}
    </g>
  )
}
