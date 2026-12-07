import { Routes, Route } from 'react-router-dom'
import Header from './components/Header.jsx'
import BlueCursor from './components/BlueCursor.jsx'
import HeroScene from './components/HeroScene.jsx'
import WorkGrid, { PLAYGROUND } from './components/WorkGrid.jsx'
import AboutSection from './components/AboutSection.jsx'

const NAME = 'Jennifer Yi'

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
  return (
    <div>
      {/* the mouse: a blue dot (BlueCursor.jsx) */}
      <BlueCursor />
      <Header />
      <Routes>
        {/* home: my name and a line about me, with the scene filling the
            rest of the first screen under them, then the grid of work */}
        <Route
          path="/"
          element={
            <main>
              <div className="home-first">
                {/* the name on the left, the line about me on the right */}
                <section className="home-intro">
                  {/* the name with a full stop, drawn the same size as
                      the i's dot (read out as the plain name) */}
                  <h1 className="home-intro__name" aria-label={NAME}>
                    <span aria-hidden="true">
                      Jennifer Yi<span className="home-intro__dot" />
                    </span>
                  </h1>
                  <p className="home-intro__about">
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
                  </p>
                </section>
                <section className="home-hero">
                  <div className="home-hero__stage">
                    <HeroScene key="home" tall pageScroll toggle />
                  </div>
                </section>
              </div>
              <WorkGrid />
              {/* the playground: smaller things, side by side */}
              <WorkGrid projects={PLAYGROUND} label="Playground" variant="playground" />
              {/* and about me, under it all */}
              <AboutSection />
            </main>
          }
        />
      </Routes>
    </div>
  )
}

export default App
