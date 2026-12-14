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
// the intro's styles (and the org logos'), kept with the hero's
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

// a place I've worked, with its logo just before its name, in the text's
// colour (the logo's used as a mask, so it follows the text into dark mode).
// With href it's a link
function Org({ logo, href, children }) {
  const logoEl = <span className="org__logo" style={{ '--logo': `url(${logo})` }} aria-hidden="true" />
  if (href) {
    return (
      <a className="org" href={href} target="_blank" rel="noopener noreferrer">
        {logoEl}
        <span>{children}</span>
      </a>
    )
  }
  return (
    <span className="org">
      {logoEl}
      {children}
    </span>
  )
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
        {/* home: my name and a line about me, then the grid of work (the
            landscape scene its first box) */}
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
                {/* the name on the left, the line about me on the right */}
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
                  <p className="home-intro__about">
                    {/* rising in word by word just after the name */}
                    <Reveal delay={450} step={14}>
                      Previously design engineer at{' '}
                      {/* Carta's logo is its name (a boxed wordmark), so it
                          stands in for the word */}
                      <a href="https://carta.com/" target="_blank" rel="noopener noreferrer" aria-label="Carta">
                        <span className="org__logo org__logo--wordmark" style={{ '--logo': 'url(/photos/carta-logo.png)' }} aria-hidden="true" />
                      </a>,{' '}
                      {/* Aristotle's logo is its name too (a wordmark) */}
                      <a href="https://www.heyaristotle.com/" target="_blank" rel="noopener noreferrer" aria-label="Aristotle">
                        <span className="org__logo org__logo--aristotle" style={{ '--logo': 'url(/photos/aristotle-wordmark.svg)' }} aria-hidden="true" />
                      </a>,{' '}
                      <Org logo="/photos/hamming-logo.png" href="https://hamming.ai/">Hamming</Org>.
                      Studying Systems Design Engineering at{' '}
                      <a href="https://uwaterloo.ca/systems-design-engineering/" target="_blank" rel="noopener noreferrer">University of Waterloo</a>.
                      Looking for part-time roles and Summer 2027 internships.
                    </Reveal>
                  </p>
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
