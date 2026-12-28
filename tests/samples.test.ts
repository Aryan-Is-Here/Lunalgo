import { describe, expect, test } from 'vitest'
import { mergeSortFrames } from '../src/algorithms/sorting/merge-sort/steps'
import { randomNumbers } from '../src/engine/input'
import { languages } from '../src/engine/types'
import { available, runSample } from './compile'
import { mergeSortHarness } from './harness/merge-sort'

// The code shown on the page is compiled, run, and compared with the visualizer.
const inputs = [[1], [2, 1], [5, 5, 5], ...Array.from({ length: 60 }, (_, i) => randomNumbers(1 + (i % 12), -99, 999))]

describe.concurrent('merge sort samples', () => {
  for (const language of languages) {
    test.skipIf(!available(language))(language, { timeout: 90_000 }, async () => {
      const printed = await runSample(mergeSortHarness, language, inputs.map((a) => a.join(' ')).join('\n') + '\n')
      const expected = inputs.map((a) => mergeSortFrames(a).at(-1)!.state.calls[0].values.join(' '))
      expect(printed.trim().split(/\r?\n/)).toEqual(expected)
    })
  }
})
