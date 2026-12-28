import { useEffect, useRef, type ReactNode } from 'react'
import { asset } from '../lib/asset'

/** The gap left for the moon in ALGORITHM. */
export const MoonSlot = ({ at }: { at: 'from' | 'to' }) => (
  <span className="moon-slot" data-moon={at}><img src={asset('img/moon.webp')} alt="" /></span>
)

const reducedMotion = '(prefers-reduced-motion: reduce)'

/**
 * One moon is the O in two headlines. Scrolling carries it out of the hero's
 * ALGORITHM and into the definition's. With reduced motion both slots simply
 * show their own still moon.
 */
export function MoonDrop({ children }: { children: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null)
  const moon = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const root = wrap.current!
    const el = moon.current!
    const media = window.matchMedia(reducedMotion)
    let from = { x: 0, y: 0, size: 1 }
    let to = from
    let end = 1
    let frame = 0

    const draw = () => {
      frame = 0
      const p = Math.min(1, Math.max(0, window.scrollY / end))
      const size = from.size + (to.size - from.size) * p
      const x = from.x + (to.x - from.x) * p
      const y = from.y + (to.y - from.y) * p
      el.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px) scale(${size / 100}) rotate(${p * 360}deg)`
      root.style.setProperty('--p', String(Math.min(1, window.scrollY / (window.innerHeight * 0.6))))
    }
    const schedule = () => { frame ||= requestAnimationFrame(draw) }

    const measure = () => {
      const box = root.getBoundingClientRect()
      const read = (name: string) => {
        const r = root.querySelector(`[data-moon="${name}"]`)!.getBoundingClientRect()
        return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2, size: r.width }
      }
      from = read('from')
      to = read('to')
      // Land just below the middle of the screen, and always before the scroll
      // position the "Definition" link jumps to.
      const top = box.top + window.scrollY
      const section = root.querySelector<HTMLElement>('#definition')!.offsetTop
      end = Math.max(1, top + Math.min(to.y - window.innerHeight * 0.58, section - 120))
      draw()
    }

    const setMode = () => root.toggleAttribute('data-still', media.matches)

    setMode()
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    root.addEventListener('fitted', measure)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', schedule, { passive: true })
    media.addEventListener('change', setMode)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      root.removeEventListener('fitted', measure)
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', schedule)
      media.removeEventListener('change', setMode)
    }
  }, [])

  return (
    <div ref={wrap} className="moon-drop">
      {children}
      <img ref={moon} className="moon" src={asset('img/moon.webp')} alt="" />
    </div>
  )
}
