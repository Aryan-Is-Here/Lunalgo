import type { ViewProps } from '../../../engine/types'
import { short } from '../../../engine/text'
import type { Mark } from '../../../views/CellRow'
import { surround, type Box } from '../../../views/layout'
import { cellBox, Table, tableBox, type TableShape } from '../../../views/Table'
import { ZoomPane } from '../../../views/ZoomPane'
import type { FractionalState } from './steps'

const WIDTH = 620
const TALL = 92
/** Baselines of the shelf and the bag. */
const SHELF = 116
const BAG = 258
const GAP = 5
const table: TableShape = { x: 0, y: 288, width: 68, height: 30, lead: 92 }

/** Items as blocks whose area is their value, first on a shelf and then in the bag. */
export function FractionalView({ frame }: ViewProps<FractionalState>) {
  const { items, sorted, capacity, packed, looking, fits, done } = frame.state
  const all = items.reduce((sum, item) => sum + item.weight, 0)
  const kilo = (WIDTH - GAP * (items.length - 1)) / Math.max(all, capacity)
  const best = Math.max(...items.map((item) => item.value / item.weight))
  const tall = (i: number) => Math.max(10, (TALL * items[i].value) / items[i].weight / best)
  const left = (i: number) => items.slice(0, i).reduce((sum, item) => sum + item.weight * kilo + GAP, 0)
  const taken = (name: string) => packed.find((p) => p.name === name)?.take ?? 0

  const block = (i: number): Box => ({ x: left(i), y: SHELF - tall(i), width: items[i].weight * kilo, height: tall(i) })
  const frameBox = surround([{ x: -4, y: 0, width: WIDTH + 8, height: BAG + 20 }, tableBox(table, 4, items.length)])
  const content: Box = { x: frameBox.x - 4, y: frameBox.y, width: frameBox.width + 8, height: frameBox.height + 6 }
  const target = looking === null ? content : surround([block(looking), { x: 0, y: BAG - TALL, width: capacity * kilo, height: TALL + 20 }, cellBox(table, 3, looking)])

  const mark = (i: number): Mark => {
    if (i === looking) return 'active'
    if (taken(items[i].name)) return 'done'
    return done || (looking !== null && frame.tag === 'full' && i > looking) ? 'gone' : 'plain'
  }
  let filled = 0
  return (
    <ZoomPane content={content} target={target} label="The items as blocks, the bag, and a table of values">
      {items.map((item, i) => {
        const { x, y, width, height } = block(i)
        const share = taken(item.name) / item.weight
        return (
          <g key={item.name}>
            <g className={`cell small-cell cell-${share === 1 ? 'gone' : mark(i)}`}>
              <rect x={x} y={y} width={width} height={height} rx={3} />
              {share > 0 && share < 1 && <path className="knife" d={`M${x + width * share} ${y - 6}V${SHELF + 4}`} />}
              {fits !== null && i === looking && fits < item.weight && <path className="knife" d={`M${x + fits * kilo} ${y - 6}V${SHELF + 4}`} />}
            </g>
            <text className="point-name" x={x + width / 2} y={SHELF + 18}>{item.name}</text>
          </g>
        )
      })}

      {packed.map(({ name, take }) => {
        const i = items.findIndex((item) => item.name === name)
        const x = filled * kilo
        filled += take
        return (
          <g key={name} className={`cell small-cell cell-${i === looking ? 'active' : 'done'}`}>
            <rect x={x} y={BAG - tall(i)} width={take * kilo} height={tall(i)} rx={3} />
            <text className="point-name" x={x + (take * kilo) / 2} y={BAG + 17}>{name}</text>
          </g>
        )
      })}
      <path className="bag" d={`M0 ${BAG - TALL - 8}V${BAG}H${capacity * kilo}V${BAG - TALL - 8}`} />
      <text className="note" x={capacity * kilo + (capacity * kilo > WIDTH - 90 ? -10 : 10)} y={BAG - TALL + 4} textAnchor={capacity * kilo > WIDTH - 90 ? 'end' : 'start'}>holds {capacity}</text>

      <Table
        shape={table}
        columns={items.map((item) => item.name)}
        rows={['value', 'weight', 'per kilo', 'taken']}
        onColumns={looking === null ? [] : [looking]}
        cell={(row, i) => {
          const { name, value, weight } = items[i]
          const shown = [value, weight, short(value / weight), sorted ? taken(name) : ''][row]
          return { value: shown, mark: row === 3 ? (taken(name) ? 'done' : 'stale') : i === looking && row === 2 ? 'active' : 'plain' }
        }}
      />
    </ZoomPane>
  )
}
