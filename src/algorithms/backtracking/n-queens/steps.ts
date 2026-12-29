import { plural } from '../../../engine/text'
import type { Frame } from '../../../engine/types'
import { search, type SearchTree } from '../search'

export type QueensState = {
  n: number
  /** The column of the queen in each row so far. */
  queen: number[]
  /** The square in this step. */
  at: [number, number] | null
  /** Rows of the queens that attack it. */
  attackers: number[]
}

export function queensFrames(n: number): Frame<QueensState & { tree: SearchTree }>[] {
  const counts = { 'squares tried': 0, 'queens taken back': 0 }
  const run = search<QueensState>('–')
  const queen: number[] = []

  const show = (tag: string, message: string, row: number | null, col: number | null, attackers: number[] = []) =>
    run.push({ state: { n, queen, at: row === null || col === null ? null : [row, col], attackers }, vars: { n, row, col }, counts, tag, message })

  function place(row: number): boolean {
    if (row === n) {
      run.solved()
      show('solved', n === 1 ? 'One queen has nobody to attack. Done.' : `All ${n} queens are on the board and none attacks another. That took ${plural(counts['squares tried'], 'square')} to try.`, null, null)
      return true
    }
    for (let col = 0; col < n; col++) {
      counts['squares tried']++
      run.enter(`${col}`)
      const attackers = queen.flatMap((c, r) => (c === col || Math.abs(c - col) === row - r ? [r] : []))
      if (attackers.length) {
        run.cut()
        const by = attackers[0]
        show('check', `Row ${row}, column ${col}: the queen in row ${by} attacks it ${queen[by] === col ? 'straight down the column' : 'along a diagonal'}.`, row, col, [by])
        run.leave()
        continue
      }
      show('check', row === 0 ? `Row 0, column ${col}: the board is empty, so nothing attacks it.` : `Row ${row}, column ${col}: no queen attacks it.`, row, col)
      queen.push(col)
      run.keep()
      show('place', `Put a queen on row ${row}, column ${col}.${row + 1 < n ? ` Then go on to row ${row + 1}.` : ''}`, row, col)
      if (place(row + 1)) return true
      queen.pop()
      counts['queens taken back']++
      run.leave()
      show('remove', `Take the queen in row ${row} off column ${col} again.${col + 1 < n ? ' Try the next column.' : ' That was the last column.'}`, row, col)
    }
    show('stuck', row === 0
      ? `Every column of row 0 has been tried, so ${n} queens can’t be placed on this board.`
      : `No column of row ${row} works with the queens above it. Go back to row ${row - 1}.`, row, null)
    return false
  }

  show('start', `Place ${plural(n, 'queen')} on a ${n} by ${n} board so that no two share a row, a column or a diagonal. Each row gets one, starting at the top.`, null, null)
  place(0)
  return run.finish()
}
