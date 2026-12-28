import type { Algorithm } from '../../../engine/types'
import { input, type StrassenInput } from './input'
import { strassenFrames, type StrassenState } from './steps'
import c from './strassen.c?raw'
import cpp from './strassen.cpp?raw'
import java from './Strassen.java?raw'
import { StrassenView } from './View'

export const algorithm: Algorithm<StrassenInput, StrassenState> = {
  aside: '(7 products, not 8)',
  about: [
    'Multiplying two matrices in quarters normally takes eight smaller products. In 1969 Volker Strassen found a way to do it with seven, by multiplying sums and differences of the quarters and combining the results.',
    'Saving one product in eight sounds small, but it repeats at every level of the recursion. The exponent drops from 3 to about 2.81. The price is more additions, and those are cheap by comparison.',
  ],
  uses: [
    'Very large, dense matrices',
    'Multiplying numbers or polynomials so large that each product is expensive',
    'Showing that the obvious algorithm isn’t always the fastest possible',
  ],
  advantages: [
    'Faster than row by column once matrices are large',
    'Seven independent products, which can run in parallel',
    'Works for any entries that can be added, subtracted and multiplied',
  ],
  disadvantages: [
    'Slower on small matrices, so real code switches to row by column below some size',
    'Rounding errors grow faster with decimal numbers',
    'Sizes that aren’t powers of two need padding or special care',
  ],
  costs: [
    { label: 'Best', tex: '\\Theta(n^{\\log_2 7})', why: 'The numbers inside don’t matter, only the size.' },
    { label: 'Average', tex: '\\Theta(n^{\\log_2 7})', why: 'About n to the 2.81. Row by column takes n³.' },
    { label: 'Worst', tex: '\\Theta(n^{\\log_2 7})', why: 'Seven calls on half the size, at every level.' },
    { label: 'Space', tex: '\\Theta(n^2)', why: 'Each level keeps matrices a quarter as large as the one above.' },
  ],
  input,
  run: strassenFrames,
  code: { cpp, java, c },
  View: StrassenView,
  legend: [
    { mark: 'active', label: 'In this step' },
    { mark: 'pivot', label: 'Being worked out' },
    { mark: 'done', label: 'Answer' },
  ],
}
