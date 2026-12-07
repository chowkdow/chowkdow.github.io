import { useEffect, useState } from 'react'
import HeroScene from '../components/HeroScene.jsx'
import { PROJECTS } from '../components/WorkGrid.jsx'
import './SplitPreview.css'

// A try-out of a different home page: the scene starts full screen, and
// the first SHRINK_SCROLL px of scrolling shrink it into the left half of
// the page, where it stays (fixed) for the rest of the page, while the work
// comes up in a list on the right. Hovering a project plays its video (or
// shows its image) in the scene's place; moving off brings the scene back.
// Day turns to night over the whole page's scrolling.

const SHRINK_SCROLL = 500

export default function SplitPreview() {
  const [shrink, setShrink] = useState(0)
  const [active, setActive] = useState(null)

  // scrolling shrinks the scene over to the left half (--shrink, which the
  // scene's clip-path already follows - see .hero-scene--tall)
  useEffect(() => {
    const root = document.documentElement.style
    const onScroll = () => {
      const s = Math.max(0, Math.min(1, window.scrollY / SHRINK_SCROLL))
      root.setProperty('--shrink', s.toFixed(4))
      setShrink(s)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      root.removeProperty('--shrink')
    }
  }, [])

  // a project only takes the stage once the scene's settled on the left
  const shown = shrink > 0.98 ? active : null

  return (
    <main className="split-pv">
      <div className={`split-pv__stage${shown !== null ? ' is-showing' : ''}`}>
        <HeroScene key="split" tall pageScroll scrollNight split />

        {/* each project's video or image, laid over the scene's card; the
            hovered one fades in */}
        <div className="split-pv__media" aria-hidden="true">
          {PROJECTS.map((p, i) => (
            <div key={i} className={`split-pv__slide${shown === i ? ' is-on' : ''}`}>
              {p.video ? (
                <video src={p.video} poster={p.poster} autoPlay muted loop playsInline />
              ) : p.image ? (
                <img src={p.image} alt="" />
              ) : (
                <span className="split-pv__placeholder">{p.title}</span>
              )}
            </div>
          ))}
        </div>

        <div className="hero-corner-name">
          <h1 className="hero-corner-name__title">Jennifer Yi</h1>
          <div className="hero-corner-name__more">
            <p className="hero-corner-name__sub">
              Designer &amp; builder!
              <span className="hero-corner-name__next">
                Currently a design technologist{' '}
                <a href="https://carta.com/" target="_blank" rel="noopener noreferrer">@<span>Carta</span></a>,
                studying Systems Design Engineering{' '}
                <a href="https://uwaterloo.ca/systems-design-engineering/" target="_blank" rel="noopener noreferrer">@<span>UWaterloo</span></a>.
              </span>
              <span className="hero-corner-name__next">Looking for part-time roles and Summer 2027 internships.</span>
            </p>
          </div>
        </div>
      </div>

      {/* the work, on the right */}
      <section className="split-pv__list" aria-label="Work" style={{ '--in': shrink }}>
        {PROJECTS.map((p, i) => (
          <article
            key={i}
            className={`split-pv__item${active === i ? ' is-active' : ''}`}
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive((a) => (a === i ? null : a))}
          >
            <span className="split-pv__num">{String(i + 1).padStart(2, '0')}</span>
            <div className="split-pv__text">
              <h3 className="split-pv__title">{p.title}</h3>
              {(p.meta || p.blurb) && <p className="split-pv__meta">{p.meta ?? p.blurb}</p>}
            </div>
          </article>
        ))}
      </section>
    </main>
  )
}
