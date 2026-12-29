import { createElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import katex from 'katex'
import { describe, expect, test, vi } from 'vitest'
import { findSection } from '../../src/algorithms/catalog'
import { readCode } from '../../src/engine/code'
import { FRAME_CAP } from '../../src/engine/recorder'
import type { AnyAlgorithm, Sources } from '../../src/engine/types'

// Outside a browser the pane has no size and draws nothing, so show its contents directly.
vi.mock('../../src/views/ZoomPane', () => ({
  ZoomPane: ({ content, target, children }: { content: object; target: object; children: ReactNode }) =>
    createElement('svg', { 'data-boxes': JSON.stringify([content, target]) }, children),
}))

/** Checks that apply to every algorithm. New ones are picked up from the catalog. */
export async function checkSection(id: string) {
  const live = findSection(id)!.entries.flatMap((entry) => (entry.load ? [{ name: entry.name, load: entry.load }] : []))
  const loaded = await Promise.all(live.map(async ({ name, load }) => ({ name, ...(await load()) })))
  describe.each(loaded)('$name', ({ algorithm }) => check(algorithm))
}

function check(algorithm: AnyAlgorithm) {
  const { input, run, code, View, legend, costs } = algorithm
  const inputs = [input.initial, ...Array.from({ length: 200 }, () => input.random())]
  const sources = (value: unknown): Sources => (typeof code === 'function' ? code(value) : code)

  test('accepts its own example and random inputs', () => {
    for (const value of inputs) expect(input.parse(input.format(value))).toEqual({ ok: true, value })
  })

  test('switches between options without an error', () => {
    for (const field of input.fields) {
      for (const option of field.options ?? []) {
        for (const value of inputs.slice(0, 40)) {
          const next = { ...input.format(value), [field.id]: option.value }
          const result = input.parse(next)
          const switched = result.ok ? result.value : (input.adapt ?? input.random)(next)
          expect(input.format(switched)[field.id]).toBe(option.value)
          expect(input.parse(input.format(switched)).ok).toBe(true)
          expect(input.format(input.random(next))[field.id]).toBe(option.value)
        }
      }
    }
  })

  test('uses exactly the tags marked in each language', () => {
    const used = new Map<Sources, Set<string>>()
    for (const value of inputs) {
      const tags = used.get(sources(value)) ?? new Set()
      for (const frame of run(value)) tags.add(frame.tag)
      used.set(sources(value), tags)
    }
    for (const [texts, tags] of used) {
      for (const text of Object.values(texts)) {
        const marked = new Set(readCode(text).flatMap((line) => line.tag ?? []))
        expect([...marked].sort()).toEqual([...tags].sort())
      }
    }
  })

  test('keeps code lines short enough for the panel', () => {
    for (const value of inputs) {
      for (const text of Object.values(sources(value))) {
        for (const line of readCode(text)) expect(line.text.length).toBeLessThanOrEqual(72)
      }
    }
  })

  test('explains every step, with the same variables and counters throughout', () => {
    for (const value of inputs.slice(0, 40)) {
      const frames = run(value)
      expect(frames.length).toBeLessThan(FRAME_CAP / 4)
      expect(new Set(frames.map((frame) => Object.keys(frame.vars).join())).size).toBe(1)
      expect(new Set(frames.map((frame) => Object.keys(frame.counts).join())).size).toBe(1)
      for (const { message, counts } of frames) {
        for (const count of Object.values(counts)) expect(count).toBeGreaterThanOrEqual(0)
        expect(message).toMatch(/^\S.*[.]$/)
        expect(message).not.toMatch(/undefined|null|NaN|\$\{/)
      }
    }
  })

  test('draws every step', () => {
    const marks = new Set<string>()
    let drawn = 0
    for (const value of inputs) {
      if (drawn > 1200) break
      const frames = run(value)
      drawn += frames.length
      for (const frame of frames) {
        const html = renderToStaticMarkup(createElement(View, { frame, frames }))
        expect(html).not.toMatch(/NaN|undefined|Infinity|\bnull\b/)
        for (const [, mark] of html.matchAll(/cell-(\w+)/g)) marks.add(mark)
      }
    }
    for (const item of legend) expect([...marks]).toContain(item.mark)
  })

  test('has costs that render', () => {
    for (const cost of costs) expect(() => katex.renderToString(cost.tex, { throwOnError: true })).not.toThrow()
  })
}
