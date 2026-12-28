import type { Algorithm } from '../../../engine/types'
import { input, type LcsInput } from './input'
import c from './lcs.c?raw'
import cpp from './lcs.cpp?raw'
import java from './Lcs.java?raw'
import { lcsFrames, type LcsState } from './steps'
import { LcsView } from './View'

export const algorithm: Algorithm<LcsInput, LcsState> = {
  aside: '(gaps allowed)',
  about: [
    'A subsequence is what remains of a word after crossing out some letters, without changing the order of the rest. The longest common subsequence is the longest one that two words share.',
    'Compare the words from the start, one more letter at a time. If the two newest letters match, they extend the best match from before both. If not, one of the two can’t be used, so the better of the two smaller answers carries over. Every answer goes into a table, so nothing is worked out twice.',
  ],
  uses: [
    'Showing what changed between two versions of a file, as in git diff',
    'Comparing DNA and proteins',
    'Finding copied passages in text',
  ],
  advantages: [
    'Finds the match itself, not only its length',
    'Works on any kind of sequence: letters, lines, numbers',
    'Far fewer steps than trying every subsequence',
  ],
  disadvantages: [
    'The table gets huge for long texts',
    'Shows only one answer, even if several are equally long',
    'Every mismatch counts the same, which is too simple for some uses',
  ],
  costs: [
    { label: 'Time', tex: '\\Theta(mn)', why: 'One cell for each pair of letters, each filled in a constant number of steps.' },
    { label: 'Walk back', tex: 'O(m + n)', why: 'Every step moves up, left or both.' },
    { label: 'Space', tex: '\\Theta(mn)', why: 'The whole table. If only the length matters, two rows are enough.' },
  ],
  input,
  run: lcsFrames,
  code: { cpp, java, c },
  View: LcsView,
  legend: [
    { mark: 'active', label: 'This cell' },
    { mark: 'pivot', label: 'Depends on' },
    { mark: 'done', label: 'Shared letter' },
    { mark: 'stale', label: 'Empty, or off the path' },
  ],
}
