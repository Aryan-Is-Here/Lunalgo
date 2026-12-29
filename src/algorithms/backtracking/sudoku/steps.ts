import { plural } from '../../../engine/text'
import type { Frame } from '../../../engine/types'
import { search, type SearchTree } from '../search'
import { related, type SudokuInput } from './input'

export type SudokuState = {
  size: 4 | 9
  /** The digits row by row. 0 is an empty cell. */
  cells: string
  /** The cell in this step, and the digit tried there. */
  at: number | null
  digit: number | null
  /** A cell that already holds that digit. */
  clash: number | null
}

export function sudokuFrames({ size, cells }: SudokuInput): Frame<SudokuState & { tree: SearchTree }>[] {
  const counts = { 'digits tried': 0, 'digits taken back': 0 }
  const run = search<SudokuState>('–')
  const grid = [...cells].map(Number)
  const last = size * size
  const row = (cell: number) => Math.floor(cell / size)
  const place = (cell: number) => `row ${row(cell)}, column ${cell % size}`

  const show = (tag: string, message: string, at: number | null, digit: number | null = null, clash: number | null = null) =>
    run.push({
      state: { size, cells: grid.join(''), at, digit, clash },
      vars: { cell: at, r: at === null ? null : row(at), c: at === null ? null : at % size, digit },
      counts,
      tag,
      message,
    })

  function solve(from: number, before: number | null): boolean {
    let cell = from
    while (cell < last && grid[cell]) cell++
    if (cell === last) {
      run.solved()
      show('solved', `No empty cell is left, so the puzzle is solved. That took ${plural(counts['digits tried'], 'digit')} to try.`, null)
      return true
    }
    show('next', `The ${before === null ? 'first' : 'next'} empty cell is ${place(cell)}.`, cell)
    for (let digit = 1; digit <= size; digit++) {
      counts['digits tried']++
      run.enter(`${digit}`)
      const clash = related(size, cell).find((i) => grid[i] === digit) ?? null
      if (clash !== null) {
        run.cut()
        show('check', `${digit} can’t go there: ${row(clash) === row(cell) ? 'its row' : clash % size === cell % size ? 'its column' : 'its box'} already has a ${digit}.`, cell, digit, clash)
        run.leave()
        continue
      }
      show('check', `${digit} is not in the row, the column or the box yet, so it may go there.`, cell, digit)
      grid[cell] = digit
      run.keep()
      show('place', `Write ${digit} into ${place(cell)} and move on.`, cell, digit)
      if (solve(cell + 1, cell)) return true
      grid[cell] = 0
      counts['digits taken back']++
      run.leave()
      show('remove', `Erase the ${digit} in ${place(cell)}. ${digit < size ? 'Try the next digit.' : 'That was the last digit.'}`, cell, digit)
    }
    show('stuck', before === null
      ? 'No digit works in the very first empty cell, so this puzzle has no solution.'
      : `No digit fits ${place(cell)}, so an earlier one must be wrong. Go back to ${place(before)}.`, cell)
    return false
  }

  solve(0, null)
  return run.finish()
}
