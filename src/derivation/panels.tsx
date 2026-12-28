import { useEffect, useMemo, useRef, useState, type FormEvent, type RefObject } from 'react'
import { Tex } from '../components/Tex'
import type { Cost } from '../solver/costs'
import type { Growth } from '../solver/growth'
import { solve, type Recurrence } from '../solver/model'
import { parseGuess } from '../solver/parse'
import { checkGuess, growthTable, type LevelShape } from '../solver/values'

/** The silhouette of the work: which level of the tree is widest decides the case. */
export function LevelPanel({ shape }: { shape: LevelShape }) {
  return (
    <section className="side" aria-label="Work on each level">
      <h3>Work on each level</h3>
      <table className="levels">
        <thead className="sr"><tr><th>Level</th><th>Share</th><th>Compared with the first call</th></tr></thead>
        <tbody>
          {shape.bars.map((bar) => (
            <tr key={bar.name}>
              <th scope="row">{bar.name}</th>
              <td><i style={{ width: `${Math.max(bar.share * 100, bar.share ? 0.8 : 0)}%` }} /></td>
              <td>{/[\\\d]/.test(bar.label) ? <Tex>{bar.label}</Tex> : bar.label}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>{shape.caption} <span className="side-note">Constants dropped.</span></p>
    </section>
  )
}

export function RatioPanel({ recurrence }: { recurrence: Recurrence }) {
  const { base, rows } = useMemo(() => growthTable(recurrence), [recurrence])
  return (
    <section className="side" aria-label="Check it with numbers">
      <h3>Check it with numbers</h3>
      <table className="numbers">
        <thead><tr><th><Tex>n</Tex></th><th><Tex>T(n)</Tex></th><th><Tex>T(n) / T(n-1)</Tex></th></tr></thead>
        <tbody>{rows.map((row) => <tr key={row.n}><td>{row.n}</td><td><Tex>{row.value}</Tex></td><td>{row.ratio}</td></tr>)}</tbody>
      </table>
      <p>Starting from <Tex>{base}</Tex>, each value divided by the one before closes in on the largest root.</p>
    </section>
  )
}

export function GuessPanel({ recurrence, guess, onGuess, refocus }: {
  recurrence: Recurrence
  guess: { text: string; growth: Growth } | null
  onGuess: (guess: { text: string; growth: Growth } | null) => void
  /** A new guess restarts the derivation and this panel with it, so it hands the cursor back. */
  refocus: RefObject<boolean>
}) {
  const [text, setText] = useState(guess?.text ?? '')
  const [error, setError] = useState<string | null>(null)
  const field = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (refocus.current) field.current!.focus({ preventScroll: true })
    refocus.current = false
  }, [refocus])
  const check = useMemo(() => checkGuess(recurrence, guess?.growth ?? solve(recurrence).growth), [recurrence, guess])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const result = parseGuess(text)
    setError(result.ok ? null : result.error)
    if (result.ok) onGuess({ text: text.trim(), growth: result.value })
  }

  return (
    <section className="side" aria-label="Your own guess">
      <h3>Try your own guess</h3>
      <form className="guess" onSubmit={submit} noValidate>
        <input
          ref={field}
          type="text"
          aria-label="Your guess for T(n)"
          placeholder="n^2"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          value={text}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'guess-error' : undefined}
          onChange={(event) => { setText(event.target.value); setError(null) }}
        />
        <button type="submit" className="ctl ctl-play">Test it</button>
        {guess && <button type="button" className="ctl" onClick={() => onGuess(null)}>Reset</button>}
        <p id="guess-error" role="alert">{error}</p>
      </form>
      {check.rows.length > 1 && (
        <table className="numbers">
          <thead><tr><th><Tex>n</Tex></th><th><Tex>{`T(n) \\div ${check.guess}`}</Tex></th></tr></thead>
          <tbody>{check.rows.map((row) => <tr key={row.n}><td><Tex>{row.n}</Tex></td><td><Tex>{row.ratio}</Tex></td></tr>)}</tbody>
        </table>
      )}
      <p>{check.verdict}</p>
    </section>
  )
}

/** Fills in one line of the count per step. */
export function CostPanel({ cost, row }: { cost: Cost; row: number }) {
  return (
    <section className="side" aria-label="How often each line runs">
      <h3>How often each line runs</h3>
      <table className="runs">
        <thead className="sr"><tr><th>Line</th><th>Times</th></tr></thead>
        <tbody>
          {cost.lines.map((line, i) => (
            <tr key={line.code} className={i + 1 === row ? 'on' : undefined}>
              <td><strong>{line.does}</strong><code>{line.code}</code></td>
              <td>{i < row ? <Tex>{line.runs}</Tex> : '?'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
