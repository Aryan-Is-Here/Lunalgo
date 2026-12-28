import { useMemo } from 'react'
import type { ViewProps } from '../../../engine/types'
import type { Mark } from '../../../views/CellRow'
import { DISC, Disc } from '../../../views/Disc'
import { surround, type Box } from '../../../views/layout'
import { cellBox, Table, tableBox, type TableShape } from '../../../views/Table'
import { ZoomPane } from '../../../views/ZoomPane'
import { visible, type HuffmanState, type TreeNode } from './steps'

const LEVEL = 60
const LEAF = 66

/** Every node keeps the place it has in the finished tree, so joining two only adds lines. */
function plant(nodes: TreeNode[]) {
  const spots = new Map<number, { x: number; y: number }>()
  let leaves = 0
  let deepest = 0
  const place = (id: number, depth: number): number => {
    const { left, right } = nodes[id]
    deepest = Math.max(deepest, depth)
    const x = left === null || right === null ? leaves++ * LEAF : (place(left, depth + 1) + place(right, depth + 1)) / 2
    spots.set(id, { x, y: depth * LEVEL })
    return x
  }
  place(nodes.length - 1, 0)
  return { spots, width: (leaves - 1) * LEAF, height: deepest * LEVEL }
}

export function HuffmanView({ frame, frames }: ViewProps<HuffmanState>) {
  const { symbols, nodes, heap, picked, path, codes } = frame.state
  const { spots, width, height } = useMemo(() => plant(frames.at(-1)!.state.nodes), [frames])
  const spot = (id: number) => spots.get(id)!

  const heapShape: TableShape = { x: -LEAF / 2 - 68, y: height + 66, width: LEAF, height: 32, lead: 68 }
  const codeShape: TableShape = { ...heapShape, y: height + 142 }
  const box = surround([{ x: -DISC - 8, y: -DISC - 8, width: width + DISC * 2 + 40, height }, tableBox(codeShape, 2, symbols.length)])
  const content: Box = { x: box.x, y: box.y, width: box.width + 8, height: box.height + 6 }
  const around = (id: number): Box => ({ x: spot(id).x - 34, y: spot(id).y - 30, width: 68, height: 60 })

  const leaf = path.length > 1 ? nodes[path.at(-1)!].symbols : null
  const column = symbols.findIndex(({ symbol }) => symbol === leaf)
  const target = path.length
    ? surround([...path.map(around), ...(column < 0 ? [] : [cellBox(codeShape, 1, column)])])
    : picked.length ? surround([...picked.map(around), cellBox(heapShape, 0, 0)]) : content

  const mark = (id: number): Mark => {
    if (path.includes(id)) return 'active'
    if (picked.includes(id)) return frame.tag === 'join' && id === picked[2] ? 'pivot' : 'active'
    return nodes[id].left === null && codes[nodes[id].symbols] ? 'done' : 'plain'
  }
  const edge = (from: number, to: number, bit: string) => {
    const [a, b] = [spot(from), spot(to)]
    return (
      <g key={to} className={`link link-${path.includes(from) && path.includes(to) ? 'active' : 'plain'}`}>
        <path d={`M${a.x} ${a.y}L${b.x} ${b.y}`} />
        <text className="link-weight" x={(a.x + b.x) / 2} y={(a.y + b.y) / 2} dy="0.36em">{bit}</text>
      </g>
    )
  }

  return (
    <ZoomPane content={content} target={target} label="The code tree, with the heap and the codes below">
      {nodes.map(({ id, left, right }) => left !== null && right !== null && <g key={id}>{edge(id, left, '0')}{edge(id, right, '1')}</g>)}
      {nodes.map(({ id, count }) => (
        <Disc key={id} {...spot(id)} value={count} mark={mark(id)} />
      ))}
      {nodes.map(({ id, symbols: name, left }) => left === null && <text key={id} className="point-name" x={spot(id).x} y={spot(id).y + DISC + 16}>{visible(name)}</text>)}
      <Table
        shape={heapShape}
        columns={heap.map((id) => visible(nodes[id].symbols))}
        rows={['heap']}
        cell={(_, i) => ({ value: nodes[heap[i]].count, mark: picked.includes(heap[i]) ? 'pivot' : 'plain' })}
      />
      <Table
        shape={codeShape}
        columns={symbols.map(({ symbol }) => visible(symbol))}
        rows={['count', 'code']}
        onColumns={column < 0 ? [] : [column]}
        cell={(row, i) => {
          const { symbol, count } = symbols[i]
          if (!row) return { value: count, mark: 'plain' }
          return { value: codes[symbol] ?? '', mark: i === column ? 'active' : codes[symbol] ? 'done' : 'stale' }
        }}
      />
    </ZoomPane>
  )
}
