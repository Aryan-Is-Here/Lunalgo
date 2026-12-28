import { useLayoutEffect, useRef } from 'react'
import { Tex } from '../components/Tex'
import type { Player } from '../engine/usePlayer'
import type { Step } from '../solver/types'
import { Rich } from './Rich'

/** The derivation so far, newest line at the bottom and marked. */
export function Sheet({ steps, player }: { steps: Step[]; player: Player }) {
  const list = useRef<HTMLOListElement>(null)

  // Scroll the sheet, never the page.
  useLayoutEffect(() => {
    const box = list.current!
    const line = box.lastElementChild as HTMLElement
    box.scrollTo({ top: Math.min(line.offsetTop - 16, line.offsetTop + line.offsetHeight + 24 - box.clientHeight) })
  }, [player.index])

  return (
    <ol ref={list} className="sheet" tabIndex={0} aria-label="Derivation" aria-live={player.playing ? 'off' : 'polite'} aria-relevant="additions">
      {steps.slice(0, player.index + 1).map((step, i) => (
        <li key={i} className={step.mark && `line-${step.mark}`} aria-current={i === player.index ? 'step' : undefined}>
          <p><Rich>{step.text}</Rich></p>
          {step.tex?.map((tex, j) => <div key={j} className="line-math"><Tex>{`\\displaystyle ${tex}`}</Tex></div>)}
        </li>
      ))}
    </ol>
  )
}
