import { randomInt, shuffled } from '../../../engine/input'
import type { InputSpec, Parsed } from '../../../engine/types'

export type HuffmanInput = { text: string }
export type Count = { symbol: string; count: number }

const SYMBOLS = 8
const LETTERS = 60
const pair = /^(\S)[:=](\d+)$/

/** Counts typed as a:5 b:2, or `null` for ordinary text. */
function typedCounts(text: string): Count[] | null {
  const pairs = text.split(/[\s,;]+/).filter(Boolean).map((part) => part.match(pair))
  return pairs.length > 1 && pairs.every(Boolean) ? pairs.map((match) => ({ symbol: match![1], count: Number(match![2]) })) : null
}

/** How often each symbol appears, in the order of the alphabet. */
export function countSymbols(text: string): Count[] {
  const typed = typedCounts(text)
  const totals = new Map<string, number>()
  if (!typed) for (const symbol of text) totals.set(symbol, (totals.get(symbol) ?? 0) + 1)
  const counts = typed ?? [...totals].map(([symbol, count]) => ({ symbol, count }))
  return counts.sort((a, b) => a.symbol.charCodeAt(0) - b.symbol.charCodeAt(0))
}

function parse(typed: string): Parsed<HuffmanInput> {
  const fail = (error: string): Parsed<HuffmanInput> => ({ ok: false, error })
  const text = typed.trim()
  const strange = [...text].find((symbol) => !/^[ -~]$/.test(symbol))
  if (strange) return fail(`“${strange}” isn’t supported. Use plain letters, digits, spaces and punctuation.`)

  const counts = countSymbols(text)
  const pairs = typedCounts(text)
  if (pairs) {
    const twice = pairs.find((p, i) => pairs.findIndex((q) => q.symbol === p.symbol) !== i)
    if (twice) return fail(`${twice.symbol} is in the list twice.`)
    const wrong = pairs.find((p) => p.count < 1 || p.count > 999)
    if (wrong) return fail(`${wrong.symbol} appears ${wrong.count} times. Use counts from 1 to 999.`)
  } else if (text.length > LETTERS) return fail(`That’s ${text.length} characters. Use up to ${LETTERS}, or type counts like a:45 b:13.`)
  if (counts.length < 2) return fail('Use at least 2 different symbols. A single one doesn’t need a code.')
  if (counts.length > SYMBOLS) return fail(`That’s ${counts.length} different symbols. Use up to ${SYMBOLS} so the tree stays readable.`)
  return { ok: true, value: { text } }
}

const words = ['mississippi', 'abracadabra', 'bookkeeper', 'hullabaloo', 'she sells sea shells', 'senselessness', 'banana bandana', 'referee', 'tattletale', 'possessed']

export const input: InputSpec<HuffmanInput> = {
  fields: [{ id: 'text', label: 'Your text', hint: `up to ${SYMBOLS} different symbols, or counts like a:45 b:13` }],
  initial: { text: 'a:45 b:13 c:12 d:16 e:9 f:5' },
  format: ({ text }) => ({ text }),
  parse: ({ text }) => parse(text),
  random: () => {
    if (Math.random() < 0.4) return { text: words[randomInt(0, words.length - 1)] }
    const symbols = shuffled([...'abcdefgh']).slice(0, randomInt(4, 8)).sort()
    return { text: symbols.map((symbol) => `${symbol}:${randomInt(2, 50)}`).join(' ') }
  },
}
