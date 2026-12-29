import { randomInt, shuffled } from '../../../engine/input'
import type { FieldValues, InputSpec, Parsed } from '../../../engine/types'
import { followable, LONGEST, stepsOf } from '../search'
import { sudokuFrames } from './steps'

export type SudokuInput = {
  size: 4 | 9
  /** The digits row by row. 0 is an empty cell. */
  cells: string
}

const sizeOf = (values: FieldValues): 4 | 9 => (values.size === '9' ? 9 : 4)
export const boxOf = (size: 4 | 9) => (size === 9 ? 3 : 2)

/** The other cells in the same row, column or box. */
export function related(size: 4 | 9, cell: number) {
  const box = boxOf(size)
  const [r, c] = [Math.floor(cell / size), cell % size]
  const inBox = (a: number, b: number) => Math.floor(a / box) === Math.floor(b / box)
  return Array.from({ length: size * size }, (_, i) => i).filter((i) => {
    const [y, x] = [Math.floor(i / size), i % size]
    return i !== cell && (y === r || x === c || (inBox(y, r) && inBox(x, c)))
  })
}

function parse(values: FieldValues): Parsed<SudokuInput> {
  const size = sizeOf(values)
  const fail = (error: string): Parsed<SudokuInput> => ({ ok: false, error })
  const cells = values.grid.replace(/[\s,;|/]+/g, '').replace(/[._*-]/g, '0')

  const bad = [...cells].find((x) => !/\d/.test(x) || Number(x) > size)
  if (bad) return fail(`“${bad}” doesn’t belong here. Use the digits 1 to ${size}, and a dot for an empty cell.`)
  if (cells.length !== size * size) return fail(`That’s ${cells.length} cells. A ${size} × ${size} grid has ${size * size}, written row by row.`)
  for (const [i, x] of [...cells].entries()) {
    const twin = x === '0' ? undefined : related(size, i).find((j) => j > i && cells[j] === x)
    if (twin === undefined) continue
    const [r, c, y] = [Math.floor(i / size), i % size, Math.floor(twin / size)]
    return fail(`The ${x} is there twice in ${y === r ? `row ${r}` : twin % size === c ? `column ${c}` : `the box around row ${r}, column ${c}`}. Rows and columns are counted from 0.`)
  }
  const value = { size, cells }
  if (!followable(() => sudokuFrames(value))) return fail(`Solving this one takes more than ${LONGEST} steps. Fill in a few more cells.`)
  return { ok: true, value }
}

/** Shuffles a solved grid in ways that keep it valid, then empties some cells. */
function puzzle(size: 4 | 9, empty: number): SudokuInput {
  const box = boxOf(size)
  const groups = () => shuffled(Array.from({ length: box }, (_, i) => i)).flatMap((g) => shuffled(Array.from({ length: box }, (_, i) => g * box + i)))
  const [rows, columns, digits] = [groups(), groups(), shuffled(Array.from({ length: size }, (_, i) => i + 1))]
  const cells = rows.flatMap((r) => columns.map((c) => digits[(r * box + Math.floor(r / box) + c) % size]))
  for (const i of shuffled(cells.map((_, i) => i)).slice(0, empty)) cells[i] = 0
  return { size, cells: cells.join('') }
}

function random(now?: FieldValues): SudokuInput {
  const size = now ? sizeOf(now) : Math.random() < 0.7 ? 4 : 9
  for (;;) {
    const value = size === 4 ? puzzle(4, randomInt(8, 11)) : puzzle(9, randomInt(12, 22))
    if (stepsOf(() => sudokuFrames(value)) < 400) return value
  }
}

export const input: InputSpec<SudokuInput> = {
  fields: [
    { id: 'size', label: 'Size', hint: '', options: [{ value: '4', label: '4 × 4' }, { value: '9', label: '9 × 9' }] },
    { id: 'grid', label: 'Your grid', hint: 'row by row, with a dot for each empty cell' },
  ],
  initial: { size: 4, cells: '0402003440002003' },
  format: ({ size, cells }) => ({
    size: `${size}`,
    grid: Array.from({ length: size }, (_, r) => cells.slice(r * size, (r + 1) * size).replaceAll('0', '.')).join(' '),
  }),
  parse,
  random,
}
