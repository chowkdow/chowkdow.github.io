import { useState } from 'react'
import HeroClock from './HeroClock.jsx'
import HeroSceneOne from './HeroSceneOne.jsx'
import HeroClouds from './HeroClouds.jsx'
import HeroMascotSwitcher from './HeroMascotSwitcher.jsx'
import heroUwScene from '../hero-uw-scene.svg'
import './Hero.css'

const MASCOT_BG = {
  blue: '#E4F0FF',
  green: '#E7F5EB',
  yellow: '#FFF4DE',
  purple: '#F8E9FB',
}

// hero-grid columns/rows are independent track counts (the bottom row is
// shifted one column to the right, so the grid needs a 4th column track).
// Boxes are positioned absolutely so a box can span or shift across tracks
// with a smooth CSS transition, which plain flexbox can't do once a box
// needs to move into a track another box vacates.
const GRID_COLS = 4
const GRID_ROWS = 3

function trackStart(index, total) {
  const pct = (index / total) * 100
  const gapCoef = index / total
  return `calc(${pct.toFixed(4)}% + ${gapCoef.toFixed(4)} * var(--hero-gap))`
}

function trackSize(span, total) {
  if (span >= total) return '100%'
  const pct = (span / total) * 100
  const gapCoef = 1 - span / total
  return `calc(${pct.toFixed(4)}% - ${gapCoef.toFixed(4)} * var(--hero-gap))`
}

function cellStyle({ colStart, colSpan, rowStart, rowSpan }, extra) {
  return {
    left: trackStart(colStart, GRID_COLS),
    top: trackStart(rowStart, GRID_ROWS),
    width: trackSize(colSpan, GRID_COLS),
    height: trackSize(rowSpan, GRID_ROWS),
    ...extra,
  }
}

// Two boxes sharing a row (main-left / main-right columns). Clicking the
// left one grows it left by one column; clicking the right one grows it
// left by one column too, pushing the left box out further left.
// colOffset shifts the whole pair over (used to move the bottom row right).
function pairLayout(leftId, rightId, activeId, colOffset = 0) {
  let cols
  if (activeId === leftId) cols = { left: { colStart: 0, colSpan: 2 }, right: { colStart: 2, colSpan: 1 } }
  else if (activeId === rightId) cols = { left: { colStart: 0, colSpan: 1 }, right: { colStart: 1, colSpan: 2 } }
  else cols = { left: { colStart: 1, colSpan: 1 }, right: { colStart: 2, colSpan: 1 } }

  return {
    left: { colStart: cols.left.colStart + colOffset, colSpan: cols.left.colSpan },
    right: { colStart: cols.right.colStart + colOffset, colSpan: cols.right.colSpan },
  }
}

export default function Hero() {
  const [activeId, setActiveId] = useState(null)
  const [mascotVariant, setMascotVariant] = useState('blue')

  function handleHover(id) {
    setActiveId(id)
  }

  function handleLeave() {
    setActiveId(null)
  }

  const mascotActive = activeId === 'mascot'
  const favouritesActive = activeId === 'favourites'
  const calgary = pairLayout('calgary-sign', 'calgary-text', activeId)
  const waterloo = pairLayout('uw-scene', 'waterloo-text', activeId, 1)

  const cells = {
    mascot: { colStart: 0, colSpan: 1, rowStart: 0, rowSpan: mascotActive ? 2 : 1 },
    favourites: { colStart: 1, colSpan: favouritesActive ? 2 : 1, rowStart: 0, rowSpan: 1 },
    'calgary-sign': { ...calgary.left, rowStart: 1, rowSpan: 1 },
    'calgary-text': { ...calgary.right, rowStart: 1, rowSpan: 1 },
    'uw-scene': { ...waterloo.left, rowStart: 2, rowSpan: 1 },
    'waterloo-text': { ...waterloo.right, rowStart: 2, rowSpan: 1 },
  }

  return (
    <section className="hero">
      <div className="hero-title-row">
        <HeroClock className="hero-title-row__clock" />
        <h1 className="hero-title">Jennifer Yi</h1>
      </div>
      <div className="hero-grid">
        <div
          className={`hero-box${mascotActive ? ' hero-box--active' : ''}`}
          style={cellStyle(cells.mascot, { background: MASCOT_BG[mascotVariant] })}
          onMouseEnter={() => handleHover('mascot')}
          onMouseLeave={handleLeave}
        >
          <HeroMascotSwitcher isActive={mascotActive} onVariantChange={setMascotVariant} />
        </div>

        <div
          className={`hero-box hero-box--bordered${favouritesActive ? ' hero-box--active' : ''}`}
          style={cellStyle(cells.favourites)}
          onMouseEnter={() => handleHover('favourites')}
          onMouseLeave={handleLeave}
        >
          <div className="hero-box__label hero-box__label--favourites">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
            <span>Favourites</span>
            <span className="hero-box__sublabel">Design / Building / Dance / Comedy</span>
          </div>
        </div>

        <div
          className={`hero-box hero-box--has-content${activeId === 'calgary-sign' ? ' hero-box--active' : ''}`}
          style={cellStyle(cells['calgary-sign'])}
          onMouseEnter={() => handleHover('calgary-sign')}
          onMouseLeave={handleLeave}
        >
          <HeroSceneOne />
        </div>

        <div
          className={`hero-box hero-box--bordered${activeId === 'calgary-text' ? ' hero-box--active' : ''}`}
          style={cellStyle(cells['calgary-text'])}
          onMouseEnter={() => handleHover('calgary-text')}
          onMouseLeave={handleLeave}
        >
          <div className="hero-box__label">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
            </svg>
            <span>Calgary, AB</span>
          </div>
        </div>

        <div
          className={`hero-box hero-box--bordered${activeId === 'waterloo-text' ? ' hero-box--active' : ''}`}
          style={cellStyle(cells['waterloo-text'])}
          onMouseEnter={() => handleHover('waterloo-text')}
          onMouseLeave={handleLeave}
        >
          <div className="hero-box__label">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3L1 9l11 6 9-4.91V17h2V9L12 3z" />
            </svg>
            <span>Waterloo, ON</span>
            <span className="hero-box__sublabel">Systems Design Engineering '28</span>
          </div>
        </div>

        <div
          className={`hero-box hero-box--has-content${activeId === 'uw-scene' ? ' hero-box--active' : ''}`}
          style={cellStyle(cells['uw-scene'])}
          onMouseEnter={() => handleHover('uw-scene')}
          onMouseLeave={handleLeave}
        >
          <img className="hero-box__image" src={heroUwScene} alt="" />
          <HeroClouds fillOpacity={0.6} scale={0.75} />
        </div>
      </div>
    </section>
  )
}
