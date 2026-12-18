import Reveal from './components/Reveal.jsx'
import SiteFooter from './components/SiteFooter.jsx'
import { Suspense, useLayoutEffect } from 'react'
import { Routes, Route, useNavigationType } from 'react-router-dom'
import { saveHomeScroll, savedHomeScroll } from './scrollMemory.js'
import Header from './components/Header.jsx'
import BlueCursor from './components/BlueCursor.jsx'
import WorkGrid from './components/WorkGrid.jsx'
import CaseStudy from './pages/CaseStudy.jsx'
import { pickHero } from './heroes/index.js'
// a lab page for trying out visuals, on localhost only (left out of the built
// site)
// the intro's styles (and the org logos' the About tab uses), kept with the
// hero's
import './components/HeroScene.css'

const NAME = 'Jennifer Yi'

// the site puts each page's scroll back itself (below, and the case
// study starts at its top), rather than the browser guessing
if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'

// the home page remembers how far down it is as you scroll, and coming
// back to it (back, not a fresh visit) lands there straight away, before
// it's drawn - no jump to the top and long glide back down
function HomeScrollMemory() {
  const navigationType = useNavigationType()
  useLayoutEffect(() => {
    const saved = savedHomeScroll()
    if (navigationType === 'POP' && saved != null) window.scrollTo(0, saved)
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(saveHomeScroll)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
    }
    // (only on arriving)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return null
}

function App() {
  // an older hero in place of the intro (off unless picked in heroes/index.js)
  const AltHero = pickHero()
  return (
    <div>
      {/* the mouse: a blue dot (BlueCursor.jsx) */}
      <BlueCursor />
      <Header />
      <Routes>
        {/* home: my name, then the grid of work */}
        <Route
          path="/"
          element={
            <main className="page-in">
              <HomeScrollMemory />
              {AltHero ? (
                <Suspense fallback={null}>
                  <AltHero />
                </Suspense>
              ) : (
              <div className="home-first">
                {/* my name */}
                <section className="home-intro">
                  {/* the name with a full stop, drawn the same size as
                      the i's dot (read out as the plain name) */}
                  <h1 className="home-intro__name" aria-label={NAME}>
                    <span aria-hidden="true">
                      {/* each word slides up into view in turn, the full
                          stop last */}
                      <Reveal kind="mask" delay={100} step={110}>
                        Jennifer Yi<span className="home-intro__dot" />
                      </Reveal>
                    </span>
                  </h1>
                </section>
              </div>
              )}
              {/* work, playground and about, picked from a line of words */}
              <WorkGrid />
            </main>
          }
        />
        {/* a project's case study */}
        <Route path="/work/:slug" element={<CaseStudy />} />
      </Routes>
      {/* name, links and contact, with the hero's grass along the bottom */}
      <SiteFooter />
    </div>
  )
}

export default App
