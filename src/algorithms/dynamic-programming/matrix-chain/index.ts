import type { Algorithm } from '../../../engine/types'
import { input } from './input'
import c from './matrix_chain.c?raw'
import cpp from './matrix_chain.cpp?raw'
import java from './MatrixChain.java?raw'
import { matrixChainFrames, type MatrixChainState } from './steps'
import { MatrixChainView } from './View'

export const algorithm: Algorithm<number[], MatrixChainState> = {
  aside: '(where to put brackets)',
  about: [
    'To multiply several matrices, you multiply two at a time. The result is the same wherever you put the brackets, but the work isn’t: one order can take ten times as many multiplications as another.',
    'Whatever the best order is, it has a last multiplication that cuts the chain into a left and a right part, and both parts must be done in their best order too. So start with short chains, try every cut, and keep the cheapest. Longer chains then only look up what the shorter ones cost.',
  ],
  uses: [
    'Computer graphics and robotics, where long chains of matrices are common',
    'Choosing the order of joins in a database query, which works the same way',
    'Learning how to solve problems on stretches of a sequence',
  ],
  advantages: [
    'Finds the cheapest of an enormous number of orders',
    'Needs only the sizes, before any multiplying starts',
    'The same pattern solves many other problems on sequences',
  ],
  disadvantages: [
    'n³ steps, so very long chains need a better method',
    'Counts multiplications only, not memory or speed of access',
    'Not worth it when all matrices have the same size',
  ],
  costs: [
    { label: 'Time', tex: '\\Theta(n^3)', why: 'About n²/2 cells, each trying up to n - 1 cuts.' },
    { label: 'All orders', tex: '\\Omega(2^n)', why: 'How many there would be to try without the table.' },
    { label: 'Space', tex: '\\Theta(n^2)', why: 'Two tables: the costs, and where to cut.' },
  ],
  input,
  run: matrixChainFrames,
  code: { cpp, java, c },
  View: MatrixChainView,
  legend: [
    { mark: 'active', label: 'This part' },
    { mark: 'pivot', label: 'What it is cut into' },
    { mark: 'done', label: 'In the best order' },
    { mark: 'stale', label: 'Not filled yet' },
  ],
}
