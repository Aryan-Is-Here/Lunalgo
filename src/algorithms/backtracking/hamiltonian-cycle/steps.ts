import { letter } from '../../../engine/text'
import type { Frame } from '../../../engine/types'
import type { Edge, Graph } from '../../graph'
import { search, type SearchTree } from '../search'

export type CycleState = {
  n: number
  edges: Edge[]
  /** The vertices visited so far, in order. Ends with A again once the cycle is closed. */
  path: number[]
  /** The vertex in this step. */
  at: number | null
  /** Whether there is a way to it from the end of the path. `null` if that isn’t the question. */
  joined: boolean | null
}

export function cycleFrames({ n, edges }: Graph): Frame<CycleState & { tree: SearchTree }>[] {
  const counts = { 'vertices tried': 0, 'steps taken back': 0 }
  const run = search<CycleState>('A')
  const path = [0]
  const has = (u: number, v: number) => edges.some((e) => (e.u === u && e.v === v) || (e.u === v && e.v === u))
  const names = () => path.map(letter).join('–')

  const show = (tag: string, message: string, at: number | null = null, joined: boolean | null = null) =>
    run.push({
      state: { n, edges, path, at, joined },
      vars: { path: path.map(letter).join(''), last: letter(path.at(-1)!), v: at === null ? null : letter(at) },
      counts,
      tag,
      message,
    })

  function extend(): boolean {
    const last = path.at(-1)!
    if (path.length === n) {
      run.enter('A')
      if (!has(last, 0)) {
        run.cut()
        show('close', `Every vertex is on the path, but no edge leads from ${letter(last)} back to A. So this is not a cycle.`, 0, false)
        run.leave()
        return false
      }
      path.push(0)
      run.solved()
      show('close', `Every vertex is on the path, and an edge leads from ${letter(last)} back to A. The cycle is ${names()}.`)
      return true
    }
    for (let v = 1; v < n; v++) {
      if (path.includes(v)) continue
      counts['vertices tried']++
      run.enter(letter(v))
      if (!has(last, v)) {
        run.cut()
        show('check', `There is no edge from ${letter(last)} to ${letter(v)}.`, v, false)
        run.leave()
        continue
      }
      show('check', `An edge leads from ${letter(last)} to ${letter(v)}, which is not on the path yet.`, v, true)
      path.push(v)
      run.keep()
      show('step', `Go to ${letter(v)}. The path is ${names()}.`)
      if (extend()) return true
      path.pop()
      counts['steps taken back']++
      run.leave()
      show('remove', `Step back from ${letter(v)} to ${letter(last)} and try the next vertex.`, v)
    }
    show('stuck', last === 0
      ? 'Every path from A has been tried, so this graph has no Hamiltonian cycle.'
      : `Nowhere left to go from ${letter(last)}, and not every vertex has been visited. Go back to ${letter(path.at(-2)!)}.`)
    return false
  }

  show('start', 'Start at A. The path has to visit every vertex once and then return here. It doesn’t matter where a cycle starts, so A is as good as any.')
  extend()
  return run.finish()
}
