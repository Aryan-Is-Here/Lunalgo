import { use, useEffect } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { findSection, type Entry } from '../algorithms/catalog'
import { Action } from '../components/Action'
import { FitStack, type Line } from '../components/FitStack'
import { Tex } from '../components/Tex'
import type { AnyAlgorithm } from '../engine/types'
import { useTitle } from '../lib/useTitle'
import { Visualizer } from '../visualizer/Visualizer'
import { read } from '../solver'
import { linkFor, type SolverLink } from '../solver/links'
import { recurrenceTex } from '../solver/model'
import { NextUp, NotFound } from './NextUp'

// `use` needs the same promise on every render.
const loading = new Map<Entry, Promise<{ algorithm: AnyAlgorithm }>>()
function load(entry: Entry) {
  let promise = loading.get(entry)
  if (!promise) loading.set(entry, (promise = entry.load!()))
  return promise
}

export function AlgorithmPage() {
  const params = useParams()
  const section = findSection(params.section)
  const entry = section?.entries.find((e) => e.id === params.id)
  useTitle(entry?.name)

  if (!section || !entry) return <NotFound />
  if (!entry.load) {
    return (
      <NextUp title={entry.name} aside="(coming)" back={{ to: `/algorithms/${section.id}`, label: `Back to ${section.name}` }}>
        {entry.job} This visualizer isn’t built yet.
      </NextUp>
    )
  }
  return <Loaded key={entry.id} entry={entry} section={section} />
}

/** A long name takes two lines: on one it would be too small to read on a phone. */
const nameLines = (name: string): Line[] => {
  const cut = name.length > 20 ? name.lastIndexOf(' ') : -1
  return (cut < 0 ? [name] : [name.slice(0, cut), name.slice(cut + 1)]).map((text) => ({ text, face: 'wide' }))
}

const Points = ({ title, items }: { title: string; items: string[] }) => (
  <section>
    <h2>{title}</h2>
    <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
  </section>
)

function WhereFrom({ id, link }: { id: string; link: SolverLink }) {
  const recurrences = link.items.flatMap((item) => {
    const result = 'recurrence' in item && read(item.recurrence)
    return result && result.ok ? [{ label: item.label, tex: recurrenceTex(result.value.recurrence) }] : []
  })
  return (
    <section className="algo-solver" aria-labelledby="solver-title">
      <h2 id="solver-title">Where the cost comes from</h2>
      {recurrences.length > 0 && (
        <ul>
          {recurrences.map((r) => <li key={r.tex}>{r.label && <strong>{r.label}</strong>}<Tex>{r.tex}</Tex></li>)}
        </ul>
      )}
      <p>{link.note}</p>
      <Action to={`/recurrence-relations?algorithm=${id}#solve`}>
        {recurrences.length ? 'Solve this recurrence' : 'See the cost derivation'}
      </Action>
    </section>
  )
}

function Loaded({ entry, section }: { entry: Entry; section: { id: string; name: string } }) {
  const { algorithm } = use(load(entry))
  const { hash } = useLocation()
  const link = linkFor(entry.id)

  // On a direct visit the target only exists once this page has loaded.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    // Later hash changes are handled by the router-wide scroll.
  }, [])

  return (
    <article className="inner algo">
      <header className="inner-head">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link to="/algorithms">Algorithms</Link>
          <Link to={`/algorithms/${section.id}`}>{section.name}</Link>
        </nav>
        <FitStack as="h1" label={`${entry.name} ${algorithm.aside}`} lines={[...nameLines(entry.name), { text: algorithm.aside, face: 'tall' }]} />
        <div className="algo-about">{algorithm.about.map((text) => <p key={text}>{text}</p>)}</div>
        <Action to="#visualizer">Go to visualizer</Action>
      </header>

      <div className="algo-points">
        <Points title="Use it for" items={algorithm.uses} />
        <Points title="Advantages" items={algorithm.advantages} />
        <Points title="Disadvantages" items={algorithm.disadvantages} />
      </div>

      <table className="algo-costs">
        <caption className="sr">Time and space cost</caption>
        <tbody>
          {algorithm.costs.map((cost) => (
            <tr key={cost.label}>
              <th scope="row">{cost.label}</th>
              <td><Tex>{cost.tex}</Tex></td>
              <td>{cost.why}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <Visualizer algorithm={algorithm} />

      {link && <WhereFrom id={entry.id} link={link} />}
    </article>
  )
}
