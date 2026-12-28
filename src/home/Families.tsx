import { useState, type ReactNode } from 'react'
import { FitStack } from '../components/FitStack'
import { Tabs } from '../components/Tabs'
import { diagrams } from './diagrams'
import { usePopIn } from './usePopIn'

type Algorithm = { art: string; name: string; job: string; cost: ReactNode }
type Family = { id: string; name: string; idea: string; algorithms: Algorithm[] }

const families: Family[] = [
  {
    id: 'divide', name: 'Divide and conquer',
    idea: 'Split the problem into smaller copies of itself, solve those, then combine the answers. Its running time is a recurrence relation.',
    algorithms: [
      { art: 'merge', name: 'Merge sort', job: 'Sort the halves, then zip them together.', cost: 'O(n log n)' },
      { art: 'quick', name: 'Quick sort', job: 'Smaller to the left of a pivot, larger to the right.', cost: <>O(n log n) on average, O(n<sup>2</sup>) at worst</> },
      { art: 'binary', name: 'Binary search', job: 'Halve a sorted list until one item is left.', cost: 'O(log n)' },
      { art: 'strassen', name: 'Strassen', job: 'Multiply matrices with 7 products instead of 8.', cost: <>O(n<sup>2.81</sup>)</> },
    ],
  },
  {
    id: 'dynamic', name: 'Dynamic programming',
    idea: 'When the same subproblem keeps coming back, solve it once, store the answer in a table and look it up next time.',
    algorithms: [
      { art: 'knapsack', name: '0/1 knapsack', job: 'Pack the most value under a weight limit W.', cost: 'O(nW)' },
      { art: 'lcs', name: 'Longest common subsequence', job: 'Find what two sequences share, in order.', cost: 'O(mn)' },
      { art: 'floyd', name: 'Floyd–Warshall', job: 'Shortest paths between every pair of points.', cost: <>O(V<sup>3</sup>)</> },
    ],
  },
  {
    id: 'greedy', name: 'Greedy',
    idea: 'Take the best-looking option right now and never go back. It’s fast, and for the right problems you can prove it’s also correct.',
    algorithms: [
      { art: 'dijkstra', name: 'Dijkstra', job: 'Shortest paths from one start, no negative weights.', cost: 'O((V + E) log V)' },
      { art: 'kruskal', name: 'Kruskal', job: 'Connect everything using the cheapest edges.', cost: 'O(E log E)' },
      { art: 'huffman', name: 'Huffman coding', job: 'Short codes for common symbols, long for rare.', cost: 'O(n log n)' },
      { art: 'activity', name: 'Activity selection', job: 'Fit the most meetings into one room.', cost: 'O(n log n)' },
    ],
  },
  {
    id: 'backtracking', name: 'Backtracking',
    idea: 'Build a solution one choice at a time. The moment a choice can’t work, undo it and try the next.',
    algorithms: [
      { art: 'queens', name: 'N-queens', job: 'Place n queens so that none attack each other.', cost: 'O(n!)' },
      { art: 'coloring', name: 'Graph coloring', job: 'm colors, and no two neighbors alike.', cost: <>O(m<sup>V</sup>)</> },
      { art: 'subset', name: 'Subset sum', job: 'Pick the numbers that add up to a target.', cost: <>O(2<sup>n</sup>)</> },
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
              <h3>{a.name}</h3>
              <p>{a.job}</p>
              <p className="cost-line">{a.cost}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
