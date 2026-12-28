import { useState, type FormEvent } from 'react'
import type { InputSpec } from '../engine/types'

/** Typed input with a Run button, or a random one. Bad input explains itself and keeps the last run on screen. */
export function InputBar<Input>({ spec, onRun }: { spec: InputSpec<Input>; onRun: (input: Input) => void }) {
  const [values, setValues] = useState(() => spec.format(spec.initial))
  const [error, setError] = useState<string | null>(null)

  const run = (event: FormEvent) => {
    event.preventDefault()
    const result = spec.parse(values)
    setError(result.ok ? null : result.error)
    if (!result.ok) return
    setValues(spec.format(result.value))
    onRun(result.value)
  }

  const randomize = () => {
    const input = spec.random()
    setValues(spec.format(input))
    setError(null)
    onRun(input)
  }

  return (
    <form className="input-bar" onSubmit={run} noValidate>
      {spec.fields.map((field) => (
        <label key={field.id}>
          <span><strong>{field.label}</strong> {field.hint}</span>
          <input
            type="text"
            autoComplete="off"
            spellCheck={false}
            value={values[field.id]}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'input-error' : undefined}
            onChange={(event) => { setValues({ ...values, [field.id]: event.target.value }); setError(null) }}
          />
        </label>
      ))}
      <button type="submit" className="ctl ctl-play">Run</button>
      <button type="button" className="ctl" onClick={randomize}>Random</button>
      <p className="input-error" id="input-error" role="alert">{error}</p>
    </form>
  )
}
