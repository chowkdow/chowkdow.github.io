import { Fragment, useEffect, useRef, useState } from 'react'
import Mascot from './Mascot.jsx'
import { PenTrinket, ArrowTrinket, NoteTrinket, TicketTrinket } from './MascotTrinkets.jsx'
import { MASCOT_VARIANTS } from '../mascotVariants.js'
import { NAME, SWATCH, BLINK, ROOM, STUDIO, WORD, SHADOW, studio } from '../characters.js'
import './MascotPicker.css'

// the coloured characters from the old home page, one at a time, each with
// its trinket (blue's pen, green's arrow, yellow's note, purple's ticket) -
// pick one with the swatches underneath, and the box's colour follows
const TRINKETS = { blue: PenTrinket, green: ArrowTrinket, yellow: NoteTrinket, purple: TicketTrinket }
// behind each one, a soft glow in its own colours: pale light behind the
// character, its deep shade pooling in from the bottom corner and a
// neighbouring hue in the top corner - with grain over it all (see the css)
const glow = ({ base, light, deep, accent }) =>
  [
    `radial-gradient(42% 42% at 50% 44%, ${light}, transparent 100%)`,
    `radial-gradient(75% 65% at 8% 100%, ${deep}, transparent 100%)`,
    `radial-gradient(60% 55% at 100% 0%, ${accent}, transparent 100%)`,
    base,
  ].join(', ')
const GRAIN = {
  blue: glow({ base: '#d9e6ff', light: '#f8fbff', deep: '#5f8ff0', accent: '#b9ecff' }),
  green: glow({ base: '#dcebcf', light: '#f6fbef', deep: '#5fa37b', accent: '#eef5b0' }),
  yellow: glow({ base: '#ffeec7', light: '#fffaf0', deep: '#ffad3d', accent: '#ffe39a' }),
  purple: glow({ base: '#f1def9', light: '#fdf7ff', deep: '#bf5fe0', accent: '#ffcde8' }),
}

// (in the side layout the character stands left of the middle)
const SIDE_X = '28%'
const STUDIO_SIDE = Object.fromEntries(Object.entries(ROOM).map(([n, room]) => [n, studio(room, SIDE_X)]))
const LOOKS = { grain: GRAIN, studio: STUDIO }

// it's laid out at the old hero's size (a 140px character) and scaled to
// fit the box: the character in the very middle, the swatches near the
// bottom
const STAGE = 360

// look: 'grain' (the grainy glow) or 'studio' (the room). showName: in
// the studio, its name - 'wall' (big and frosted behind it), 'blur'
// (bigger still and well out of focus) or 'corner' (small, in the top left)
// onPlay: when given, a Play button beside the swatches, called with the
// picked character's colour (initial: which one's picked to begin with)
// layout: 'stack' (the character in the middle, the swatches in a row
// under it), 'arrows' (the character between two arrows that step through
// them, Start game under it) or 'side' (the character on the left, the swatches in a 2 by 2
// grid on the right with the Play button under them)
// pop: a new pick pops in with a bounce; false just changes the colour
// in place. nameMotion: true, its name's letters lift into place; false,
// it just changes
export default function MascotPicker({
  look = 'grain',
  showName = false,
  onPlay,
  initial = 'blue',
  layout = 'stack',
  pop = true,
  nameMotion = true,
}) {
  const side = layout === 'side'
  const arrows = layout === 'arrows'
  const boxRef = useRef(null)
  const [scale, setScale] = useState(1)
  // the picked one, and the one before it (fading out as the new one
  // comes in, so every change is a smooth handover)
  const [pick, setPick] = useState({ name: initial, prev: null })
  const { name, prev } = pick
  const setName = (n) => setPick((p) => (p.name === n ? p : { name: n, prev: p.name }))
  // (arrows) the one before or after, going round
  const step = (by) => {
    const i = MASCOT_VARIANTS.findIndex((v) => v.name === name)
    setName(MASCOT_VARIANTS[(i + by + MASCOT_VARIANTS.length) % MASCOT_VARIANTS.length].name)
  }

  useEffect(() => {
    const box = boxRef.current
    const measure = () => {
      const { width, height } = box.getBoundingClientRect()
      setScale(Math.min(width, height) / STAGE)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    return () => observer.disconnect()
  }, [])

  const wordClass = `mascot-picker__word${showName === 'wall' || showName === true ? '' : ` mascot-picker__word--${showName}`}`

  // the character in a colour, holding its trinket
  const figure = (n, className) => {
    const { name: _n, ...colors } = MASCOT_VARIANTS.find((v) => v.name === n)
    const Trinket = TRINKETS[n]
    return (
      <div className={className}>
        <Mascot
          size={140}
          motionPaused
          bobDisabled
          blinkDelay={BLINK[n].delay}
          blinkDuration={BLINK[n].duration}
          {...colors}
        />
        <Trinket className={`mascot-trinket mascot-trinket--${n}`} />
      </div>
    )
  }

  return (
    <div className={`mascot-picker mascot-picker--${look} mascot-picker--${layout}`} ref={boxRef}>
      {/* every character's glow, stacked: the picked one fading in on top,
          over the last one, which stays fully there underneath until it's
          covered (so nothing shows through halfway) */}
      <div className="mascot-picker__rooms" aria-hidden="true">
      {MASCOT_VARIANTS.map(({ name: n }) => (
        <div
          key={n}
          className="mascot-picker__glow"
          style={{
            background: (side && look === 'studio' ? STUDIO_SIDE : LOOKS[look])[n],
            opacity: n === name || n === prev ? 1 : 0,
            zIndex: n === name ? 1 : 0,
          }}
        />
      ))}
      </div>
      {/* in the studio, its name in big frosted letters on the wall
          (keyed on the colour, so a new pick's word fades in) */}
      {/* (the last name fading out under it) */}
      {look === 'studio' && showName && prev && (
        <div key={`out-${prev}`} className={`${wordClass} mascot-picker__word--out`} style={{ color: WORD[prev] }} aria-hidden="true">
          {NAME[prev]}
        </div>
      )}
      {look === 'studio' && showName && (
        <div
          key={name}
          className={`${wordClass}${nameMotion ? '' : ' mascot-picker__word--still'}`}
          style={{ color: WORD[name] }}
          aria-hidden="true"
        >
          {/* the letters all flying up into place together (or, without
              nameMotion, the name just changing) */}
          {nameMotion
            ? [...NAME[name]].map((letter, i) => (
                <span key={i} className="mascot-picker__letter">
                  {letter}
                </span>
              ))
            : NAME[name]}
        </div>
      )}
      <div className="mascot-picker__grain grain" aria-hidden="true" />
      <div
        className="mascot-picker__stage"
        style={{ transform: side ? `translate(-50%, -50%) scale(${scale})` : `scale(${scale})` }}
      >
        {/* keyed on the colour, so each new pick pops in (with pop) */}
        <div key={pop ? name : 'character'} className="mascot-picker__character">
          {look === 'studio' && (
            <div className="mascot-picker__shadow" style={{ background: SHADOW[name] }} aria-hidden="true" />
          )}
          {/* bobbing as one, so a colour change doesn't restart it: with
              pop, the new one alone; without, the new one fading in over
              the last as it fades out */}
          <div className="mascot-picker__bob">
            {!pop && prev && (
              <Fragment key={`out-${prev}`}>{figure(prev, 'mascot-with-trinket mascot-picker__out')}</Fragment>
            )}
            <Fragment key={pop ? 'in' : `in-${name}`}>
              {figure(name, `mascot-with-trinket${!pop && prev ? ' mascot-picker__in' : ''}`)}
            </Fragment>
          </div>
        </div>
        {/* (arrows) step to the one before or after */}
        {arrows && (
          <>
            <button
              type="button"
              className="mascot-picker__arrow mascot-picker__arrow--prev"
              onClick={() => step(-1)}
              aria-label="Previous character"
            >
              <svg width="30" height="52" viewBox="0 0 30 52" fill="none" aria-hidden="true">
                <path d="M24 4L6 26L24 48" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              className="mascot-picker__arrow mascot-picker__arrow--next"
              onClick={() => step(1)}
              aria-label="Next character"
            >
              <svg width="30" height="52" viewBox="0 0 30 52" fill="none" aria-hidden="true">
                <path d="M6 4L24 26L6 48" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </>
        )}
      </div>
      {/* the swatches, on their own near the bottom of the box (so the
          character alone sits in the middle), scaled the same way */}
      <div
        className="mascot-picker__dock"
        style={{ transform: side ? `translate(-50%, -50%) scale(${scale})` : `translateX(-50%) scale(${scale})` }}
      >
        {!arrows && (
        <div className="mascot-picker__swatches" role="group" aria-label="Pick a character">
          {MASCOT_VARIANTS.map(({ name: n }) => (
            <button
              key={n}
              type="button"
              className="mascot-picker__swatch"
              style={{ background: SWATCH[n] }}
              onClick={() => setName(n)}
              aria-pressed={name === n}
              aria-label={`Show ${NAME[n]}, the ${n} character`}
            >
              {name === n && (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path d="M2.5 7.5L5.5 10.5L11.5 3.5" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
          ))}
          {/* (for the game) play as the picked character */}
          {onPlay && !side && !arrows && (
            <button
              type="button"
              className="mascot-picker__play"
              style={{ background: SWATCH[name] }}
              onClick={() => onPlay(name)}
            >
              Play as {NAME[name]}
            </button>
          )}
        </div>
        )}
        {/* (side, arrows) the game's start, its own button under the
            grid or the character */}
        {onPlay && (side || arrows) && (
          <button
            type="button"
            className="mascot-picker__play mascot-picker__play--start"
            // (black in the arrows layout, set in the css)
            style={arrows ? undefined : { background: SWATCH[name] }}
            onClick={() => onPlay(name)}
          >
            Start game
          </button>
        )}
      </div>
    </div>
  )
}
