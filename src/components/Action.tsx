import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

const Crescent = ({ side }: { side: 'left' | 'right' }) => (
  <svg className={`crescent crescent-${side}`} viewBox="0 0 10 20" aria-hidden="true">
    <path d="M9 1C3 3 1 6.500 1 10s2 7 8 9C6 16 5 13 5 10s1-6 4-9Z" />
  </svg>
)

/** Red button with a crescent at each end. On hover the label rolls and the crescents spring. */
export function Action({ to, children, tone = 'red' }: { to: string; children: ReactNode; tone?: 'red' | 'wine' }) {
  const className = `action action-${tone}`
  const label = (
    <>
      <Crescent side="left" />
      <span className="roll"><span>{children}</span></span>
      <Crescent side="right" />
    </>
  )
  // Other sites open in a new tab, like the footer's links.
  return to.startsWith('https://')
    ? <a className={className} href={to} target="_blank" rel="noreferrer">{label}</a>
    : <Link className={className} to={to}>{label}</Link>
}

export function Bracketed({ children }: { children: ReactNode }) {
  return (
    <p className="bracketed">
      <Crescent side="left" />
      {children}
      <Crescent side="right" />
    </p>
  )
}
