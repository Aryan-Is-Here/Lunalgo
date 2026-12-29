import type { Algorithm } from '../../../engine/types'
import type { SearchTree } from '../search'
import { searchLegend } from '../SearchView'
import { input, type SudokuInput } from './input'
import { sudokuFrames, type SudokuState } from './steps'
import c from './sudoku.c?raw'
import cpp from './sudoku.cpp?raw'
import java from './Sudoku.java?raw'
import { SudokuView } from './View'

export const algorithm: Algorithm<SudokuInput, SudokuState & { tree: SearchTree }> = {
  aside: '(erase and retry)',
  about: [
    'Every row, every column and every box of a sudoku holds each digit exactly once. Some cells are given, and the rest have to be filled in.',
    'Backtracking takes the first empty cell and writes the smallest digit that breaks no rule yet, then does the same with the next cell. When no digit fits, an earlier one must be wrong, so it erases the last one and tries the next.',
  ],
  uses: [
    'Solving sudokus, and checking that one has a single solution',
    'Other puzzles that fill a grid by rules, such as crosswords and latin squares',
    'Planning problems in which every choice limits the later ones',
  ],
  advantages: [
    'Short, simple, and solves every valid puzzle',
    'Needs no memory beyond the grid and its waiting calls',
    'Also proves when a puzzle has no solution',
  ],
  disadvantages: [
    'The time varies wildly from puzzle to puzzle',
    'Always takes the next empty cell, even if another has only one digit left',
    'A wrong digit near the top is only found after much wasted work',
  ],
  costs: [
    { label: 'Time', tex: 'O(9^m)', why: 'Up to nine digits for each of the m empty cells. The rules cut most of that away.' },
    { label: 'One check', tex: '\\Theta(1)', why: 'A 9 × 9 grid has at most 27 cells to look at: one row, one column and one box.' },
    { label: 'Space', tex: '\\Theta(m)', why: 'One waiting call for each cell filled in so far.' },
  ],
  input,
  run: sudokuFrames,
  code: { cpp, java, c },
  View: SudokuView,
  legend: searchLegend,
}
