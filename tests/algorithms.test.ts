import { readFileSync, readdirSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { input } from '../src/algorithms/sorting/merge-sort/input'
import { mergeSortFrames } from '../src/algorithms/sorting/merge-sort/steps'
import { readCode } from '../src/engine/code'
import type { Frame, InputSpec, Language } from '../src/engine/types'
import { mergeSortHarness } from './harness/merge-sort'

// Checks that apply to every algorithm. Add each new one here.
type Checked = { name: string; folder: string; input: InputSpec<any>; run: (input: any) => Frame<unknown>[] }
const algorithms: Checked[] = [
  { name: 'merge sort', folder: mergeSortHarness.folder, input, run: mergeSortFrames },
]

function sources(folder: string): Record<Language, string> {
  const read = (extension: string) => {
    const file = readdirSync(folder).find((name) => name.endsWith(extension))
    if (!file) throw new Error(`No ${extension} file in ${folder}`)
    return readFileSync(`${folder}/${file}`, 'utf8')
  }
  return { cpp: read('.cpp'), java: read('.java'), c: read('.c') }
}

describe.each(algorithms)('$name', ({ folder, input, run }) => {
  const inputs = [input.initial, ...Array.from({ length: 200 }, () => input.random())]

  test('accepts its own example and random inputs', () => {
    for (const value of inputs) expect(input.parse(input.format(value))).toEqual({ ok: true, value })
  })

  test('uses exactly the tags marked in each language', () => {
    const used = new Set(inputs.flatMap((value) => run(value).map((frame) => frame.tag)))
    for (const source of Object.values(sources(folder))) {
      const marked = new Set(readCode(source).flatMap((line) => line.tag ?? []))
      expect([...marked].sort()).toEqual([...used].sort())
    }
  })

  test('keeps code lines short enough for the panel', () => {
    for (const source of Object.values(sources(folder))) {
      for (const line of readCode(source)) expect(line.text.length).toBeLessThanOrEqual(72)
    }
  })

  test('writes a message for every step', () => {
    for (const frame of run(input.initial)) expect(frame.message).toMatch(/\S.*\.$/)
  })
})
