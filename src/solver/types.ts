export type MethodId = 'variable' | 'characteristic' | 'master' | 'tree' | 'substitution'

/** One line of a derivation. Text between dollar signs is math. */
export type Step = {
  text: string
  tex?: string[]
  /** `fail`: the argument breaks here. `answer`: this is the result. */
  mark?: 'fail' | 'answer'
  /** How much of the recursion tree to show: a row index, or `leaves`. */
  row?: number
}

export type Derivation =
  | { applies: true; steps: Step[] }
  | { applies: false; reason: string; instead: MethodId }
