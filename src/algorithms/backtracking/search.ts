import { recorder } from '../../engine/recorder'
import type { Frame } from '../../engine/types'

/** One choice that was tried. Its index is its place in the order of trying. */
export type Try = {
  parent: number | null
  label: string
  /** Written on the line that leads to it. */
  note?: string
  /** The step that shows it on the board. */
  step: number
}

/** The state space tree so far. */
export type SearchTree = {
  /** Every choice of the whole run. The same list in all frames. */
  tries: Try[]
  /**
   * One character for each choice made so far: `o` still open, `x` ruled out at once,
   * `-` given up, `*` a solution, `+` on the way to one.
   */
  fates: string
  /** The current choice, or -1 for none. */
  at: number
}

/** Longer searches are refused, because nobody can follow them. */
export const LONGEST = 700

/** Records a run together with its state space tree. */
export function search<State>(root: string) {
  type Full = State & { tree: SearchTree }
  const { frames, push } = recorder<Full>(LONGEST)
  const tries: Try[] = [{ parent: null, label: root, step: 0 }]
  const fates = ['o']
  let at = 0

  return {
    /** Tries a choice below the current one. */
    enter(label: string, note?: string) {
      tries.push({ parent: at, label, note, step: frames.length })
      fates.push('o')
      at = tries.length - 1
    },
    /** The choice holds. From now on it stands for the board of the next step. */
    keep() {
      tries[at].step = frames.length
    },
    cut() {
      fates[at] = 'x'
    },
    solved() {
      fates[at] = '*'
      for (let i = tries[at].parent; i !== null; i = tries[i].parent) fates[i] = '+'
    },
    /** Goes back to the choice before. */
    leave() {
      if (fates[at] === 'o') fates[at] = '-'
      at = tries[at].parent ?? -1
    },
    push(frame: Omit<Frame<State>, 'state'> & { state: State }) {
      push({ ...frame, state: { ...frame.state, tree: { tries: [], fates: fates.join(''), at } } })
    },
    finish() {
      // Only known in full now, and never changed again.
      for (const frame of frames) frame.state.tree.tries = tries
      return frames
    },
  }
}

/** How many steps a run has. Infinite if there are too many to follow. */
export function stepsOf(run: () => unknown[]) {
  try {
    return run().length
  } catch {
    return Infinity
  }
}

export const followable = (run: () => unknown[]) => stepsOf(run) < Infinity
