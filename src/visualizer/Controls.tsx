import { useEffect, type CSSProperties, type RefObject } from 'react'
import { speeds, type Player } from '../engine/usePlayer'

/** Arrow keys and space, while the visualizer is on screen and nobody is typing. */
function useKeys(player: Player, area: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
      const target = event.target as HTMLElement
      const scrub = target.matches('input[type="range"]')
      if (!scrub && target.closest('input, textarea, select, [contenteditable]')) return
      if (event.key === ' ' && target.closest('button, a')) return

      const box = area.current!.getBoundingClientRect()
      const middle = window.innerHeight / 2
      if (box.top > middle || box.bottom < middle) return

      const action = { ArrowRight: player.next, ArrowLeft: player.back, ' ': player.toggle }[event.key]
      if (!action) return
      event.preventDefault()
      action()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [player.next, player.back, player.toggle, area])
}

export function Controls({ player, area }: { player: Player; area: RefObject<HTMLElement | null> }) {
  useKeys(player, area)
  const { index, last, atEnd, playing, speed } = player

  return (
    <div className="controls" role="group" aria-label="Playback">
      {/* Not `disabled`: that would drop the keyboard focus on reaching either end. */}
      <div className="controls-buttons">
        <button type="button" className="ctl" onClick={() => player.seek(0)} aria-disabled={index === 0}>Restart</button>
        <button type="button" className="ctl" onClick={player.back} aria-disabled={index === 0}>Back</button>
        <button type="button" className="ctl ctl-play" onClick={player.toggle}>{playing ? 'Pause' : atEnd ? 'Replay' : 'Play'}</button>
        <button type="button" className="ctl" onClick={player.next} aria-disabled={atEnd}>Next</button>
      </div>
      <label className="speed">
        Speed
        <select value={speed} onChange={(event) => player.setSpeed(Number(event.target.value))}>
          {speeds.map((s) => <option key={s} value={s}>{s}×</option>)}
        </select>
      </label>
      <p className="step-count">Step {index + 1} of {last + 1}</p>
      <input
        type="range"
        className="scrub"
        aria-label="Step"
        aria-valuetext={`Step ${index + 1} of ${last + 1}`}
        min={0}
        max={last}
        value={index}
        disabled={last === 0}
        style={{ '--done': `${last ? (index / last) * 100 : 100}%` } as CSSProperties}
        onChange={(event) => player.seek(Number(event.target.value))}
      />
    </div>
  )
}
