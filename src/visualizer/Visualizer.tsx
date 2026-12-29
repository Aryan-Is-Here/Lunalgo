import { useMemo, useRef, useState } from 'react'
import type { AnyAlgorithm, Language } from '../engine/types'
import { usePlayer } from '../engine/usePlayer'
import { CodePanel } from './CodePanel'
import { Controls } from './Controls'
import { InputBar } from './InputBar'

export function Visualizer({ algorithm }: { algorithm: AnyAlgorithm }) {
  const [run, setRun] = useState({ id: 0, input: algorithm.input.initial })
  const [language, setLanguage] = useState<Language>('cpp')
  const options = algorithm.input.fields.some((field) => field.options)
  return (
    <section className="visualizer" id="visualizer" aria-label="Visualizer" data-options={options || undefined}>
      <InputBar spec={algorithm.input} onRun={(input) => setRun((now) => ({ id: now.id + 1, input }))} />
      {/* A new input starts over: step 1, paused, zoomed to fit. */}
      <Stage key={run.id} algorithm={algorithm} input={run.input} language={language} onLanguage={setLanguage} />
    </section>
  )
}

function Stage({ algorithm, input, language, onLanguage }: {
  algorithm: AnyAlgorithm
  input: unknown
  language: Language
  onLanguage: (language: Language) => void
}) {
  const frames = useMemo(() => algorithm.run(input), [algorithm, input])
  const player = usePlayer(frames.length)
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
