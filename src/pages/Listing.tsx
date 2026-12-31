import { Fragment } from 'react'
import { Link, useParams } from 'react-router-dom'
import { findSection, sections, total, type Entry, type Section } from '../algorithms/catalog'
import { Action } from '../components/Action'
import { FitStack } from '../components/FitStack'
import { useTitle } from '../lib/useTitle'
import { NotFound } from './NextUp'

/** Turns `O(n^2)` into O(n²), up to the next space or bracket. */
const Time = ({ children }: { children: string }) => (
  <>{children.split(/\^([\w.]+)/).map((part, i) => <Fragment key={i}>{i % 2 ? <sup>{part}</sup> : part}</Fragment>)}</>
)

function Row({ entry, section }: { entry: Entry; section: string }) {
  const body = (
    <>
      <strong>{entry.name}</strong>
      <span className="row-job">{entry.job}</span>
      <span className="row-time">{entry.load ? <Time>{entry.time}</Time> : 'Coming'}</span>
    </>
  )
  return entry.load
    ? <li><Link className="row" to={`/algorithms/${section}/${entry.id}`}>{body}</Link></li>
    : <li><div className="row row-coming">{body}</div></li>
}

const Rows = ({ section }: { section: Section }) => (
  <ul className="rows">{section.entries.map((entry) => <Row key={entry.id} entry={entry} section={section.id} />)}</ul>
)

export function AlgorithmsPage() {
  useTitle('Algorithms')
  return (
    <div className="inner">
      <header className="inner-head">
        <FitStack as="h1" label="Algorithms (pick one)" lines={[{ text: 'Algorithms', face: 'wide' }, { text: '(pick one)', face: 'tall' }]} />
        <p className="lede">
          {total} algorithms in six sections. Give one your own input, then step forward, back or pause while the
          running line of code lights up. New here? Merge sort is a good first one.
        </p>
        <Action to="/algorithms/sorting/merge-sort#visualizer">Start with merge sort</Action>
      </header>
      {sections.map((section) => (
        <section key={section.id} className="listing" id={section.id}>
          <div className="listing-head">
            <h2><Link to={`/algorithms/${section.id}`}>{section.name}</Link></h2>
            <p>{section.idea}</p>
          </div>
          <Rows section={section} />
        </section>
      ))}
    </div>
  )
}

export function SectionPage() {
  const section = findSection(useParams().section)
  useTitle(section?.name)
  if (!section) return <NotFound />
  return (
    <div className="inner">
      <header className="inner-head">
        <nav className="crumbs" aria-label="Breadcrumb"><Link to="/algorithms">Algorithms</Link></nav>
        <FitStack key={section.id} as="h1" label={`${section.name} ${section.aside}`} lines={[{ text: section.name, face: 'tall' }, { text: section.aside, face: 'wide' }]} />
        <p className="lede">{section.idea}</p>
      </header>
      <section className="listing listing-solo" aria-label={`${section.name} algorithms`}><Rows section={section} /></section>
    </div>
  )
}
