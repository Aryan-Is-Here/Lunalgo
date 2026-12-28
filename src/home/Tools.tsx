import { Action } from '../components/Action'
import { FitStack } from '../components/FitStack'

const bars = [38, 62, 24, 86, 50, 100, 72]

export function Tools() {
  return (
    <section className="tools" id="tools">
      <FitStack label="Your turn" lines={[{ text: 'Your turn', face: 'wide' }]} />
      <div className="tools-grid">
        <article className="cut-arch panel">
          <h3>Recurrence Relations Solver</h3>
          <p>Turn a recursive running time into a growth rate, and see each line of the working.</p>
          <div className="figure formula" role="img" aria-label="T of n equals 2 T of n over 2, plus n, which is O of n log n">
            <span>T(n) = 2T(n/2) + n</span>
            <strong>O(n log n)</strong>
          </div>
          <Action to="/recurrence-relations">Open the solver</Action>
        </article>
        <article className="cut-arch panel">
          <h3>Algorithms</h3>
          <p>Run an algorithm on your own input and step through every comparison, swap and visit.</p>
          <div className="figure bars" role="img" aria-label="Bars of different heights, part way through being sorted">
            {bars.map((h, i) => <i key={i} className={i === 3 || i === 4 ? 'on' : ''} style={{ height: `${h}%` }} />)}
          </div>
          <Action to="/algorithms">Open algorithms</Action>
        </article>
      </div>
    </section>
  )
}
