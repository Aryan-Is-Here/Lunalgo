import type { Algorithm } from '../../../engine/types'
import { input, type Job } from './input'
import c from './job_sequencing.c?raw'
import cpp from './job_sequencing.cpp?raw'
import java from './JobSequencing.java?raw'
import { jobFrames, type JobState } from './steps'
import { JobView } from './View'

export const algorithm: Algorithm<Job[], JobState> = {
  aside: '(as late as you can)',
  about: [
    'Every job takes one slot of time, has a deadline and pays only if it is done by then. With one worker, not everything fits. Job sequencing picks the jobs that earn the most.',
    'Offer the slots to the best-paid jobs first, and give each one the latest free slot before its deadline. Working backward keeps the early slots open for jobs that can’t wait.',
  ],
  uses: [
    'Choosing which orders to accept when time is short',
    'Planning print, repair or render queues with due dates',
    'Deciding which penalties to avoid when you can’t avoid them all',
  ],
  advantages: [
    'Always finds the highest profit when jobs take equal time',
    'Short, and easy to follow by hand',
    'Produces a full schedule, not only a list of jobs',
  ],
  disadvantages: [
    'Every job has to take the same time',
    'Looking for a free slot one by one gets slow for many jobs',
    'Assumes a single worker',
  ],
  costs: [
    { label: 'Best', tex: '\\Theta(n \\log n)', why: 'Every job finds its slot at once, so sorting decides.' },
    { label: 'Worst', tex: '\\Theta(n^2)', why: 'All deadlines are late, so each job walks past the ones placed before it.' },
    { label: 'With union-find', tex: 'O(n \\log n)', why: 'Union-find jumps straight to the next free slot instead of walking.' },
    { label: 'Space', tex: '\\Theta(n)', why: 'One entry for each slot.' },
  ],
  input,
  run: jobFrames,
  code: { cpp, java, c },
  View: JobView,
  legend: [
    { mark: 'active', label: 'In this step' },
    { mark: 'pivot', label: 'Slot taken' },
    { mark: 'done', label: 'Scheduled' },
    { mark: 'gone', label: 'Left out' },
  ],
}
