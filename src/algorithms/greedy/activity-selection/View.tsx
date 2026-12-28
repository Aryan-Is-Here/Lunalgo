import type { ViewProps } from '../../../engine/types'
import type { Mark } from '../../../views/CellRow'
import type { Box } from '../../../views/layout'
import { ZoomPane } from '../../../views/ZoomPane'
import type { ActivityState } from './steps'

const ROW = 32
const WIDTH = 640

/** One bar per activity on a shared clock, with a line where the room is free again. */
export function ActivityView({ frame }: ViewProps<ActivityState>) {
  const { rows, chosen, rejected, looking, last } = frame.state
  const end = Math.max(...rows.map((row) => row.finish))
  const hour = WIDTH / end
  const height = rows.length * ROW
  const content: Box = { x: -64, y: -14, width: WIDTH + 82, height: height + 46 }
  const at = rows.findIndex((row) => row.name === looking)
  const target: Box = at < 0 ? content : { x: rows[at].start * hour - 64, y: at * ROW - 8, width: (rows[at].finish - rows[at].start) * hour + 80, height: ROW + 16 }

  const mark = (name: string): Mark => {
    if (rejected.includes(name)) return name === looking ? 'pivot' : 'gone'
    if (chosen.includes(name)) return 'done'
    return name === looking ? 'active' : 'plain'
  }

  return (
    <ZoomPane content={content} target={target} label="The activities as bars on a clock">
      <g className="plot">
        {Array.from({ length: end + 1 }, (_, t) => (
          <g key={t}>
            <path d={`M${t * hour} -6V${height + 4}`} />
            <text className="cell-index" x={t * hour} y={height + 20}>{t}</text>
          </g>
        ))}
      </g>
      {rows.map(({ name, start, finish }, i) => (
        <g key={name} className={`cell small-cell cell-${mark(name)}`} transform={`translate(0 ${i * ROW})`}>
          <rect x={start * hour + 1} y={3} width={(finish - start) * hour - 2} height={ROW - 6} rx={6} />
          <text className="cell-value" x={((start + finish) / 2) * hour} y={ROW / 2} dy="0.36em">{name}</text>
          <text className="table-head table-lead" x={-12} y={ROW / 2} dy="0.36em">{start}–{finish}</text>
        </g>
      ))}
      {last !== null && <path className="time-line" d={`M${last * hour} -10V${height + 6}`} />}
    </ZoomPane>
  )
}
