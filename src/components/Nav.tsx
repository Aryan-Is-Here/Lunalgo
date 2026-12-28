import { Link } from 'react-router-dom'

export const Wordmark = () => (
  <span className="wordmark" aria-label="Lunalgo">
    <span aria-hidden="true">Lunalg<img src="/img/moon.webp" alt="" /></span>
  </span>
)

export function Nav() {
  return (
    <header className="nav">
      <Link to="/" className="nav-home"><Wordmark /></Link>
      <nav className="nav-links" aria-label="On this page">
        <Link to="/#definition">Definition</Link>
        <Link to="/#rules">Rules</Link>
        <Link to="/#design">Design</Link>
        <Link to="/#cost">Cost</Link>
      </nav>
      <nav className="nav-tools" aria-label="Tools">
        <Link to="/recurrence-relations">Recurrence<span className="nav-long"> solver</span></Link>
        <Link to="/algorithms">Algorithms</Link>
      </nav>
    </header>
  )
}
