import { Link, NavLink, useLocation } from 'react-router-dom'
import { asset } from '../lib/asset'

export const Wordmark = () => (
  <span className="wordmark">
    <span className="sr">Lunalgo</span>
    <span aria-hidden="true">Lunalg<img src={asset('img/moon.webp')} alt="" /></span>
  </span>
)

export function Nav() {
  const home = useLocation().pathname === '/'
  return (
    <header className="nav">
      <Link to="/" className="nav-home"><Wordmark /></Link>
      {home && (
        <nav className="nav-links" aria-label="On this page">
          <Link to="/#definition">Definition</Link>
          <Link to="/#rules">Rules</Link>
          <Link to="/#design">Design</Link>
          <Link to="/#cost">Cost</Link>
        </nav>
      )}
      <nav className="nav-tools" aria-label="Tools">
        <NavLink to="/recurrence-relations">Recurrence<span className="nav-long"> solver</span></NavLink>
        <NavLink to="/algorithms">Algorithms</NavLink>
      </nav>
    </header>
  )
}
