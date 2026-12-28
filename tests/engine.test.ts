import { describe, expect, test } from 'vitest'
import { sections, total } from '../src/algorithms/catalog'
import { readCode, tokenize } from '../src/engine/code'
import { parseNumbers } from '../src/engine/input'
import { recorder } from '../src/engine/recorder'

const limits = { min: 2, max: 4, low: -9, high: 9 }
const errorFor = (text: string) => {
  const result = parseNumbers(text, limits)
  return result.ok ? null : result.error
}

describe('number input', () => {
  test('accepts commas, spaces, line breaks and signs', () => {
    expect(parseNumbers(' 1,2  -3\n+4, ', limits)).toEqual({ ok: true, value: [1, 2, -3, 4] })
    expect(parseNumbers('-0 1', limits)).toEqual({ ok: true, value: [0, 1] })
  })

  test('names what is wrong', () => {
    expect(errorFor('1, x7')).toContain('“x7”')
    expect(errorFor('1.5 2')).toContain('“1.5”')
    expect(errorFor('')).toContain('at least 2')
    expect(errorFor('1 2 3 4 5')).toContain('up to 4')
    expect(errorFor('1 10')).toContain('10 is out of range')
    expect(errorFor(`1 ${'9'.repeat(400)}`)).toContain('out of range')
  })
})

describe('recorder', () => {
  const frame = (state: number[]) => ({ state, vars: {}, counts: {}, tag: 't', message: 'm' })

  test('copies state', () => {
    const { frames, push } = recorder<number[]>()
    const state = [1]
    push(frame(state))
    state.push(2)
    expect(frames[0].state).toEqual([1])
  })

  test('stops at its cap', () => {
    const { push } = recorder<number[]>(1)
    push(frame([]))
    expect(() => push(frame([]))).toThrow('More than 1 steps')
  })
})

describe('code', () => {
  test('lifts tags out of lines, with either line ending', () => {
    expect(readCode('int a;  //@one\r\n// note\r\n')).toEqual([{ text: 'int a;', tag: 'one' }, { text: '// note' }])
  })

  test('tokens add back up to the line', () => {
    const line = '    for (int i = 0; i < n; i++) x[i] = 2; // go'
    expect(tokenize(line).map((t) => t.text).join('')).toBe(line)
    expect(tokenize(line).filter((t) => t.kind === 'keyword').map((t) => t.text)).toEqual(['for', 'int'])
  })
})

describe('catalog', () => {
  test('lists 31 algorithms in six sections with unique addresses', () => {
    expect(sections).toHaveLength(6)
    expect(total).toBe(31)
    const paths = sections.flatMap((s) => s.entries.map((e) => `${s.id}/${e.id}`))
    expect(new Set(paths).size).toBe(31)
    for (const path of paths) expect(path).toMatch(/^[a-z-]+\/[a-z0-9-]+$/)
  })
})
