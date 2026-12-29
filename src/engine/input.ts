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

type Part = { name: string; low: number; high: number }

/** Reads pairs such as 60/10, whatever separates the numbers. No negative numbers, since a dash may separate too. */
export function parsePairs(text: string, [first, second]: [Part, Part], { max, example, thing }: { max: number; example: string; thing: string }): Parsed<[number, number][]> {
  const fail = (error: string): Parsed<[number, number][]> => ({ ok: false, error })
  const parts = text.split(/[\s,;:>→/()[\]–-]+/).filter(Boolean)

  const bad = parts.find((part) => !/^\d+$/.test(part))
  if (bad !== undefined) return fail(`“${bad}” isn’t a whole number. Write each ${thing} as ${first.name} and ${second.name}, like ${example}.`)
  if (!parts.length) return fail(`Enter at least one ${thing}, like ${example}.`)
  if (parts.length % 2) return fail(`Every ${thing} needs a ${first.name} and a ${second.name}, but the last one only has ${parts.at(-1)}.`)
  if (parts.length / 2 > max) return fail(`That’s ${parts.length / 2} of them. Use up to ${max} so every step stays readable.`)

  const pairs: [number, number][] = []
  for (let i = 0; i < parts.length; i += 2) {
    const pair: [number, number] = [Number(parts[i]), Number(parts[i + 1])]
    for (const [k, part] of [first, second].entries()) {
      if (pair[k] < part.low || pair[k] > part.high) return fail(`The ${part.name} ${pair[k]} is out of range. Use ${part.low} to ${part.high}.`)
    }
    pairs.push(pair)
  }
  return { ok: true, value: pairs }
}

/** Reads one whole number, such as a capacity. */
export function parseNumber(name: string, text: string, low: number, high: number): Parsed<number> {
  if (!/^\s*[+-]?\d+\s*$/.test(text)) return { ok: false, error: `${name} has to be one whole number.` }
  const value = Number(text) || 0
  return value < low || value > high ? { ok: false, error: `${name} has to be from ${low} to ${high}.` } : { ok: true, value }
}

export function shuffled<T>(items: T[]): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomInt(0, i)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
