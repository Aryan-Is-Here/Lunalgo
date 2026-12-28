import type { Parsed } from './types'

type Limits = { min: number; max: number; low: number; high: number }

/** Reads whole numbers separated by commas or spaces. */
export function parseNumbers(text: string, { min, max, low, high }: Limits): Parsed<number[]> {
  const parts = text.split(/[\s,]+/).filter(Boolean)
  const fail = (error: string): Parsed<number[]> => ({ ok: false, error })

  const bad = parts.find((part) => !/^[+-]?\d+$/.test(part))
  if (bad !== undefined) return fail(`“${bad}” isn’t a whole number. Separate numbers with commas or spaces.`)
  if (parts.length < min) return fail(`Enter at least ${min} number${min === 1 ? '' : 's'}.`)
  if (parts.length > max) return fail(`That’s ${parts.length} numbers. Use up to ${max} so every step stays readable.`)

  const value = parts.map(Number)
  const outside = value.find((n) => n < low || n > high)
  if (outside !== undefined) return fail(`${outside} is out of range. Use numbers from ${low} to ${high}.`)
  return { ok: true, value: value.map((n) => n || 0) }
}

export const randomInt = (low: number, high: number) => low + Math.floor(Math.random() * (high - low + 1))

export const randomNumbers = (count: number, low: number, high: number) =>
  Array.from({ length: count }, () => randomInt(low, high))
