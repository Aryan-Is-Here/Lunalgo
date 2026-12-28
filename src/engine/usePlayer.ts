import { useCallback, useEffect, useState } from 'react'

export const speeds = [0.5, 1, 2, 4]
const BASE_MS = 1100

/** Position in a list of frames, plus the clock that moves it. */
export function usePlayer(length: number) {
  const [at, setAt] = useState({ index: 0, forward: true })
  const [running, setRunning] = useState(false)
  const [speed, setSpeed] = useState(1)
  const last = length - 1
  const atEnd = at.index >= last
  const playing = running && !atEnd

  const move = useCallback((to: (index: number) => number) => {
    setAt((now) => {
      const index = Math.min(last, Math.max(0, to(now.index)))
      return index === now.index ? now : { index, forward: index > now.index }
    })
  }, [last])

  const seek = useCallback((index: number) => { setRunning(false); move(() => index) }, [move])
  const next = useCallback(() => { setRunning(false); move((i) => i + 1) }, [move])
  const back = useCallback(() => { setRunning(false); move((i) => i - 1) }, [move])
  const toggle = useCallback(() => {
    if (playing) return setRunning(false)
    if (atEnd) move(() => 0)
    setRunning(true)
  }, [playing, atEnd, move])

  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => move((i) => i + 1), BASE_MS / speed)
    return () => clearTimeout(timer)
  }, [playing, at.index, speed, move])

  // Reaching the end stops the clock, so stepping back doesn't start it again.
  useEffect(() => { if (atEnd) setRunning(false) }, [atEnd])

  return { index: at.index, forward: at.forward, last, atEnd, playing, speed, setSpeed, seek, next, back, toggle }
}

export type Player = ReturnType<typeof usePlayer>
