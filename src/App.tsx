import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Footer } from './components/Footer'
import { LoadGuard } from './components/LoadGuard'
import { Nav } from './components/Nav'
import { ShapeDefs } from './components/ShapeDefs'
import { Home } from './home/Home'
import { NotFound } from './pages/NextUp'

const SolverPage = lazy(() => import('./pages/SolverPage').then((m) => ({ default: m.SolverPage })))
const AlgorithmsPage = lazy(() => import('./pages/Listing').then((m) => ({ default: m.AlgorithmsPage })))
const SectionPage = lazy(() => import('./pages/Listing').then((m) => ({ default: m.SectionPage })))
const AlgorithmPage = lazy(() => import('./pages/AlgorithmPage').then((m) => ({ default: m.AlgorithmPage })))

function ScrollOnNavigate() {
  const { pathname, hash, key, state } = useLocation()
  const first = useRef(key)
  useEffect(() => {
    // Set by pages that keep their input in the address without leaving.
    if (state?.stay) return
    const target = hash ? document.getElementById(hash.slice(1)) : null
    if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)
    // Keyboards and screen readers carry on from the new place, not from the link that led there.
    if (key === first.current) return
    const place = target ?? document.getElementById('main')!
    if (!place.hasAttribute('tabindex')) place.tabIndex = -1
    place.focus({ preventScroll: true })
    // `key` changes on every click, so the same link works twice.
  }, [pathname, hash, key])
  return null
}

export function App() {
  const { pathname } = useLocation()
  const inner = pathname !== '/'

  useLayoutEffect(() => {
    const { dataset } = document.documentElement
    if (inner) dataset.theme = 'inner'
    else delete dataset.theme
  }, [inner])

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <ShapeDefs />
      <ScrollOnNavigate />
      <Nav />
      <main id="main" tabIndex={-1}>
        <LoadGuard key={pathname}>
          <Suspense fallback={<div className="loading" role="status"><span className="sr">Loading</span></div>}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/recurrence-relations" element={<SolverPage />} />
              <Route path="/algorithms" element={<AlgorithmsPage />} />
              <Route path="/algorithms/:section" element={<SectionPage />} />
              <Route path="/algorithms/:section/:id" element={<AlgorithmPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </LoadGuard>
      </main>
      <Footer />
    </>
  )
}
