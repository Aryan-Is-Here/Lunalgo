import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { sections } from '../algorithms/catalog'
import { FitStack } from '../components/FitStack'
import { Tex } from '../components/Tex'
import { CostSolution, Solution } from '../derivation/Solution'
import { useTitle } from '../lib/useTitle'
import { read } from '../solver'
import { examples, linkFor, surprises, type SolverLink } from '../solver/links'
import { recurrenceTex } from '../solver/model'
import '../styles/solver.css'

const strip = (text: string) => text.replace(/^\s*T\(n\)\s*=\s*/i, '').trim()

const errorIn = (text: string) => { const result = read(text); return result.ok ? null : result.error }

/** The recurrence as typed, with a formatted preview that keeps up, and examples to pick instead. */
function Ask({ text, onSolve }: { text: string; onSolve: (text: string) => void }) {
  const [shown, setShown] = useState(text)
  const [value, setValue] = useState(text)
  const [error, setError] = useState(() => text && errorIn(text))
  if (text !== shown) {
    setShown(text)
    setValue(text)
    setError(text && errorIn(text))
  }
  const preview = useMemo(() => { const result = read(value); return result.ok ? recurrenceTex(result.value.recurrence) : null }, [value])

  const solve = (event: FormEvent) => {
    event.preventDefault()
    const problem = errorIn(value)
    setError(problem)
    if (!problem) onSolve(strip(value))
  }
  const pick = (ready: string) => {
    setValue(ready)
    setError(null)
    onSolve(ready)
  }
  const surprise = () => {
    const others = surprises.filter((s) => s !== text)
    pick(others[Math.floor(Math.random() * others.length)])
  }

  return (
    <>
      <form className="input-bar ask" onSubmit={solve} noValidate>
        <label>
          <span className="ask-label"><strong>Recurrence</strong>{preview ? <Tex>{preview}</Tex> : value.trim() && 'Not a recurrence yet'}</span>
          <input
            type="text"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="2T(n/2) + n"
            value={value}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'input-error' : undefined}
            onChange={(event) => { setValue(event.target.value); setError(null) }}
          />
        </label>
        <button type="submit" className="ctl ctl-play">Solve</button>
        <button type="button" className="ctl" onClick={surprise}>Random</button>
        <p className="input-error" id="input-error" role="alert">{error}</p>
      </form>
      <div className="chips" role="group" aria-label="Examples">
        {examples.map((example) => <button key={example} type="button" aria-pressed={example === text} onClick={() => pick(example)}>{example}</button>)}
      </div>
    </>
  )
}

function From({ id, link, at, onPick }: { id: string; link: SolverLink; at: number; onPick: (at: number) => void }) {
  const section = sections.find((s) => s.entries.some((e) => e.id === id))!
  const entry = section.entries.find((e) => e.id === id)!
  return (
    <div className="from">
      <h2>{entry.load ? <Link to={`/algorithms/${section.id}/${id}`}>{entry.name}</Link> : entry.name}</h2>
      {link.items.length > 1 && (
        <div className="chips" role="group" aria-label="Case">
          {link.items.map((item, i) => <button key={item.label} type="button" aria-pressed={i === at} onClick={() => onPick(i)}>{item.label}</button>)}
        </div>
      )}
      <p>{link.note}</p>
    </div>
  )
}

export function SolverPage() {
  useTitle('Recurrence relations')
  const [params, setParams] = useSearchParams()
  const { hash } = useLocation()

  // The address holds what is being solved, so it can be shared and reloaded.
  const typed = params.get('r')
  const id = typed === null ? params.get('algorithm') : null
  const link = linkFor(id)
  const wanted = Number(params.get('case') ?? 1) - 1
  const at = link?.items[wanted] ? wanted : 0
  const item = link?.items[at]
  const cost = item && 'cost' in item ? item.cost : null
  const text = typed ?? (item ? ('recurrence' in item ? item.recurrence : '') : examples[0])
  const solved = useMemo(() => { const result = read(text); return result.ok ? result.value : null }, [text])

  const go = (next: Record<string, string>) => setParams(next, { replace: true, state: { stay: true } })

  // On a direct visit the target only exists once this page has loaded.
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView() }, [])

  return (
    <div className="inner">
      <header className="inner-head">
        <FitStack as="h1" label="Recurrences (solved line by line)" lines={[{ text: 'Recurrences', face: 'wide' }, { text: '(solved line by line)', face: 'tall' }]} />
        <p className="lede">Type a recurrence, pick a method and follow the reasoning at your own speed, all the way to the running time.</p>
      </header>
      <div className="solver" id="solve">
        <h2 className="sr">Solver</h2>
        {id && link && <From id={id} link={link} at={at} onPick={(i) => go({ algorithm: id, case: `${i + 1}` })} />}
        <Ask text={text} onSolve={(r) => go({ r })} />
        <p className="sr" role="status">{solved && `Solved ${text}`}</p>
        {cost && <CostSolution cost={cost} />}
        {!cost && solved && <Solution key={text} solved={solved} />}
      </div>
    </div>
  )
}
