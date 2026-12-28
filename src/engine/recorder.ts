import type { Frame } from './types'

export const FRAME_CAP = 3000

/** Collects frames. Each one is copied, so later changes can't reach back into it. */
export function recorder<State>(cap = FRAME_CAP) {
  const frames: Frame<State>[] = []
  const push = (frame: Frame<State>) => {
    if (frames.length >= cap) throw new Error(`More than ${cap} steps. Tighten the input limits.`)
    frames.push(structuredClone(frame))
  }
  return { frames, push }
}
