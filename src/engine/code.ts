export type CodeLine = { text: string; tag?: string }

const marker = /\s*\/\/@(\w+)\s*$/

/** Splits a source file into lines, lifting out the `//@tag` markers that sync it to frames. */
export function readCode(source: string): CodeLine[] {
  return source
    .replace(/\r\n/g, '\n')
    .trimEnd()
    .split('\n')
    .map((line) => {
      const tag = line.match(marker)?.[1]
      return tag ? { text: line.replace(marker, ''), tag } : { text: line }
    })
}

const words = new Set(
  ('void int long bool boolean char double float const static public private final class struct new delete return if else ' +
    'while for do break continue true false null nullptr NULL using namespace include sizeof auto import typedef').split(' '),
)

export type Token = { text: string; kind: 'keyword' | 'comment' | 'plain' }

/** Just enough highlighting to scan the code: keywords and comments. */
export function tokenize(text: string): Token[] {
  const at = text.indexOf('//')
  const code = at < 0 ? text : text.slice(0, at)
  const tokens: Token[] = (code.match(/\w+|\W+/g) ?? []).map((part) => ({
    text: part,
    kind: words.has(part) ? 'keyword' : 'plain',
  }))
  if (at >= 0) tokens.push({ text: text.slice(at), kind: 'comment' })
  return tokens
}
