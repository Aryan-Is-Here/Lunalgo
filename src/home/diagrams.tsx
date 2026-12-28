import type { ReactNode } from 'react'

// Small still frames of each algorithm, drawn on a 100 x 100 board.
const RED = 'var(--red)'
const BLUSH = 'var(--blush)'
const STAGE = 'var(--burgundy)'
const WHITE = '#fff'

const Board = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 100 100" aria-hidden="true">{children}</svg>
)

const Cells = ({ x = 0, y = 0, cols, rows, size, gap = 1.5, fill }: {
  x?: number; y?: number; cols: number; rows: number; size: number; gap?: number
  fill: (col: number, row: number) => string
}) => (
  <>
    {Array.from({ length: cols * rows }, (_, i) => {
      const c = i % cols
      const r = Math.floor(i / cols)
      return <rect key={i} x={x + c * (size + gap)} y={y + r * (size + gap)} width={size} height={size} rx="1" fill={fill(c, r)} />
    })}
  </>
)

type Point = [number, number]
const Graph = ({ nodes, edges, hot = [], color, r = 6 }: {
  nodes: Point[]; edges: [number, number][]; hot?: number[]; color?: (i: number) => string; r?: number
}) => (
  <>
    {edges.map(([a, b], i) => (
      <line key={i} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]}
        stroke={hot.includes(i) ? RED : STAGE} strokeWidth={hot.includes(i) ? 4 : 2.5} />
    ))}
    {nodes.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={r} fill={color ? color(i) : BLUSH} />)}
  </>
)

const mesh: Point[] = [[12, 50], [36, 18], [38, 78], [64, 34], [66, 80], [88, 52]]
const meshEdges: [number, number][] = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [2, 4], [3, 4], [3, 5], [4, 5]]

const tree: Point[] = [[50, 14], [27, 42], [73, 42], [15, 72], [39, 72], [61, 72], [85, 72]]
const treeEdges: [number, number][] = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]]

export const diagrams: Record<string, ReactNode> = {
  merge: (
    <Board>
      {[1, 2, 4, 8].map((n, row) =>
        Array.from({ length: n }, (_, i) => {
          const w = (88 - (n - 1) * 3) / n
          return <rect key={`${n}-${i}`} x={6 + i * (w + 3)} y={14 + row * 20} width={w} height="13" rx="1.5" fill={row === 0 ? RED : BLUSH} />
        }),
      )}
    </Board>
  ),
  quick: (
    <Board>
      {[22, 34, 14, 27, 44, 70, 56, 78].map((h, i) => (
        <rect key={i} x={7 + i * 11} y={88 - h} width="9" height={h} rx="1.5" fill={i === 4 ? RED : BLUSH} />
      ))}
    </Board>
  ),
  binary: (
    <Board>
      {[[0, 8, 4], [5, 8, 6], [5, 5, 5]].map(([lo, hi, mid], row) => (
        <Cells key={row} x={4} y={20 + row * 23} cols={9} rows={1} size={8.9}
          fill={(c) => (c === mid ? RED : c >= lo && c <= hi ? BLUSH : STAGE)} />
      ))}
    </Board>
  ),
  strassen: (
    <Board>
      <Cells x={5} y={28} cols={4} rows={2} size={21} gap={2} fill={(c, r) => (c === 3 && r === 1 ? STAGE : BLUSH)} />
      <path d="M77 54l15 15M92 54l-15 15" stroke={RED} strokeWidth="4" />
    </Board>
  ),
  knapsack: (
    <Board>
      <Cells x={9} y={9} cols={6} rows={6} size={12.5} fill={(c, r) => {
        const path = ['5-5', '5-4', '3-3', '3-2', '1-1', '0-0']
        return path.includes(`${c}-${r}`) ? RED : c >= r ? BLUSH : STAGE
      }} />
    </Board>
  ),
  lcs: (
    <Board>
      {[...'TIDE'].map((l, i) => <text key={i} x={31.5 + i * 17.5} y="17" textAnchor="middle" fill={WHITE} fontSize="12" fontWeight="700">{l}</text>)}
      {[...'TILE'].map((l, i) => <text key={i} x="13" y={34.5 + i * 17.5} textAnchor="middle" fill={WHITE} fontSize="12" fontWeight="700">{l}</text>)}
      <Cells x={23.5} y={22} cols={4} rows={4} size={16} fill={(c, r) => (c === r && c !== 2 ? RED : BLUSH)} />
    </Board>
  ),
  floyd: (
    <Board>
      <line x1="16" y1="76" x2="84" y2="76" stroke={BLUSH} strokeWidth="3" strokeDasharray="5 5" />
      <path d="M16 76L50 22L84 76" fill="none" stroke={RED} strokeWidth="4" />
      {([[16, 76], [50, 22], [84, 76]] as Point[]).map(([x, y], i) => <circle key={i} cx={x} cy={y} r="9" fill={i === 1 ? WHITE : BLUSH} />)}
    </Board>
  ),
  dijkstra: <Board><Graph nodes={mesh} edges={meshEdges} hot={[1, 4, 7]} /></Board>,
  kruskal: <Board><Graph nodes={mesh} edges={meshEdges} hot={[0, 2, 4, 6, 8]} /></Board>,
  huffman: (
    <Board>
      <Graph nodes={[[36, 12], [16, 34], [56, 34], [38, 58], [74, 58], [58, 84], [90, 84]]}
        edges={[[0, 1], [0, 2], [2, 3], [2, 4], [4, 5], [4, 6]]} hot={[0]}
        color={(i) => (i === 1 ? RED : [3, 5, 6].includes(i) ? BLUSH : WHITE)} r={7} />
    </Board>
  ),
  activity: (
    <Board>
      {([[6, 26, 1], [16, 48, 0], [36, 24, 1], [44, 46, 0], [64, 30, 1]] as [number, number, number][]).map(([x, w, on], i) => (
        <rect key={i} x={x} y={14 + i * 15} width={w} height="10" rx="1.5" fill={on ? RED : BLUSH} />
      ))}
    </Board>
  ),
  queens: (
    <Board>
      <Cells x={9} y={9} cols={4} rows={4} size={19.4} fill={(c, r) => ((c + r) % 2 ? STAGE : BLUSH)} />
      {[1, 3, 0, 2].map((c, r) => <circle key={r} cx={18.7 + c * 20.9} cy={18.7 + r * 20.9} r="6.5" fill={RED} />)}
    </Board>
  ),
  coloring: (
    <Board>
      <Graph nodes={mesh} edges={meshEdges} color={(i) => [RED, BLUSH, WHITE, RED, BLUSH, WHITE][i]} r={8} />
    </Board>
  ),
  subset: (
    <Board>
      <Graph nodes={tree} edges={treeEdges} hot={[0, 3]} color={(i) => ([0, 1, 4].includes(i) ? RED : i === 3 ? BLUSH : STAGE)} r={7} />
      <path d="M66 35l14 14M80 35l-14 14" stroke={BLUSH} strokeWidth="3" />
    </Board>
  ),
}
