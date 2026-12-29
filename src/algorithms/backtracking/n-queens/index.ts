import type { Algorithm } from '../../../engine/types'
import type { SearchTree } from '../search'
import { searchLegend } from '../SearchView'
import { input } from './input'
import c from './n_queens.c?raw'
import cpp from './n_queens.cpp?raw'
import java from './NQueens.java?raw'
import { queensFrames, type QueensState } from './steps'
import { QueensView } from './View'

export const algorithm: Algorithm<number, QueensState & { tree: SearchTree }> = {
  aside: '(keep the peace)',
  about: [
    'A queen attacks along her row, her column and both diagonals. The task is to put n queens on an n by n board so that no two attack each other.',
    'Backtracking gives each row one queen, from the top down. If a square is attacked, it is skipped at once, along with every board that would have followed. If a whole row has no safe square, the queen above moves on instead.',
  ],
  uses: [
    'Learning backtracking: the rules are simple and the dead ends easy to see',
    'A standard test for programs that solve puzzles with constraints',
    'The same pattern makes timetables, where no two events may clash',
  ],
  advantages: [
    'Skips most boards without ever building them',
    'Needs very little memory: one column for each row',
    'Always finds a solution if there is one',
  ],
  disadvantages: [
    'Still exponential: large boards take far too long',
    'Early mistakes are noticed late and tried again and again',
    'If you only need some solution, a direct formula exists',
  ],
  costs: [
    { label: 'Time', tex: 'O(n!)', why: 'At most n choices in the first row, then fewer in each row below, because used columns are ruled out.' },
    { label: 'Every board', tex: '\\Theta(n^n)', why: 'What trying every column in every row would take.' },
    { label: 'Space', tex: '\\Theta(n)', why: 'One column number and one waiting call for each row.' },
  ],
  input,
  run: queensFrames,
  code: { cpp, java, c },
  View: QueensView,
  legend: searchLegend,
}
