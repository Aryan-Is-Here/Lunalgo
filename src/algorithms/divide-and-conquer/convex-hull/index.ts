import type { Algorithm } from '../../../engine/types'
import { input, type Point } from './input'
import c from './quick_hull.c?raw'
import cpp from './quick_hull.cpp?raw'
import java from './QuickHull.java?raw'
import { quickHullFrames, type HullState } from './steps'
import { QuickHullView } from './View'

export const algorithm: Algorithm<Point[], HullState> = {
  aside: '(rubber band included)',
  about: [
    'The convex hull is the shape a rubber band takes when you stretch it around a set of nails and let go. Only the outermost points touch it.',
    'QuickHull borrows its idea from quick sort. Draw a line between two corners and find the point farthest outside it. That point must be a corner too, everything inside the triangle can be thrown away, and what is left falls into two smaller problems.',
  ],
  uses: [
    'Collision checks in games and robots: compare outlines, not every point',
    'Drawing the area that a set of places covers on a map',
    'Finding the two points farthest apart, which are always hull corners',
  ],
  advantages: [
    'Throws away most points early when they are spread out',
    'Simple geometry: one formula tells side and distance',
    'The same idea works in three dimensions',
  ],
  disadvantages: [
    'n² when each split removes only one point, such as points along a curve',
    'Rounding can misjudge nearly straight corners with decimal numbers',
    'Monotone chain, another method, never does worse than n log n',
  ],
  costs: [
    { label: 'Best', tex: '\\Theta(n \\log n)', why: 'Sorting the points from left to right already takes this long.' },
    { label: 'Average', tex: '\\Theta(n \\log n)', why: 'Farthest points tend to split the rest well and discard many.' },
    { label: 'Worst', tex: '\\Theta(n^2)', why: 'Every point is a corner, and each split leaves all the others on one side.' },
    { label: 'Space', tex: 'O(n^2)', why: 'Every waiting call keeps its lists of points. With balanced splits they add up to only about n.' },
  ],
  input,
  run: quickHullFrames,
  code: { cpp, java, c },
  View: QuickHullView,
  legend: [
    { mark: 'active', label: 'Being measured' },
    { mark: 'pivot', label: 'Farthest' },
    { mark: 'done', label: 'Corner' },
    { mark: 'gone', label: 'Inside' },
  ],
}
