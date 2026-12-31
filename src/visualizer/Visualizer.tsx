import { useMemo, useRef, useState } from 'react'
import type { AnyAlgorithm, Language } from '../engine/types'
import { usePlayer } from '../engine/usePlayer'
import { CodePanel } from './CodePanel'
import { Controls } from './Controls'
import { Guide, useGuide } from './Guide'
import { InputBar } from './InputBar'

export function Visualizer({ algorithm }: { algorithm: AnyAlgorithm }) {
  const [run, setRun] = useState({ id: 0, input: algorithm.input.initial, play: false })
  const [language, setLanguage] = useState<Language>('cpp')
  const options = algorithm.input.fields.some((field) => field.options)
  const host = useRef<HTMLElement>(null)
  const help = useRef<HTMLButtonElement>(null)
  const guide = useGuide(host)
  const closeGuide = () => {
    // Closing removes the focused button, so hand the focus on.
    if (host.current!.querySelector('.guide')?.contains(document.activeElement)) help.current!.focus({ preventScroll: true })
    guide.close()
  }
  return (
    <section ref={host} className="visualizer" id="visualizer" aria-label="Visualizer" data-options={options || undefined}>
      {guide.open && <Guide host={host} asked={guide.open === 'asked'} run={run.id} onClose={closeGuide} />}
      <InputBar spec={algorithm.input} onRun={(input, play) => setRun((now) => ({ id: now.id + 1, input, play }))}>
        <button ref={help} type="button" className="ctl ctl-help" aria-expanded={guide.open !== null} onClick={() => (guide.open ? closeGuide() : guide.ask())}>How to use</button>
      </InputBar>
      {/* A new input starts over at step 1, zoomed to fit. Run also plays it. */}
      <Stage key={run.id} algorithm={algorithm} input={run.input} play={run.play} language={language} onLanguage={setLanguage} />
    </section>
  )
}

function Stage({ algorithm, input, play, language, onLanguage }: {
  algorithm: AnyAlgorithm
  input: unknown
  play: boolean
  language: Language
  onLanguage: (language: Language) => void
}) {
  const frames = useMemo(() => algorithm.run(input), [algorithm, input])
  const player = usePlayer(frames.length, { play })
  const area = useRef<HTMLDivElement>(null)
  const frame = frames[player.index]
  const { View, legend, code } = algorithm

  return (
    <div className="player" ref={area}>
      <p className="message" aria-live={player.playing ? 'off' : 'polite'}>{frame.message}</p>
      <div className="stage" data-dir={player.forward ? 'forward' : 'back'}>
        <View frame={frame} frames={frames} seek={player.seek} />
        <ul className="legend">
          {legend.map((item) => (
            <li key={item.mark}>
              <svg viewBox="0 0 16 16" className={`cell cell-${item.mark}`} aria-hidden="true"><rect x={1.5} y={1.5} width={13} height={13} rx={3} />{item.mark === 'cut' && <path d="M5 5l6 6M11 5l-6 6" />}</svg>
              {item.label}
            </li>
          ))}
        </ul>
      </div>
      <Controls player={player} area={area} />
      <CodePanel code={typeof code === 'function' ? code(input) : code} frame={frame} language={language} onLanguage={onLanguage} />
    </div>
  )
}
