import { useMemo, useRef, useState } from 'react'
import type { AnyAlgorithm } from '../engine/types'
import { usePlayer } from '../engine/usePlayer'
import { CodePanel } from './CodePanel'
import { Controls } from './Controls'
import { InputBar } from './InputBar'

export function Visualizer({ algorithm }: { algorithm: AnyAlgorithm }) {
  const [run, setRun] = useState({ id: 0, input: algorithm.input.initial })
  return (
    <section className="visualizer" id="visualizer" aria-label="Visualizer">
      <InputBar spec={algorithm.input} onRun={(input) => setRun((now) => ({ id: now.id + 1, input }))} />
      {/* A new input starts over: step 1, paused, zoomed to fit. */}
      <Stage key={run.id} algorithm={algorithm} input={run.input} />
    </section>
  )
}

function Stage({ algorithm, input }: { algorithm: AnyAlgorithm; input: unknown }) {
  const frames = useMemo(() => algorithm.run(input), [algorithm, input])
  const player = usePlayer(frames.length)
  const area = useRef<HTMLDivElement>(null)
  const frame = frames[player.index]
  const { View, legend, code } = algorithm

  return (
    <div className="player" ref={area}>
      <p className="message" aria-live={player.playing ? 'off' : 'polite'}>{frame.message}</p>
      <div className="stage" data-dir={player.forward ? 'forward' : 'back'}>
        <View frame={frame} frames={frames} />
        <ul className="legend">
          {legend.map((item) => (
            <li key={item.mark}>
              <svg viewBox="0 0 16 16" className={`cell cell-${item.mark}`} aria-hidden="true"><rect x={1.5} y={1.5} width={13} height={13} rx={3} /></svg>
              {item.label}
            </li>
          ))}
        </ul>
      </div>
      <Controls player={player} area={area} />
      <CodePanel code={code} frame={frame} />
    </div>
  )
}
