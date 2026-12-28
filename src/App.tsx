import { lazy, Suspense, useEffect, useLayoutEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Footer } from './components/Footer'
import { LoadGuard } from './components/LoadGuard'
import { Nav } from './components/Nav'
import { ShapeDefs } from './components/ShapeDefs'
import { Home } from './home/Home'
import { NextUp, NotFound } from './pages/NextUp'

const AlgorithmsPage = lazy(() => import('./pages/Listing').then((m) => ({ default: m.AlgorithmsPage })))
const SectionPage = lazy(() => import('./pages/Listing').then((m) => ({ default: m.SectionPage })))
const AlgorithmPage = lazy(() => import('./pages/AlgorithmPage').then((m) => ({ default: m.AlgorithmPage })))

function ScrollOnNavigate() {
  const { pathname, hash, key } = useLocation()
  useEffect(() => {
    const target = hash ? document.getElementById(hash.slice(1)) : null
    if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)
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
      <main id="main">
        <LoadGuard key={pathname}>
          <Suspense fallback={<div className="loading" role="status"><span className="sr">Loading</span></div>}>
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
