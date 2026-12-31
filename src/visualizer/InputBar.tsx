import { useState, type FormEvent, type ReactNode } from 'react'
import type { FieldValues, InputSpec } from '../engine/types'

/** Typed input with a Run button, or a random one. Bad input explains itself and keeps the last run on screen. */
export function InputBar<Input>({ spec, onRun, children }: {
  spec: InputSpec<Input>
  /** `play` when the visitor pressed Run, so that the button visibly does something. */
  onRun: (input: Input, play: boolean) => void
  children?: ReactNode
}) {
  const [values, setValues] = useState(() => spec.format(spec.initial))
  const [error, setError] = useState<string | null>(null)

  const start = (input: Input, play = false) => {
    setValues(spec.format(input))
    setError(null)
    onRun(input, play)
  }

  const run = (event: FormEvent) => {
    event.preventDefault()
    const result = spec.parse(values)
    if (!result.ok) return setError(result.error)
    start(result.value, true)
  }

  const pick = (next: FieldValues) => {
    const result = spec.parse(next)
    start(result.ok ? result.value : (spec.adapt ?? spec.random)(next))
  }

  return (
    <form className="input-bar" onSubmit={run} noValidate>
      {spec.fields.map((field) => field.options && (
        <div key={field.id} className="options" role="group" aria-label={field.label}>
          {field.options.map((option) => (
            <button key={option.value} type="button" aria-pressed={values[field.id] === option.value} onClick={() => pick({ ...values, [field.id]: option.value })}>
              {option.label}
            </button>
          ))}
        </div>
      ))}
      {spec.fields.map((field) => !field.options && (field.shown?.(values) ?? true) && (
        <label key={field.id} data-short={field.short}>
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
      <button type="button" className="ctl" onClick={() => start(spec.random(values))}>Random</button>
      {children}
      <p className="input-error" id="input-error" role="alert">{error}</p>
    </form>
  )
}
