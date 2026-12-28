import { randomInt } from '../../../engine/input'
import type { InputSpec, Parsed } from '../../../engine/types'

export type LcsInput = { a: string; b: string }
const LONG = 9

function read(name: string, typed: string): Parsed<string> {
  const text = typed.trim().toUpperCase()
  const strange = [...text].find((character) => !/[A-Z0-9]/.test(character))
  if (strange) return { ok: false, error: `${name} contains “${strange}”. Use letters and digits only.` }
  if (!text) return { ok: false, error: `${name} is empty. Enter 1 to ${LONG} letters or digits.` }
  if (text.length > LONG) return { ok: false, error: `${name} has ${text.length} characters. Use up to ${LONG} so the table stays readable.` }
  return { ok: true, value: text }
}

const word = (letters: string) => Array.from({ length: randomInt(5, 8) }, () => letters[randomInt(0, letters.length - 1)]).join('')

export const input: InputSpec<LcsInput> = {
  fields: [
    { id: 'a', label: 'First', hint: `1 to ${LONG} letters or digits` },
    { id: 'b', label: 'Second', hint: `1 to ${LONG} letters or digits` },
  ],
  initial: { a: 'ABCBDAB', b: 'BDCABA' },
  format: ({ a, b }) => ({ a, b }),
  parse: (values) => {
    const a = read('The first', values.a)
    if (!a.ok) return a
    const b = read('The second', values.b)
    return b.ok ? { ok: true, value: { a: a.value, b: b.value } } : b
  },
  random: () => {
    // Few letters make for long matches. DNA has four.
    const letters = Math.random() < 0.5 ? 'ACGT' : 'ABCDE'
    return { a: word(letters), b: word(letters) }
  },
}
