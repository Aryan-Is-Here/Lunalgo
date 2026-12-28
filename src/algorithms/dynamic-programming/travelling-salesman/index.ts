import type { Algorithm } from '../../../engine/types'
import type { Graph } from '../../graph'
import c from './held_karp.c?raw'
import cpp from './held_karp.cpp?raw'
import java from './HeldKarp.java?raw'
import { input } from './input'
import { tourFrames, type TourState } from './steps'
import { TourView } from './View'

export const algorithm: Algorithm<Graph, TourState> = {
  aside: '(home by the shortest way)',
  about: [
    'A salesman wants to visit every city once and come home, on the shortest round trip there is. Trying every order works for a handful of cities, but the number of orders explodes: 15 cities already have more than 43 billion round trips.',
    'The Held-Karp method notices that the order of the cities behind you doesn’t matter anymore. Only two things do: which cities you have seen, and where you are now. So it keeps the shortest way for each of those combinations and builds larger sets from smaller ones.',
  ],
  uses: [
    'Delivery rounds and service visits with few stops',
    'Moving a drill or a laser between points on a circuit board',
    'Checking how close faster, approximate methods get',
  ],
  advantages: [
    'Always finds the shortest round trip',
    'Far faster than trying every order',
    'Works for any distances, even if there and back differ',
  ],
  disadvantages: [
    'Still exponential: each extra city more than doubles the work',
    'Memory runs out at around 25 to 30 cities',
    'For large maps, good approximate answers are the practical choice',
  ],
  costs: [
    { label: 'Time', tex: '\\Theta(n^2\\,2^n)', why: '2ⁿ sets of cities, n places to end in, and n places to have come from.' },
    { label: 'Every order', tex: '\\Theta(n!)', why: 'What trying all round trips one by one would take.' },
    { label: 'Space', tex: '\\Theta(n\\,2^n)', why: 'One cell for each set and each city it can end in.' },
  ],
  input,
  run: tourFrames,
  code: { cpp, java, c },
  View: TourView,
  legend: [
    { mark: 'active', label: 'This way' },
    { mark: 'pivot', label: 'Builds on, or shortest' },
    { mark: 'done', label: 'On the way' },
    { mark: 'stale', label: 'Not filled yet' },
  ],
}
