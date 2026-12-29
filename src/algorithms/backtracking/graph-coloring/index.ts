import type { Algorithm } from '../../../engine/types'
import type { SearchTree } from '../search'
import { searchLegend } from '../SearchView'
import c from './graph_coloring.c?raw'
import cpp from './graph_coloring.cpp?raw'
import java from './GraphColoring.java?raw'
import { input, type ColoringInput } from './input'
import { coloringFrames, type ColoringState } from './steps'
import { ColoringView } from './View'

export const algorithm: Algorithm<ColoringInput, ColoringState & { tree: SearchTree }> = {
  aside: '(no matching neighbors)',
  about: [
    'Give every vertex of a graph one of m colors so that no edge joins two vertices of the same color. An edge can stand for anything that must not happen together, such as two exams with the same student.',
    'Backtracking colors the vertices one after another and only looks at neighbors that have a color already. When no color is left for a vertex, it goes back and changes the one before.',
  ],
  uses: [
    'Exam and meeting timetables: vertices are events, colors are time slots',
    'Compilers, when they share a few registers between many variables',
    'Radio channels for transmitters that would disturb each other',
  ],
  advantages: [
    'Always finds a coloring if m colors are enough, and proves it if they aren’t',
    'A clash is noticed right away, before the rest is colored',
    'Easy to extend with more rules, such as fixed colors',
  ],
  disadvantages: [
    'Exponential in the worst case',
    'The order of the vertices matters a lot for the time',
    'Finding the smallest number of colors takes several runs',
  ],
  costs: [
    { label: 'Time', tex: 'O(m^V)', why: 'Up to m colors for each of the V vertices, times up to V neighbors to check.' },
    { label: 'One check', tex: 'O(V)', why: 'A look at every vertex that has a color already.' },
    { label: 'Space', tex: '\\Theta(V)', why: 'One color and one waiting call for each vertex, besides the graph.' },
  ],
  input,
  run: coloringFrames,
  code: { cpp, java, c },
  View: ColoringView,
  legend: searchLegend,
}
