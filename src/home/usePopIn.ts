import { useEffect, useRef } from 'react'

/** Marks each `.pop` child as it first scrolls into view, so it springs in once. */
export function usePopIn<T extends HTMLElement>(key?: unknown) {
  const ref = useRef<T>(null)
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      let order = 0
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const el = entry.target as HTMLElement
        el.style.animationDelay = `${order++ * 70}ms`
        el.classList.add('in')
        observer.unobserve(el)
      }
    }, { rootMargin: '0px 0px -8% 0px' })
    ref.current!.querySelectorAll('.pop:not(.in)').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [key])
  return ref
}
