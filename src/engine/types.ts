import type { ComponentType } from 'react'

export type Vars = Record<string, string | number | null>

/** One complete picture of a running algorithm. Going back is showing an earlier frame. */
export type Frame<State> = {
  /** Everything the view needs, including what is active, compared or settled. */
  state: State
  /** Variables in scope. `null` means not set yet, which keeps the list from jumping. */
  vars: Vars
  /** Running totals, such as comparisons. */
  counts: Record<string, number>
  /** Which `//@tag` lines of the source are running. */
  tag: string
  /** One sentence on what just happened. */
  message: string
}

export const languages = ['cpp', 'java', 'c'] as const
export type Language = (typeof languages)[number]
export type Sources = Record<Language, string>
export const languageNames: Record<Language, string> = { cpp: 'C++', java: 'Java', c: 'C' }

export type Parsed<Input> = { ok: true; value: Input } | { ok: false; error: string }
export type FieldValues = Record<string, string>

export type Field = {
  id: string
  label: string
  hint: string
  /** Buttons to pick from instead of a text box. Picking one runs it at once. */
  options?: { value: string; label: string }[]
  /** A box for a single number. */
  short?: boolean
  /** Hides a field that the picked option has no use for. */
  shown?: (values: FieldValues) => boolean
}

export type InputSpec<Input> = {
  fields: Field[]
  initial: Input
  format: (input: Input) => FieldValues
  parse: (values: FieldValues) => Parsed<Input>
  /** Keeps the picked options in `now`, if given. */
  random: (now?: FieldValues) => Input
  /** An input for a newly picked option that the typed values don’t fit. Random if missing. */
  adapt?: (values: FieldValues) => Input
}

export type ViewProps<State> = {
  frame: Frame<State>
  frames: Frame<State>[]
  /** Jumps to a step. */
  seek?: (index: number) => void
}

export type Algorithm<Input, State> = {
  /** The bracketed half of the headline. */
  aside: string
  about: string[]
  uses: string[]
  advantages: string[]
  disadvantages: string[]
  costs: { label: string; tex: string; why: string }[]
  input: InputSpec<Input>
  run: (input: Input) => Frame<State>[]
  code: Sources | ((input: Input) => Sources)
  View: ComponentType<ViewProps<State>>
  legend: { mark: string; label: string }[]
}

// The registry holds algorithms with different input and state types side by side.
export type AnyAlgorithm = Algorithm<any, any>
