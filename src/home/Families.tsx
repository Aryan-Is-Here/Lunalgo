import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { FitStack } from '../components/FitStack'
import { Tabs } from '../components/Tabs'
import { diagrams } from './diagrams'
import { usePopIn } from './usePopIn'

/** `page` is its place under `/algorithms/`. */
type Algorithm = { art: string; page: string; name: string; job: string; cost: ReactNode }
type Family = { id: string; name: string; idea: string; algorithms: Algorithm[] }

export const families: Family[] = [
  {
    id: 'divide', name: 'Divide and conquer',
    idea: 'Split the problem into smaller copies of itself, solve those, then combine the answers. Its running time is a recurrence relation.',
    algorithms: [
      { art: 'merge', page: 'sorting/merge-sort', name: 'Merge sort', job: 'Sort the halves, then zip them together.', cost: 'O(n log n)' },
      { art: 'quick', page: 'sorting/quick-sort', name: 'Quick sort', job: 'Smaller to the left of a pivot, larger to the right.', cost: <>O(n log n) on average, O(n<sup>2</sup>) at worst</> },
      { art: 'binary', page: 'divide-and-conquer/binary-search', name: 'Binary search', job: 'Halve a sorted list until one item is left.', cost: 'O(log n)' },
      { art: 'strassen', page: 'divide-and-conquer/strassen', name: 'Strassen', job: 'Multiply matrices with 7 products instead of 8.', cost: <>O(n<sup>2.81</sup>)</> },
    ],
  },
  {
    id: 'dynamic', name: 'Dynamic programming',
    idea: 'When the same subproblem keeps coming back, solve it once, store the answer in a table and look it up next time.',
    algorithms: [
      { art: 'knapsack', page: 'dynamic-programming/knapsack', name: '0/1 knapsack', job: 'Pack the most value under a weight limit W.', cost: 'O(nW)' },
      { art: 'lcs', page: 'dynamic-programming/longest-common-subsequence', name: 'Longest common subsequence', job: 'Find what two sequences share, in order.', cost: 'O(mn)' },
      { art: 'floyd', page: 'dynamic-programming/floyd-warshall', name: 'Floyd–Warshall', job: 'Shortest paths between every pair of points.', cost: <>O(V<sup>3</sup>)</> },
    ],
  },
  {
    id: 'greedy', name: 'Greedy',
    idea: 'Take the best-looking option right now and never go back. It’s fast, and for the right problems you can prove it’s also correct.',
    algorithms: [
      { art: 'dijkstra', page: 'greedy/dijkstra', name: 'Dijkstra', job: 'Shortest paths from one start, no negative weights.', cost: 'O((V + E) log V)' },
      { art: 'kruskal', page: 'greedy/kruskal', name: 'Kruskal', job: 'Connect everything using the cheapest edges.', cost: 'O(E log E)' },
      { art: 'huffman', page: 'greedy/huffman-coding', name: 'Huffman coding', job: 'Short codes for common symbols, long for rare.', cost: 'O(n log n)' },
      { art: 'activity', page: 'greedy/activity-selection', name: 'Activity selection', job: 'Fit the most meetings into one room.', cost: 'O(n log n)' },
    ],
  },
  {
    id: 'backtracking', name: 'Backtracking',
    idea: 'Build a solution one choice at a time. The moment a choice can’t work, undo it and try the next.',
    algorithms: [
      { art: 'queens', page: 'backtracking/n-queens', name: 'N-queens', job: 'Place n queens so that none attack each other.', cost: 'O(n!)' },
      { art: 'coloring', page: 'backtracking/graph-coloring', name: 'Graph coloring', job: 'm colors, and no two neighbors alike.', cost: <>O(m<sup>V</sup>)</> },
      { art: 'subset', page: 'backtracking/subset-sum', name: 'Subset sum', job: 'Pick the numbers that add up to a target.', cost: <>O(2<sup>n</sup>)</> },
    ],
  },
]

const tabs = families.map((f) => ({
  id: f.id,
  label: <>{f.name}<span className="badge">{f.algorithms.length}</span></>,
}))

export function Families() {
  const [id, setId] = useState('divide')
  const family = families.find((f) => f.id === id)!
  const ref = usePopIn<HTMLUListElement>(id)

  return (
    <section className="families" id="design">
      <FitStack
        label="Four ways (to design one)"
        lines={[{ text: 'Four ways', face: 'wide' }, { text: '(to design one)', face: 'tall' }]}
      />
      <Tabs className="family-tabs" label="Design techniques" panel="family" items={tabs} value={id} onChange={setId} />
      <div role="tabpanel" id="family" aria-labelledby={`family-${id}`}>
        <p className="lede">{family.idea}</p>
        <ul ref={ref} key={id} className="algorithms">
          {family.algorithms.map((a) => (
            <li key={a.name} className="pop">
              <div className="cut cut-pillow frame">{diagrams[a.art]}</div>
              <h3><Link to={`/algorithms/${a.page}`}>{a.name}</Link></h3>
              <p>{a.job}</p>
              <p className="cost-line">{a.cost}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
