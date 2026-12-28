import type { Algorithm } from '../../../engine/types'
import c from './activity_selection.c?raw'
import cpp from './activity_selection.cpp?raw'
import java from './ActivitySelection.java?raw'
import { input, type Activity } from './input'
import { activityFrames, type ActivityState } from './steps'
import { ActivityView } from './View'

export const algorithm: Algorithm<Activity[], ActivityState> = {
  aside: '(first to finish wins)',
  about: [
    'Many activities want the same room, and only one can use it at a time. Activity selection fits in as many of them as possible.',
    'The rule is short: always take the activity that finishes first among those that still fit. It leaves the most time for everything after it, so swapping it for any other choice can never make room for more.',
  ],
  uses: [
    'Booking a meeting room, a court or a stage',
    'Running the most jobs on one machine when each has a fixed time slot',
    'Planning which talks to attend at a conference',
  ],
  advantages: [
    'Always finds the largest possible number of activities',
    'After sorting, one pass is enough',
    'Needs to remember only when the last choice ends',
  ],
  disadvantages: [
    'Counts activities, not how long or how valuable they are',
    'All start and finish times have to be known in advance',
    'Handles one room. Several rooms need a different method',
  ],
  costs: [
    { label: 'Time', tex: '\\Theta(n \\log n)', why: 'Sorting by finish time decides. Choosing is a single pass.' },
    { label: 'Sorted input', tex: '\\Theta(n)', why: 'If the activities already come in order of finish time, only the pass is left.' },
    { label: 'Space', tex: 'O(n)', why: 'The list of chosen activities, and the sorted copy.' },
  ],
  input,
  run: activityFrames,
  code: { cpp, java, c },
  View: ActivityView,
  legend: [
    { mark: 'active', label: 'Fits' },
    { mark: 'pivot', label: 'Clashes' },
    { mark: 'done', label: 'Chosen' },
    { mark: 'gone', label: 'Left out' },
  ],
}
