import { useRef, type KeyboardEvent, type ReactNode } from 'react'

type Item = { id: string; label: ReactNode }

/** Accessible tab list: one stop in the tab order, arrow keys to move. */
export function Tabs({ items, value, onChange, label, panel, className }: {
  items: Item[]
  value: string
  onChange: (id: string) => void
  label: string
  panel: string
  className: string
}) {
  const list = useRef<HTMLDivElement>(null)

  const onKeyDown = (event: KeyboardEvent) => {
    const at = items.findIndex((item) => item.id === value)
    const next = {
      ArrowRight: (at + 1) % items.length,
      ArrowDown: (at + 1) % items.length,
      ArrowLeft: (at - 1 + items.length) % items.length,
      ArrowUp: (at - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    onChange(items[next].id)
    ;(list.current!.children[next] as HTMLElement).focus()
  }

  return (
    <div ref={list} role="tablist" aria-label={label} className={className} onKeyDown={onKeyDown}>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          id={`${panel}-${item.id}`}
          aria-controls={panel}
          aria-selected={item.id === value}
          tabIndex={item.id === value ? 0 : -1}
          onClick={() => onChange(item.id)}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}
