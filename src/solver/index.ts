import { characteristic } from './characteristic'
import type { Growth } from './growth'
import { master, variable } from './master'
import { classify, solve, type Answer, type Recurrence } from './model'
import { parseRecurrence, type Result } from './parse'
import { substitution } from './substitution'
import { tree } from './tree'
import type { Derivation, MethodId } from './types'

export type Solved = { recurrence: Recurrence; answer: Answer; methods: MethodId[] }

export const methodNames: Record<MethodId, string> = {
  variable: 'Change of variable',
  characteristic: 'Characteristic equation',
  master: 'Master Theorem',
  tree: 'Recursion tree',
  substitution: 'Substitution',
}

export function read(text: string): Result<Solved> {
  const parsed = parseRecurrence(text)
  if (!parsed.ok) return parsed
  const result = classify(parsed.value)
  if (!result.ok) return result
  const recurrence = result.value
  const { form } = recurrence.shape
  const special: MethodId[] = form === 'root' ? ['variable'] : form === 'linear' ? ['characteristic'] : []
  return { ok: true, value: { recurrence, answer: solve(recurrence), methods: [...special, 'master', 'tree', 'substitution'] } }
}

export function derive(r: Recurrence, method: MethodId, guess?: Growth): Derivation {
  if (method === 'variable') return variable(r)
  if (method === 'characteristic') return characteristic(r)
  if (method === 'master') return master(r)
  if (method === 'tree') return tree(r)
  return substitution(r, guess)
}
