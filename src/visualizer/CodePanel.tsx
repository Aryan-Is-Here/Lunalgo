import { useLayoutEffect, useMemo, useRef } from 'react'
import { Tabs } from '../components/Tabs'
import { readCode, tokenize } from '../engine/code'
import { languageNames, languages, type Frame, type Language, type Sources } from '../engine/types'

const tabs = languages.map((id) => ({ id, label: languageNames[id] }))

export function CodePanel({ code, frame, language, onLanguage }: {
  code: Sources
  frame: Frame<unknown>
  language: Language
  onLanguage: (language: Language) => void
}) {
  const lines = useMemo(
    () => readCode(code[language]).map((line) => ({ ...line, tokens: tokenize(line.text) })),
    [code, language],
  )
  const panel = useRef<HTMLDivElement>(null)

  // Scroll the panel, never the page, and only when the line is near an edge.
  useLayoutEffect(() => {
    const box = panel.current!
    const running = box.querySelectorAll<HTMLElement>('.on')
    if (!running.length) return
    const top = running[0].offsetTop
    const bottom = running[running.length - 1].offsetTop + running[0].offsetHeight
    const margin = 40
    if (top < box.scrollTop + margin || bottom > box.scrollTop + box.clientHeight - margin) {
      box.scrollTo({ top: (top + bottom - box.clientHeight) / 2 })
    }
  }, [frame.tag, language])

  return (
    <section className="code-panel" aria-label="Code">
      <Tabs className="code-tabs" label="Language" panel="code" items={tabs} value={language} onChange={(id) => onLanguage(id as Language)} />
      <div ref={panel} className="code-lines" role="tabpanel" id="code" aria-labelledby={`code-${language}`} tabIndex={0}>
        <ol>
          {lines.map((line, i) => (
            <li key={i} className={line.tag === frame.tag ? 'on' : undefined} aria-current={line.tag === frame.tag || undefined}>
              <code>{line.tokens.map((token, j) => (token.kind === 'plain' ? token.text : <span key={j} className={token.kind}>{token.text}</span>))}</code>
            </li>
          ))}
        </ol>
      </div>
      <dl className="vars">
        {Object.entries(frame.vars).map(([name, value]) => (
          <div key={name} data-empty={value === null || undefined}><dt>{name}</dt><dd>{value ?? '–'}</dd></div>
        ))}
      </dl>
      <p className="counts">
        {Object.entries(frame.counts).map(([name, value]) => <span key={name}>{name} <strong>{value}</strong></span>)}
      </p>
    </section>
  )
}
