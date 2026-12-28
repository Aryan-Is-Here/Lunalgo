import katex from 'katex'
import 'katex/dist/katex.min.css'
import { useMemo } from 'react'

/** Typeset math. Importing this pulls in KaTeX, so only do it from pages loaded on demand. */
export function Tex({ children, block = false }: { children: string; block?: boolean }) {
  const html = useMemo(() => katex.renderToString(children, { displayMode: block, throwOnError: false }), [children, block])
  return <span className="tex" dangerouslySetInnerHTML={{ __html: html }} />
}
