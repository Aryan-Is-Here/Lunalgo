import { useLayoutEffect, useRef, useState } from 'react'
import type { Spot } from './graph'

const TIME = 300

/**
 * Moves things to their new places instead of making them jump, so a rotation or
 * a link can be followed. Lines drawn between the returned spots stay attached.
 */
export function useGlide<Id>(spots: Map<Id, Spot>): Map<Id, Spot> {
  const [shown, setShown] = useState(spots)
  const drawn = useRef(spots)
  const key = [...spots].map(([id, { x, y }]) => `${id} ${x} ${y}`).join()

  useLayoutEffect(() => {
    const from = drawn.current
    const show = (next: Map<Id, Spot>) => {
      drawn.current = next
      setShown(next)
    }
    const moves = [...spots].some(([id, to]) => from.has(id) && (from.get(id)!.x !== to.x || from.get(id)!.y !== to.y))
    if (!moves || matchMedia('(prefers-reduced-motion: reduce)').matches) return show(spots)

    const started = performance.now()
    let request = requestAnimationFrame(function tick(now) {
      const t = Math.min(1, Math.max(0, (now - started) / TIME))
      const done = 1 - (1 - t) ** 3
      show(new Map([...spots].map(([id, to]) => {
        const start = from.get(id) ?? to
        return [id, { x: start.x + (to.x - start.x) * done, y: start.y + (to.y - start.y) * done }]
      })))
      if (t < 1) request = requestAnimationFrame(tick)
    })
    // Browsers pause animation in hidden pages, but the picture still has to be right.
    const end = setTimeout(() => { cancelAnimationFrame(request); show(spots) }, TIME * 2)
    return () => { cancelAnimationFrame(request); clearTimeout(end) }
  }, [key])

  return new Map([...spots].map(([id, spot]) => [id, shown.get(id) ?? spot]))
}
