import type { ViewProps } from '../../../engine/types'
import { CELL, Value, type Mark } from '../../../views/CellRow'
import { surround, type Box } from '../../../views/layout'
import { cellBox, Table, tableBox, type TableShape } from '../../../views/Table'
import { ZoomPane } from '../../../views/ZoomPane'
import type { JobState } from './steps'

const table: TableShape = { x: 0, y: 0, width: 58, height: 34, lead: 80 }
const SLOT = 72
const TOP = 176

/** The jobs in a table, and the slots as a line of time below. */
export function JobView({ frame, frames }: ViewProps<JobState>) {
  const { jobs, slots, dropped, job, looking } = frame.state
  const places = frames.at(-1)!.state.slots!.length
  const left = table.lead
  const at = jobs.findIndex((j) => j.name === job)
  const due = at < 0 ? 0 : jobs[at].deadline
  const slot = (t: number): Box => ({ x: left + (t - 1) * SLOT, y: TOP - 40, width: SLOT, height: CELL + 72 })
  const box = surround([tableBox(table, 2, jobs.length), slot(1), slot(places)])
  const content: Box = { x: box.x - 8, y: box.y - 8, width: box.width + 16, height: box.height + 12 }
  const target = at < 0 ? content : surround([cellBox(table, 0, at), looking ? slot(looking) : slot(Math.min(due, places))])

  const mark = (i: number): Mark => {
    const { name } = jobs[i]
    if (i === at) return 'active'
    return dropped.includes(name) ? 'gone' : slots?.includes(name) ? 'done' : 'plain'
  }
  return (
    <ZoomPane content={content} target={target} label="The jobs, with the time slots below">
      <Table
        shape={table}
        columns={jobs.map((j) => j.name)}
        rows={['profit', 'deadline']}
        onColumns={at < 0 ? [] : [at]}
        cell={(row, i) => ({ value: row ? jobs[i].deadline : jobs[i].profit, mark: mark(i) })}
      />
      <text className="table-head table-lead" x={left - 9} y={TOP + CELL / 2} dy="0.36em">slot</text>
      {slots?.map((name, i) => {
        const t = i + 1
        const state: Mark = t === looking ? (frame.tag === 'place' ? 'active' : name === null ? 'active' : 'pivot') : name === null ? 'stale' : 'done'
        return (
          <g key={t} className={`cell cell-${state}`} transform={`translate(${left + i * SLOT} ${TOP})`}>
            <text className="cell-index" x={SLOT / 2} y={-7}>{t}</text>
            <rect x={2} y={2} width={SLOT - 4} height={CELL - 4} rx={8} />
            <Value x={SLOT / 2} y={CELL / 2}>{name ?? ''}</Value>
          </g>
        )
      })}
      {slots?.concat(null).map((_, t) => (
        <g key={t} className="plot"><text className="cell-index" x={left + t * SLOT} y={TOP + CELL + 16}>{t}</text></g>
      ))}
      {at >= 0 && slots && (
        <g transform={`translate(${left + Math.min(due, places) * SLOT} ${TOP - 26})`}>
          <path className="time-line" d={`M0 0V${CELL + 32}`} />
          <text className="point-name" y={-6}>{job} is due</text>
        </g>
      )}
    </ZoomPane>
  )
}
