import { useLayoutEffect, useRef, type ReactNode } from 'react'

export type Line = { text: ReactNode; face: 'wide' | 'tall' }

/** A poster headline: every line is scaled until it fills the same width. */
export function FitStack({ lines, label, as: Tag = 'h2', className = '' }: {
  lines: Line[]
  label: string
  as?: 'h1' | 'h2'
  className?: string
}) {
  const ref = useRef<HTMLHeadingElement>(null)

  useLayoutEffect(() => {
    const stack = ref.current!
    const fit = () => {
      const width = stack.clientWidth
      for (const line of stack.children as HTMLCollectionOf<HTMLElement>) {
        line.style.fontSize = '100px'
        const natural = (line.firstElementChild as HTMLElement).getBoundingClientRect().width
        line.style.fontSize = `${(width / natural) * 100}px`
      }
      stack.dispatchEvent(new CustomEvent('fitted', { bubbles: true }))
    }
    fit()
    document.fonts.ready.then(fit)
    let last = stack.clientWidth
    const observer = new ResizeObserver(() => {
      if (stack.clientWidth !== last) {
        last = stack.clientWidth
        fit()
      }
    })
    observer.observe(stack)
    return () => observer.disconnect()
  }, [])

  return (
    <Tag ref={ref} className={`fit ${className}`} aria-label={label}>
      {lines.map((line, i) => (
        <span key={i} className={`fit-line fit-${line.face}`} aria-hidden="true">
          <span>{line.text}</span>
        </span>
      ))}
    </Tag>
  )
}
