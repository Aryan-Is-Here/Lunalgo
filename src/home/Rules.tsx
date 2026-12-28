import { useState } from 'react'
import { FitStack } from '../components/FitStack'
import { Tabs } from '../components/Tabs'

const rules = [
  {
    id: 'input', label: 'Input', lines: [0], cells: ['0a', '0b'],
    claim: 'It starts with something.',
    why: 'Zero or more values, handed over before the first step runs. Here it’s two whole numbers: 48 and 18.',
  },
  {
    id: 'output', label: 'Output', lines: [3], cells: ['3a'],
    claim: 'It leaves you an answer.',
    why: 'At least one result, tied to the input by a rule you can state. Here it’s the largest number that divides both: 6.',
  },
  {
    id: 'definite', label: 'Definiteness', lines: [2], cells: ['1a', '1b'],
    claim: 'Every step means one thing.',
    why: 'No judgment calls. The new a is the old b, and the new b is the remainder. Two people following along write down the same numbers.',
  },
  {
    id: 'finite', label: 'Finiteness', lines: [1], cells: ['0b', '1b', '2b', '3b'],
    claim: 'It has to stop.',
    why: 'b shrinks on every pass and can’t go below 0, so the loop must end. This input takes three passes.',
  },
  {
    id: 'effective', label: 'Effectiveness', lines: [2], cells: ['2a', '2b'],
    claim: 'You could do it by hand.',
    why: 'Each operation is basic enough to finish exactly, with pencil and paper. Division with a remainder qualifies.',
  },
]

const code = ['gcd(a, b)', 'while b is not 0', 'a, b = b, a mod b', 'return a']
const trace = [[48, 18], [18, 12], [12, 6], [6, 0]]

export function Rules() {
  const [id, setId] = useState('input')
  const rule = rules.find((r) => r.id === id)!

  return (
    <section className="rules" id="rules">
      <FitStack
        label="Five rules (no exceptions)"
        lines={[{ text: 'Five rules', face: 'wide' }, { text: '(no exceptions)', face: 'tall' }]}
      />
      <p className="lede">
        Donald Knuth’s checklist. A procedure that misses one isn’t an algorithm. Test all five on the oldest one still in
        use: Euclid’s, from around 300 BC.
      </p>
      <div className="rules-card">
        <Tabs className="pills pills-stack" label="The five rules" panel="rule" items={rules} value={id} onChange={setId} />
        <div className="rules-text" role="tabpanel" id="rule" aria-labelledby={`rule-${id}`}>
          <h3>{rule.claim}</h3>
          <p>{rule.why}</p>
        </div>
        <figure className="euclid">
          <ol className="code" aria-label="Euclid’s algorithm">
            {code.map((line, i) => (
              <li key={line} className={rule.lines.includes(i) ? 'on' : ''} data-depth={[0, 1, 2, 1][i]}>{line}</li>
            ))}
          </ol>
          <table>
            <caption className="sr">Values of a and b after each pass, starting from 48 and 18</caption>
            <thead><tr><th scope="col">Pass</th><th scope="col">a</th><th scope="col">b</th></tr></thead>
            <tbody>
              {trace.map(([a, b], i) => (
                <tr key={i}>
                  <th scope="row">{i === 0 ? 'Start' : i}</th>
                  <td className={rule.cells.includes(`${i}a`) ? 'on' : ''}>{a}</td>
                  <td className={rule.cells.includes(`${i}b`) ? 'on' : ''}>{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </figure>
      </div>
    </section>
  )
}
