import { useMemo } from 'react'
import type { TreeDrawing } from '../solver/tree'
import { layoutTree, surround, type Box } from '../views/layout'
import { ZoomPane } from '../views/ZoomPane'

const HEIGHT = 34
const ROW_GAP = 25
const PITCH = HEIGHT + ROW_GAP
const SIDE = 18
const NAMES = 44
const CHAR = 9.6

/** Raised text in labels is written `^{...}`. */
const pieces = (label: string) => label.split(/\^\{([^}]*)\}/)
const widthOf = (label: string) => pieces(label).reduce((sum, part, i) => sum + part.length * (i % 2 ? CHAR * 0.72 : CHAR), 0)

function Label({ children }: { children: string }) {
  return (
    <>
      {pieces(children).map((part, i) => (part ? (
        // Every raised part moves up, and whatever follows it moves back down.
        <tspan key={i} className={i % 2 ? 'raised' : undefined} dy={i % 2 ? '-0.5em' : i ? '0.36em' : undefined}>{part}</tspan>
      ) : null))}
    </>
  )
}

/** The recursion tree with one call per box, and the cost of each level beside it. */
export function TreeView({ drawing, row }: { drawing: TreeDrawing; row: number }) {
  const { nodes, rows, general, leaves } = drawing

  const { boxes, left, right, content } = useMemo(() => {
    const boxes = layoutTree(
      nodes.map((n) => ({ id: n.id, parent: n.parent, width: Math.max(44, widthOf(n.label) + 22) })),
      { height: HEIGHT, rowGap: ROW_GAP, gap: 14 },
    )
    const tree = surround(boxes.values())
    // Wide enough for the two summary rows below the drawn levels.
    const half = Math.max(tree.width, widthOf(general.calls) + widthOf(general.each) + 170, widthOf(leaves.calls) + 150) / 2
    const middle = tree.x + tree.width / 2
    const [left, right] = [middle - half, middle + half]
    const totals = Math.max(74, ...[...rows, general, leaves].map((r) => widthOf(r.total) + 8))
    const content: Box = { x: left - SIDE - NAMES, y: -36, width: right - left + 2 * SIDE + NAMES + totals, height: (rows.length + 2) * PITCH + 24 }
    return { boxes, left, right, content }
  }, [drawing])

  const top = (i: number) => i * PITCH
  const shown = [...rows, general, leaves].map((r, i) => ({ ...r, i })).filter((r) => r.i <= row)
  const box = (id: string) => boxes.get(id)!
  const target: Box = { x: left, y: top(row) - 10, width: right - left, height: HEIGHT + 20 }

  return (
    <ZoomPane content={content} target={target} label="Recursion tree" readable={0.58} wide="middle">
      <text className="tree-head" x={left - SIDE - NAMES} y={-16}>Level</text>
      <text className="tree-head" x={right + SIDE} y={-16}>Cost</text>
      {nodes.filter((n) => n.parent && n.row <= row).map((n) => {
        const [from, to] = [box(n.parent!), box(n.id)]
        return <path key={n.id} className="edge" d={`M${from.x + from.width / 2} ${from.y + HEIGHT - 2}L${to.x + to.width / 2} ${to.y + 2}`} />
      })}
      {nodes.filter((n) => n.row <= row).map((n) => {
        const { x, y, width } = box(n.id)
        return (
          <g key={n.id} className={`cell cell-${n.more ? 'stale' : n.row === row ? 'active' : 'plain'}`} transform={`translate(${x} ${y})`}>
            <rect x={2} y={2} width={width - 4} height={HEIGHT - 4} rx={8} />
            <text className="cell-value" x={width / 2} y={HEIGHT / 2} dy="0.36em"><Label>{n.label}</Label></text>
          </g>
        )
      })}
      {shown.map((r) => {
        const y = top(r.i)
        const summary = r.i >= rows.length
        const text = r.i === rows.length + 1 ? `${r.calls} base ${r.calls === '1' ? 'case' : 'cases'}` : r.each === 'mixed' ? `${r.calls} calls of mixed sizes` : `${r.calls} ${r.calls === '1' ? 'call' : 'calls'} on ${r.each}`
        return (
          <g key={r.i} className={r.i === row ? 'tree-row tree-row-on' : 'tree-row'}>
            <text x={left - SIDE - NAMES} y={y + HEIGHT / 2} dy="0.36em" className="tree-name">{r.name.replace('Level ', '').replace(' cases', '')}</text>
            {summary && (
              <g className={`cell cell-${r.i === row ? 'active' : r.i > rows.length ? 'done' : 'plain'}`}>
                <path className="edge tree-skip" d={`M${(left + right) / 2} ${y - ROW_GAP + 4}V${y - 2}`} />
                <rect x={left} y={y + 2} width={right - left} height={HEIGHT - 4} rx={8} />
                <text className="cell-value" x={(left + right) / 2} y={y + HEIGHT / 2} dy="0.36em"><Label>{text}</Label></text>
              </g>
            )}
            {r.total && <text x={right + SIDE} y={y + HEIGHT / 2} dy="0.36em" className="tree-total"><Label>{r.total}</Label></text>}
          </g>
        )
      })}
    </ZoomPane>
  )
}
