import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Footer } from './components/Footer'
import { Nav } from './components/Nav'
import { ShapeDefs } from './components/ShapeDefs'
import { Home } from './home/Home'
import { NextUp } from './pages/NextUp'

function ScrollOnNavigate() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    const target = hash ? document.getElementById(hash.slice(1)) : null
    if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

export function App() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <ShapeDefs />
      <ScrollOnNavigate />
      <Nav />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/recurrence-relations"
            element={
              <NextUp title="Recurrence relations" aside="(solver)">
                Type a recurrence, pick a method, and follow the solution line by line. This page is being built next.
              </NextUp>
            }
          />
          <Route
            path="/algorithms"
            element={
              <NextUp title="Algorithms" aside="(visualized)">
                Pick an algorithm, give it your own input, and step through every move. This page is being built next.
              </NextUp>
            }
          />
          <Route
            path="*"
            element={
              <NextUp title="No such page" aside="(404)">
                Nothing lives at this address. The home page has links to everything.
              </NextUp>
            }
          />
        </Routes>
      </main>
      <Footer />
    </>
  )
}
