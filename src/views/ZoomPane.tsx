import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import type { Box } from './layout'

type View = { x: number; y: number; k: number }
type Point = { x: number; y: number }
/** The pane, and the space to keep free along its bottom. */
type Size = { w: number; h: number; end: number }
/** Which part of a target too large for the pane to show. Row names sit at the start, a tree's root in the middle. */
type Wide = 'start' | 'middle'

const MIN = 0.25
const MAX = 4
const PAD = 24
/** Clears the zoom buttons, which lie over the drawing unless the screen is this narrow. */
const PAD_BOTTOM = 58
const BUTTONS_BELOW = '(max-width: 620px)'

/** Space to keep free along the bottom. The legend is there too, sometimes on two lines. */
function bottom(pane: HTMLElement) {
  if (window.matchMedia(BUTTONS_BELOW).matches) return PAD
  const legend = pane.closest('.stage')?.querySelector<HTMLElement>('.legend')
  return Math.max(PAD_BOTTOM, legend ? legend.offsetHeight + 18 : 0)
}
/** On a phone, fitting everything makes numbers unreadable, so start zoomed in and follow the action. */
const NARROW = 600
const READABLE = 0.72
const START = 0.8
const START_WIDE = 0.95

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))

function fitView(content: Box, size: Size): View {
  const k = clamp(Math.min((size.w - PAD * 2) / content.width, (size.h - PAD - size.end) / content.height), MIN, 1.5)
  return {
    k,
    x: size.w / 2 - (content.x + content.width / 2) * k,
    y: (size.h + PAD - size.end) / 2 - (content.y + content.height / 2) * k,
  }
}

/** Leaves no empty space beside a drawing that is larger than the pane, and centers a smaller one. */
function settle(view: View, content: Box, size: Size): View {
  const rest = (start: number, length: number, offset: number, room: number, padEnd: number) => {
    const most = PAD - start * view.k
    const least = room - padEnd - (start + length) * view.k
    return least > most ? (least + most) / 2 : clamp(offset, least, most)
  }
  return {
    k: view.k,
    x: rest(content.x, content.width, view.x, size.w, PAD),
    y: rest(content.y, content.height, view.y, size.h, size.end),
  }
}

/** Moves only as far as needed to bring `target` inside the pane. */
function reveal(view: View, target: Box, size: Size, wide: Wide): View {
  const shift = (start: number, length: number, offset: number, room: number, padEnd: number) => {
    const from = start * view.k + offset
    const to = from + length * view.k
    if (to - from > room - PAD - padEnd) {
      if (wide === 'middle') return (room + PAD - padEnd - to - from) / 2
      return from >= PAD && from < room / 2 ? 0 : PAD - from
    }
    if (from < PAD) return PAD - from
    if (to > room - padEnd) return room - padEnd - to
    return 0
  }
  const dx = shift(target.x, target.width, view.x, size.w, PAD)
  const dy = shift(target.y, target.height, view.y, size.h, size.end)
  return dx || dy ? { ...view, x: view.x + dx, y: view.y + dy } : view
}

function zoomAt(view: View, point: Point, factor: number): View {
  const k = clamp(view.k * factor, MIN, MAX)
  return { k, x: point.x - ((point.x - view.x) * k) / view.k, y: point.y - ((point.y - view.y) * k) / view.k }
}

/**
 * The drawing surface every visualizer sits in. Drag to pan; pinch, use the
 * buttons, or scroll (after clicking it, or with Ctrl held) to zoom. A plain
 * scroll over an untouched pane still scrolls the page. With the keyboard,
 * Shift and an arrow key pan.
 */
export function ZoomPane({ content, target, label, readable = READABLE, readableWide = 0, wide = 'start', children }: {
  content: Box
  /** What the current step is about. Kept in sight while following. */
  target: Box
  label: string
  /** On a phone, the smallest scale at which everything is still shown at once. */
  readable?: number
  /** The same for larger screens. Only needed by drawings that can get very large. */
  readableWide?: number
  wide?: Wide
  children: ReactNode
}) {
  const host = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<Size>({ w: 0, h: 0, end: PAD })
  // `null` shows everything and refits when the pane or its content changes.
  const [manual, setManual] = useState<View | null>(null)
  const [follow, setFollow] = useState(true)
  const [dragging, setDragging] = useState(false)
  const pointers = useRef(new Map<number, Point>())
  const started = useRef<Point | null>(null)

  const fitted = size.w ? fitView(content, size) : { x: 0, y: 0, k: 1 }
  const view = manual ?? fitted
  const latest = useRef(view)
  latest.current = view

  useLayoutEffect(() => {
    const el = host.current!
    let first = true
    const measure = () => {
      const next = { w: el.clientWidth, h: el.clientHeight, end: bottom(el) }
      setSize(next)
      if (first && next.w) {
        first = false
        const fit = fitView(content, next)
        const narrow = next.w < NARROW
        if (fit.k < (narrow ? readable : readableWide)) {
          const k = narrow ? START : START_WIDE
          const centered = {
            k,
            x: next.w / 2 - (target.x + target.width / 2) * k,
            y: PAD - target.y * k,
          }
          setManual(reveal(settle(centered, content, next), target, next, wide))
        }
      }
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
    // Only the starting position depends on the content.
  }, [])

  useEffect(() => {
    if (follow && size.w) setManual((now) => now && reveal(now, target, size, wide))
  }, [follow, target.x, target.y, target.width, target.height, size])

  useEffect(() => {
    const el = host.current!
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && document.activeElement !== el) return
      event.preventDefault()
      const box = el.getBoundingClientRect()
      const point = { x: event.clientX - box.left, y: event.clientY - box.top }
      const pixels = event.deltaY * (event.deltaMode === 1 ? 16 : 1)
      const factor = Math.exp(-clamp(pixels, -120, 120) * (event.ctrlKey ? 0.008 : 0.0022))
      setManual(zoomAt(latest.current, point, factor))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const zoomBy = useCallback((factor: number) => {
    const { x, y, k } = latest.current
    // Zoom around the current step if following it, otherwise around the middle.
    const point = follow
      ? { x: (target.x + target.width / 2) * k + x, y: (target.y + target.height / 2) * k + y }
      : { x: size.w / 2, y: size.h / 2 }
    setManual(zoomAt(latest.current, point, factor))
  }, [size, follow, target])

  const onKeyDown = (event: KeyboardEvent) => {
    const way = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key]
    if (!way || !event.shiftKey) return
    event.preventDefault()
    setFollow(false)
    const { x, y, k } = latest.current
    setManual({ k, x: x + way[0] * 60, y: y + way[1] * 60 })
  }

  const local = (event: PointerEvent): Point => {
    const box = host.current!.getBoundingClientRect()
    return { x: event.clientX - box.left, y: event.clientY - box.top }
  }

  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return
    const point = local(event)
    pointers.current.set(event.pointerId, point)
    started.current = point
  }

  const onPointerMove = (event: PointerEvent) => {
    const before = pointers.current.get(event.pointerId)
    if (!before) return
    const now = local(event)

    if (pointers.current.size === 1 && !dragging) {
      // A small wobble is still a click, not a drag.
      const from = started.current!
      if (Math.hypot(now.x - from.x, now.y - from.y) < 4) return
    }
    if (!dragging) {
      setDragging(true)
      setFollow(false)
      host.current!.setPointerCapture(event.pointerId)
    }

    let next = latest.current
    const other = [...pointers.current].find(([id]) => id !== event.pointerId)?.[1]
    if (other) {
      const spread = (a: Point) => Math.max(1, Math.hypot(a.x - other.x, a.y - other.y))
      const middle = (a: Point) => ({ x: (a.x + other.x) / 2, y: (a.y + other.y) / 2 })
      const [m0, m1] = [middle(before), middle(now)]
      next = zoomAt(next, m0, spread(now) / spread(before))
      next = { ...next, x: next.x + m1.x - m0.x, y: next.y + m1.y - m0.y }
    } else {
      next = { ...next, x: next.x + now.x - before.x, y: next.y + now.y - before.y }
    }
    pointers.current.set(event.pointerId, now)
    latest.current = next
    setManual(next)
  }

  const onPointerEnd = (event: PointerEvent) => {
    pointers.current.delete(event.pointerId)
    if (pointers.current.size === 0) setDragging(false)
  }

  return (
    <div className="pane">
      <div
        ref={host}
        className="pane-surface"
        tabIndex={0}
        role="group"
        aria-label={`${label}. Drag, or press Shift and an arrow key, to move around.`}
        data-dragging={dragging || undefined}
        data-zoomed={manual ? true : undefined}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onPointerLeave={onPointerEnd}
      >
        <svg width="100%" height="100%" aria-hidden="true">
          {size.w > 0 && (
            <g className="pane-world" style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})` }}>
              {children}
            </g>
          )}
        </svg>
      </div>
      <div className="pane-tools">
        <button type="button" onClick={() => zoomBy(1 / 1.3)} aria-label="Zoom out">
          <svg viewBox="0 0 16 16"><path d="M3 8h10" /></svg>
        </button>
        <button type="button" onClick={() => zoomBy(1.3)} aria-label="Zoom in">
          <svg viewBox="0 0 16 16"><path d="M3 8h10M8 3v10" /></svg>
        </button>
        <button type="button" onClick={() => setManual(null)} aria-pressed={!manual}>Fit</button>
        <button type="button" onClick={() => setFollow(!follow)} aria-pressed={follow} title="Keep the current step in sight when zoomed in">Follow</button>
      </div>
    </div>
  )
}
