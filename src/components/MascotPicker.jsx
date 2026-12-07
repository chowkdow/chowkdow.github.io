import { useEffect, useRef, useState } from 'react'
import Mascot from './Mascot.jsx'
import { PenTrinket, ArrowTrinket, NoteTrinket, TicketTrinket } from './MascotTrinkets.jsx'
import { MASCOT_VARIANTS } from '../mascotVariants.js'
import './MascotPicker.css'

// the coloured characters from the old home page, one at a time, each with
// its trinket (blue's pen, green's arrow, yellow's note, purple's ticket) -
// pick one with the swatches underneath, and the box's colour follows
const TRINKETS = { blue: PenTrinket, green: ArrowTrinket, yellow: NoteTrinket, purple: TicketTrinket }
const SWATCH = { blue: '#2f7ee0', green: '#379256', yellow: '#d9a824', purple: '#b74fd6' }
const BACKGROUND = { blue: '#e4f0ff', green: '#e7f5eb', yellow: '#fff4de', purple: '#f8e9fb' }
const BLINK = {
  blue: { delay: -0.4, duration: 3.6 },
  green: { delay: -2.7, duration: 4.1 },
  yellow: { delay: -1.3, duration: 3.3 },
  purple: { delay: -3.5, duration: 4.4 },
}

// it's laid out at the old hero's size (a 140px character) and scaled to
// fit the box
const STAGE = 360

export default function MascotPicker() {
  const boxRef = useRef(null)
  const [scale, setScale] = useState(1)
  const [name, setName] = useState('blue')
  const { name: _n, ...colors } = MASCOT_VARIANTS.find((v) => v.name === name)
  const Trinket = TRINKETS[name]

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

  return (
    <div className="mascot-picker" ref={boxRef} style={{ background: BACKGROUND[name] }}>
      <div className="mascot-picker__stage" style={{ transform: `scale(${scale})` }}>
        {/* keyed on the colour, so each new pick pops in */}
        <div key={name} className="mascot-picker__character">
          <div className="mascot-with-trinket">
            <Mascot
              size={140}
              motionPaused
              bobDisabled
              blinkDelay={BLINK[name].delay}
              blinkDuration={BLINK[name].duration}
              {...colors}
            />
            <Trinket className={`mascot-trinket mascot-trinket--${name}`} />
          </div>
        </div>
        <div className="mascot-picker__swatches" role="group" aria-label="Pick a character">
          {MASCOT_VARIANTS.map(({ name: n }) => (
            <button
              key={n}
              type="button"
              className="mascot-picker__swatch"
              style={{ background: SWATCH[n] }}
              onClick={() => setName(n)}
              aria-pressed={name === n}
              aria-label={`Show the ${n} character`}
            >
              {name === n && (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path d="M2.5 7.5L5.5 10.5L11.5 3.5" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
