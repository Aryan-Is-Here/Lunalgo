import type { ViewProps } from '../../../engine/types'
import type { Mark } from '../../../views/CellRow'
import { surround, type Box } from '../../../views/layout'
import { ZoomPane } from '../../../views/ZoomPane'
import { HIGH, WIDE } from './input'
import { letter, type HullState } from './steps'

const UNIT = 24
const TICK = 5

export function QuickHullView({ frame }: ViewProps<HullState>) {
  const { points, line, set, peak, measuring, triangle, corners, edges, dropped } = frame.state
  // Up is up: the drawing's y axis points down, so flip it.
  const at = (i: number) => ({ x: points[i].x * UNIT, y: (HIGH - points[i].y) * UNIT })
  const path = (ids: number[]) => ids.map((i, k) => `${k ? 'L' : 'M'}${at(i).x} ${at(i).y}`).join('')
  const content: Box = { x: -26, y: -20, width: WIDE * UNIT + 52, height: HIGH * UNIT + 46 }

  const shown = [...(line ?? []), ...set, ...(measuring === null ? [] : [measuring])]
  const target = shown.length ? surround(shown.map((i) => ({ x: at(i).x - 26, y: at(i).y - 26, width: 52, height: 52 }))) : content

  const mark = (i: number): Mark => {
    if (i === measuring) return 'active'
    if (i === peak) return 'pivot'
    if (corners.includes(i)) return 'done'
    return dropped.includes(i) ? 'gone' : 'plain'
  }

  // From the point being measured, straight to the line.
  let foot = null
  if (line && measuring !== null) {
    const [p, q, r] = [at(line[0]), at(line[1]), at(measuring)]
    const [dx, dy] = [q.x - p.x, q.y - p.y]
    const t = ((r.x - p.x) * dx + (r.y - p.y) * dy) / (dx * dx + dy * dy)
    foot = { x: p.x + t * dx, y: p.y + t * dy }
  }

  const ticks = (most: number) => Array.from({ length: most / TICK + 1 }, (_, i) => i * TICK)
  return (
    <ZoomPane content={content} target={target} label="The points on a grid, with the hull so far">
      <g className="plot">
        {ticks(WIDE).map((x) => <path key={`x${x}`} d={`M${x * UNIT} 0V${HIGH * UNIT}`} />)}
        {ticks(HIGH).map((y) => <path key={`y${y}`} d={`M0 ${y * UNIT}H${WIDE * UNIT}`} />)}
        {ticks(WIDE).map((x) => <text key={`x${x}`} className="cell-index" x={x * UNIT} y={HIGH * UNIT + 18}>{x}</text>)}
        {ticks(HIGH).map((y) => <text key={`y${y}`} className="cell-index" x={-14} y={(HIGH - y) * UNIT} dy="0.35em">{y}</text>)}
      </g>
      {triangle && <path className="hull-triangle" d={`${path(triangle)}Z`} />}
      {edges.map(([p, q]) => <path key={`${p}-${q}`} className="hull-edge" d={path([p, q])} />)}
      {line && <path className="hull-line" d={path(line)} />}
      {foot && measuring !== null && <path className="hull-reach" d={`M${at(measuring).x} ${at(measuring).y}L${foot.x} ${foot.y}`} />}
      {points.map((_, i) => (
        <g key={i} className={`cell cell-${mark(i)}`} transform={`translate(${at(i).x} ${at(i).y})`}>
          <circle r={7} />
          <text className="point-name" y={-13}>{letter(i)}</text>
        </g>
      ))}
    </ZoomPane>
  )
}
