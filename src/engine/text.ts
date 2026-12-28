/** Names in a sentence: A, B and C. */
export const listed = (items: (string | number)[]) =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`

export const plural = (count: number, word: string, many = `${word}s`) => `${count} ${count === 1 ? word : many}`

/** The name of item, vertex or city number `i`. */
export const letter = (i: number) => String.fromCharCode(65 + i)

/** A number with at most two decimals. */
export const short = (value: number) => `${Math.round(value * 100) / 100}`
