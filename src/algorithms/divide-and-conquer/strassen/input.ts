import { randomInt } from '../../../engine/input'
import type { FieldValues, InputSpec, Parsed } from '../../../engine/types'

export type Matrix = number[][]
export type StrassenInput = { size: 2 | 4; A: Matrix; B: Matrix }

const LIMIT = 9
const sizeOf = (values: FieldValues) => (values.size === '4' ? 4 : 2)
const write = (matrix: Matrix) => matrix.map((row) => row.join(' ')).join('; ')

/** Rows can be split by semicolons or just run on. */
function read(name: string, text: string, size: number): Parsed<Matrix> {
  const fail = (error: string): Parsed<Matrix> => ({ ok: false, error })
  const parts = text.split(/[\s,;]+/).filter(Boolean)
  const bad = parts.find((part) => !/^[+-]?\d+$/.test(part))
  if (bad !== undefined) return fail(`In ${name}, “${bad}” isn’t a whole number.`)
  if (parts.length !== size * size) return fail(`A ${size} × ${size} matrix has ${size * size} numbers. ${name} has ${parts.length}.`)
  const rows = text.split(';').map((row) => row.split(/[\s,]+/).filter(Boolean)).filter((row) => row.length)
  if (rows.length > 1 && (rows.length !== size || rows.some((row) => row.length !== size))) return fail(`${name} needs ${size} rows of ${size} numbers, with a semicolon between rows.`)
  const numbers = parts.map((part) => Number(part) || 0)
  const outside = numbers.find((n) => Math.abs(n) > LIMIT)
  if (outside !== undefined) return fail(`In ${name}, ${outside} is out of range. Use numbers from -${LIMIT} to ${LIMIT}.`)
  return { ok: true, value: Array.from({ length: size }, (_, row) => numbers.slice(row * size, (row + 1) * size)) }
}

const randomMatrix = (size: number): Matrix => Array.from({ length: size }, () => Array.from({ length: size }, () => randomInt(0, LIMIT)))

export const input: InputSpec<StrassenInput> = {
  fields: [
    { id: 'size', label: 'Size', hint: '', options: [{ value: '2', label: '2 × 2' }, { value: '4', label: '4 × 4' }] },
    { id: 'A', label: 'Matrix A', hint: 'row by row, -9 to 9' },
    { id: 'B', label: 'Matrix B', hint: 'row by row, -9 to 9' },
  ],
  initial: { size: 2, A: [[1, 3], [7, 5]], B: [[6, 8], [4, 2]] },
  format: ({ size, A, B }) => ({ size: `${size}`, A: write(A), B: write(B) }),
  parse: (values) => {
    const size = sizeOf(values)
    const A = read('A', values.A, size)
    if (!A.ok) return A
    const B = read('B', values.B, size)
    return B.ok ? { ok: true, value: { size, A: A.value, B: B.value } } : B
  },
  random: (now) => {
    const size = now ? sizeOf(now) : Math.random() < 0.5 ? 2 : 4
    return { size, A: randomMatrix(size), B: randomMatrix(size) }
  },
}
