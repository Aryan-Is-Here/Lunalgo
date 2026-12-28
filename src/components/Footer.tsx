import { Link } from 'react-router-dom'
import { site } from '../site'
import { Wordmark } from './Nav'

const strip = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

const contacts = [
  { name: 'GitHub', value: site.github, href: site.github, text: strip(site.github) },
  { name: 'LinkedIn', value: site.linkedin, href: site.linkedin, text: strip(site.linkedin) },
  { name: 'Gmail', value: site.email, href: `mailto:${site.email}`, text: site.email },
  { name: 'Phone', value: site.phone, href: `tel:${site.phone.replace(/[^\d+]/g, '')}`, text: site.phone },
]

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-about">
          <Wordmark />
          <p>Visualizers for the design and analysis of algorithms. Built by {site.author}.</p>
          <nav aria-label="Footer">
            <Link to="/recurrence-relations">Recurrence Relations Solver</Link>
            <Link to="/algorithms">Algorithms</Link>
          </nav>
        </div>
        <address>
          <h2>Get in touch</h2>
          <ul>
            {contacts.map(({ name, value, href, text }) =>
              value ? (
                <li key={name}>
                  <a href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}>
                    <strong>{name}</strong>
                    <span>{text}</span>
                  </a>
                </li>
              ) : import.meta.env.DEV ? (
                <li key={name} className="missing">
                  <strong>{name}</strong>
                  <span>Add yours in src/site.ts</span>
                </li>
              ) : null,
            )}
          </ul>
        </address>
      </div>
      <p className="footer-credit">Photos from Unsplash, recolored.</p>
    </footer>
  )
}
