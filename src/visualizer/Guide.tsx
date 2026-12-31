import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'

type Side = 'above' | 'below' | 'left' | 'right'

/** What a new visitor needs, in the order they need it. `beside` leaves the drawing in view, `stacked` is for one column. */
export const stops: { part: string; title: string; text: string; keys?: string; beside: Side; stacked: Side }[] = [
  { part: '.controls', title: 'Press Next', text: 'Each press runs one step of the algorithm. Back undoes it, and Play runs the steps for you.', keys: 'The arrow keys and space bar work too.', beside: 'right', stacked: 'above' },
  { part: '.message', title: 'Read what happened', text: 'This line explains the step you are on. Press Next and it changes.', beside: 'right', stacked: 'above' },
  { part: '.stage', title: 'Watch the drawing', text: 'Colors show what is being worked on and what is finished. The key inside the drawing explains each one.', beside: 'right', stacked: 'above' },
  { part: '.code-panel', title: 'Follow the code', text: 'The red line is the one running now. The boxes under it show what each variable holds.', beside: 'left', stacked: 'above' },
  { part: '.input-bar', title: 'Try your own', text: 'Type an input and press Run, or press Random for a new example.', beside: 'below', stacked: 'below' },
]

const KEY = 'lunalgo-guide-seen'
// Storage can be blocked. Then the guide just isn't remembered.
const seen = () => { try { return localStorage.getItem(KEY) !== null } catch { return false } }
const remember = () => { try { localStorage.setItem(KEY, '1') } catch { /* see above */ } }

/** Opens by itself the first time the controls are on screen, and from then on only when asked. */
export function useGuide(host: RefObject<HTMLElement | null>) {
  const [open, setOpen] = useState<'asked' | 'first visit' | null>(null)
  useEffect(() => {
    if (seen()) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      if (!seen()) setOpen((now) => now ?? 'first visit')
    }, { threshold: 1 })
    observer.observe(host.current!.querySelector('.controls')!)
    return () => observer.disconnect()
  }, [host])
  return { open, ask: () => setOpen('asked'), close: () => { remember(); setOpen(null) } }
}

const GAP = 14
const WIDTH = 340

/** A card that walks around the visualizer and rings the part it talks about. Everything stays usable meanwhile. */
export function Guide({ host, asked, run, onClose }: { host: RefObject<HTMLElement | null>; asked: boolean; run: number; onClose: () => void }) {
  const [at, setAt] = useState(0)
  const card = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const span = useRef({ top: 0, bottom: 0 })
  const stop = stops[at]

  // Placed by hand, because the parts change size with the step, the input and the window.
  useLayoutEffect(() => {
    const area = host.current!
    const part = area.querySelector(stop.part)!
    const place = () => {
      const base = area.getBoundingClientRect()
      const box = part.getBoundingClientRect()
      const [x, y] = [box.left - base.left, box.top - base.top]
      const oneColumn = area.querySelector('.code-panel')!.getBoundingClientRect().left < base.left + base.width / 2
      const side = oneColumn ? stop.stacked : stop.beside
      const width = base.width < WIDTH + 80 ? base.width : WIDTH
      card.current!.style.width = `${width}px`
      const height = card.current!.offsetHeight
      const left = side === 'right' ? x + box.width + GAP : side === 'left' ? x - GAP - width : x
      // Beside a short part at the bottom, grow upwards instead of past the end.
      const top = side === 'above' ? y - GAP - height : side === 'below' ? y + box.height + GAP : Math.min(y, base.height - height)
      Object.assign(card.current!.style, { left: `${left}px`, top: `${top}px` })
      span.current = { top: Math.min(top, y), bottom: Math.max(top + height, y + box.height) }
      Object.assign(ring.current!.style, { left: `${x}px`, top: `${y}px`, width: `${box.width}px`, height: `${box.height}px`, borderRadius: parseFloat(getComputedStyle(part).borderRadius) ? '' : '10px' })
    }
    place()
    const observer = new ResizeObserver(place)
    for (const element of [area, card.current!, ...stops.map((s) => area.querySelector(s.part)!)]) observer.observe(element)
    return () => observer.disconnect()
  }, [host, stop, run])

  // Bring the part and the card into view, unless the visitor is only scrolling past.
  const moved = useRef(asked)
  useEffect(() => {
    if (!moved.current) return void (moved.current = true)
    // From where the card is going: it is still on its way there. The header takes the first 100px.
    const base = host.current!.getBoundingClientRect().top
    const top = base + span.current.top - 100
    const bottom = base + span.current.bottom + 16 - window.innerHeight
    if (top < 0 || bottom > 0) window.scrollBy({ top: top < 0 ? top : Math.min(bottom, top) })
  }, [host, stop])

  useEffect(() => { if (asked) card.current!.focus({ preventScroll: true }) }, [asked])

  const last = at === stops.length - 1
  return (
    <>
      <div ref={ring} className="guide-ring" aria-hidden="true" />
      <div
        ref={card} className="guide" role="dialog" aria-labelledby="guide-title" aria-describedby="guide-text" tabIndex={-1}
        onKeyDown={(event) => { if (event.key === 'Escape') onClose() }}
      >
        <div aria-live="polite">
          <h3 id="guide-title">{stop.title}</h3>
          <p id="guide-text">{stop.text}{stop.keys && <span className="guide-keys"> {stop.keys}</span>}</p>
        </div>
        <div className="guide-foot">
          <button type="button" className="guide-go" onClick={() => (last ? onClose() : setAt(at + 1))}>{last ? 'Done' : 'Got it'}</button>
          {!last && <button type="button" className="guide-skip" onClick={onClose}>Skip</button>}
          <span>{at + 1} of {stops.length}</span>
        </div>
      </div>
    </>
  )
}
