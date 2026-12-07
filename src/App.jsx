import { Routes, Route } from 'react-router-dom'
import Header from './components/Header.jsx'
import BlueCursor from './components/BlueCursor.jsx'
import HeroScene from './components/HeroScene.jsx'
import WorkGrid, { PLAYGROUND } from './components/WorkGrid.jsx'
import NameToLogo from './components/NameToLogo.jsx'
import AboutSection from './components/AboutSection.jsx'
import CloudPreview from './pages/CloudPreview.jsx'
import LogoPreview from './pages/LogoPreview.jsx'
import WorksPreview from './pages/WorksPreview.jsx'
import MascotPlayground from './pages/MascotPlayground.jsx'
import SessionPreview from './pages/SessionPreview.jsx'
import SessionPreview2 from './pages/SessionPreview2.jsx'
import SplitPreview from './pages/SplitPreview.jsx'

// the words about me that come in on the right of the hero as you scroll:
// my name, then any lines under it (none for now). Some to bring back:
//   "I'm a designer and builder, taking ideas from early exploration all the way to production, across visuals, product, and systems."
//   'Currently a design technologist at Carta, previously at Aristotle and Hamming AI.'
const HERO_PANEL = {
  title: 'Jennifer Yi',
  lines: [
    'design engineer who loves building end-to-end, from the first messy idea all the way to the shipped thing.',
    'currently design technologist @ carta & product designer @ uw blueprint, studying systems design engineering @ waterloo.',
    'open to summer 2027 internships & part-time roles anytime :)',
  ],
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
                  <h1 className="home-intro__name" aria-label={HERO_PANEL.title}>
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
        {/* About: blank for now, just the name, which plays out into
            the candy logo. The old version, to bring back:
              <HeroScene key="about" tall play panel={HERO_PANEL} /> */}
        <Route
          path="/about"
          element={
            <main>
              {/* the name playing out into the logo (over and over, in
                  a grey canvas), with the same progression laid out as
                  stills beside it */}
              <section className="home-intro about-intro">
                <div className="about-intro__stage">
                  <NameToLogo label={HERO_PANEL.title} loop={2000} />
                </div>
                <img
                  className="about-intro__progression"
                  src="/brand/brand-progression.png"
                  alt="The logo's progression: Jennifer Yi., then just its three dots, the dots in a diagonal line, the dots fused, and the candy logo"
                />
              </section>
            </main>
          }
        />
        {/* Playground: empty for now, for experiments and small things */}
        <Route path="/playground" element={<main className="playground" />} />
        <Route path="/preview/clouds" element={<CloudPreview />} />
        <Route path="/preview/logo" element={<LogoPreview />} />
        <Route path="/preview/works" element={<WorksPreview />} />
        <Route path="/preview/mascot" element={<MascotPlayground />} />
        <Route path="/preview/session" element={<SessionPreview />} />
        <Route path="/preview/session-2" element={<SessionPreview2 />} />
        <Route path="/preview/split" element={<SplitPreview />} />
      </Routes>
    </div>
  )
}

export default App
