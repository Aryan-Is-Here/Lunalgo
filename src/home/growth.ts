export type Quantity = { text: string; power?: number }

const YEAR = 365.25 * 24 * 3600
const words: [number, string][] = [[1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million']]

const round = (v: number) => (v >= 10 ? Math.round(v) : Math.round(v * 10) / 10).toLocaleString('en-US')

const scientific = (v: number): Quantity => {
  let power = Math.floor(Math.log10(v))
  let lead = Math.round((v / 10 ** power) * 10) / 10
  if (lead >= 10) { lead /= 10; power++ }
  return { text: `${lead} × 10`, power }
}

/** A step count: plain digits while they are readable, a power of ten after that. */
export const steps = (count: number): Quantity =>
  count < 1e9 ? { text: Math.ceil(count).toLocaleString('en-US') } : scientific(count)

/** How long that many steps take at a billion steps per second. */
export function duration(count: number): Quantity {
  const s = count / 1e9
  if (s < 1e-6) return { text: 'Under a microsecond' }
  const unit = (v: number, name: string): Quantity => ({ text: `${round(v)} ${name}${round(v) === '1' ? '' : 's'}` })
  if (s < 1e-3) return unit(s * 1e6, 'microsecond')
  if (s < 1) return unit(s * 1e3, 'millisecond')
  if (s < 60) return unit(s, 'second')
  if (s < 3600) return unit(s / 60, 'minute')
  if (s < 86400) return unit(s / 3600, 'hour')
  if (s < YEAR) return unit(s / 86400, 'day')
  const years = s / YEAR
  if (years < 1e6) return unit(years, 'year')
  for (const [size, word] of words) {
    if (years >= size && years < size * 1000) return { text: `${round(years / size)} ${word} years` }
  }
  return scientific(years)
}
