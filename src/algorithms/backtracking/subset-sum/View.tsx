import type { Frame, ViewProps } from '../../../engine/types'
import type { Mark } from '../../../views/CellRow'
import type { SearchTree } from '../search'
import { SearchView } from '../SearchView'
import type { SubsetState } from './steps'

const WIDTH = 300
const LINE = 24
type State = SubsetState & { tree: SearchTree }

function Board({ frame }: { frame: Frame<State> }) {
  const { numbers, target, taken, at, found } = frame.state
  const size = Math.min(52, WIDTH / numbers.length)
  const left = (WIDTH - size * numbers.length) / 2
  const mark = (i: number): Mark => (i === at ? 'active' : i >= taken.length ? 'plain' : taken[i] ? 'done' : 'gone')

  // The bar shows the sum against the target. What is still undecided could be added to it.
  const sum = numbers.reduce((total, x, i) => total + (taken[i] ? x : 0), 0)
  const rest = numbers.slice(taken.length).reduce((total, x) => total + x, 0)
  const scale = WIDTH / Math.max(target * 1.25, ...numbers.map((_, i) => numbers.slice(0, i + 1).reduce((a, b) => a + b, 0)))
  const goal = target * scale
  return (
    <>
      {numbers.map((x, i) => (
        <g key={i} className={`cell cell-${mark(i)}`} transform={`translate(${left + i * size} 0)`}>
          <rect x={2} y={2} width={size - 4} height={44} rx={8} />
          <text className="cell-value" x={size / 2} y={24} dy="0.36em">{x}</text>
        </g>
      ))}
      <rect className="sum-rest" x={0} y={84} width={(sum + rest) * scale} height={26} rx={5} />
      <rect className={sum > target ? 'sum-bar-on' : 'sum-bar'} x={0} y={84} width={sum * scale} height={26} rx={5} />
      <path className="sum-target" d={`M${goal} 74V120`} />
      <text className="note" x={goal} y={68} textAnchor={goal > WIDTH - 70 ? 'end' : 'middle'}>target {target}</text>
      <text className="note" x={0} y={132}>sum {sum}{rest > 0 && `, and ${rest} undecided`}</text>
      <text className="note" x={0} y={170}>{found.length ? 'Found so far' : 'Nothing found yet'}</text>
      {found.slice(-5).map((set, i) => <text key={i} className="cut-note sum-found" x={0} y={170 + (i + 1) * LINE}>{set.join(' + ')}</text>)}
    </>
  )
}

export function SubsetView(props: ViewProps<State>) {
  const { numbers } = props.frame.state
  const most = Math.min(5, props.frames.at(-1)!.state.found.length)
  return (
    <SearchView
      {...props}
      name="The numbers, and their sum against the target"
      box={{ x: -4, y: -2, width: WIDTH + 8, height: 182 + most * LINE }}
      board={(frame) => <Board frame={frame} />}
      level={(depth) => `${numbers[depth - 1]}?`}
    />
  )
}
