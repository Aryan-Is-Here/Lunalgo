import { plural } from '../../../engine/text'
import type { Frame } from '../../../engine/types'
import { search, type SearchTree } from '../search'
import type { SubsetInput } from './input'

export type SubsetState = {
  numbers: number[]
  target: number
  /** For each number decided so far, whether it is in. */
  taken: boolean[]
  /** The number decided in this step. */
  at: number | null
  found: number[][]
}

export function subsetFrames({ numbers, target }: SubsetInput): Frame<SubsetState & { tree: SearchTree }>[] {
  const counts = { calls: 0, 'subsets found': 0 }
  const run = search<SubsetState>('0')
  const taken: boolean[] = []
  const found: number[][] = []
  const picked = () => numbers.filter((_, i) => taken[i])

  const show = (tag: string, message: string, i: number | null = null, sum: number | null = null, rest: number | null = null, at: number | null = null) =>
    run.push({ state: { numbers, target, taken, at, found }, vars: { target, i, sum, rest }, counts, tag, message })

  function look(i: number, sum: number, rest: number) {
    counts.calls++
    if (sum === target) {
      found.push(picked())
      counts['subsets found']++
      run.solved()
      show('found', `${picked().join(' + ')} = ${target}. That’s a solution. Adding more would only go past it, so go back.`, i, sum, rest)
      return
    }
    if (sum > target) {
      run.cut()
      show('over', `${sum} is already more than ${target}. Every number is positive, so nothing below here can work.`, i, sum, rest)
      return
    }
    if (sum + rest < target) {
      run.cut()
      show('under', rest
        ? `Even with everything left, the sum would only reach ${sum} + ${rest} = ${sum + rest}. That’s less than ${target}, so stop here.`
        : `Nothing is left to add, and ${sum} is less than ${target}. Stop here.`, i, sum, rest)
      return
    }
    const x = numbers[i]
    taken.push(true)
    run.enter(`${sum + x}`, `+${x}`)
    show('take', `Take ${x}. The sum becomes ${sum + x}.`, i, sum + x, rest - x, i)
    look(i + 1, sum + x, rest - x)
    run.leave()
    taken[i] = false
    run.enter(`${sum}`)
    show('skip', `Now without ${x}. The sum stays at ${sum}.`, i, sum, rest - x, i)
    look(i + 1, sum, rest - x)
    run.leave()
    taken.pop()
  }

  const all = numbers.reduce((sum, x) => sum + x, 0)
  show('start', `Find every way to make ${target} from these numbers. For each one there are two choices: take it, or leave it out.`, 0, 0, all)
  look(0, 0, all)
  run.leave()
  const calls = `${plural(counts.calls, 'call')} instead of the ${2 ** (numbers.length + 1) - 1} of a full tree`
  show('done', found.length
    ? `Everything has been tried: ${plural(found.length, 'subset adds', 'subsets add')} up to ${target}. That took ${calls}.`
    : `Everything has been tried, and nothing adds up to ${target}. That took ${calls}.`)
  return run.finish()
}
