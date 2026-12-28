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
export const languageNames: Record<Language, string> = { cpp: 'C++', java: 'Java', c: 'C' }

export type Parsed<Input> = { ok: true; value: Input } | { ok: false; error: string }
export type FieldValues = Record<string, string>

export type InputSpec<Input> = {
  fields: { id: string; label: string; hint: string }[]
  initial: Input
  format: (input: Input) => FieldValues
  parse: (values: FieldValues) => Parsed<Input>
  random: () => Input
}

export type ViewProps<State> = { frame: Frame<State>; frames: Frame<State>[] }

/** What the solver button opens: a recurrence, or a stepped loop count. */
export type SolverLink =
  | { kind: 'recurrence'; recurrences: { label?: string; tex: string }[]; note: string }
  | { kind: 'cost'; note: string }

export type Algorithm<Input, State> = {
  /** The bracketed half of the headline. */
  aside: string
  about: string[]
  uses: string[]
  advantages: string[]
  disadvantages: string[]
  costs: { label: string; tex: string; why: string }[]
  solver: SolverLink
  input: InputSpec<Input>
  run: (input: Input) => Frame<State>[]
  code: Record<Language, string>
  View: ComponentType<ViewProps<State>>
  legend: { mark: string; label: string }[]
}

// The registry holds algorithms with different input and state types side by side.
export type AnyAlgorithm = Algorithm<any, any>
