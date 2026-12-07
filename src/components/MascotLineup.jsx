import Mascot from './Mascot.jsx'
import { MASCOT_VARIANTS } from '../mascotVariants.js'
import './MascotLineup.css'

// the little coloured characters from the old home page (blue, green,
// yellow, purple), standing in a row and looking about - each blinking on
// its own clock so they don't all blink at once
const BLINKS = [
  { delay: -0.4, duration: 3.6 },
  { delay: -2.7, duration: 4.1 },
  { delay: -1.3, duration: 3.3 },
  { delay: -3.5, duration: 4.4 },
]

export default function MascotLineup() {
  return (
    <div className="mascot-lineup" aria-hidden="true">
      {MASCOT_VARIANTS.map(({ name, ...colors }, i) => (
        <div key={name} className="mascot-lineup__one" style={{ '--i': i }}>
          <Mascot
            size={100}
            bobDisabled
            blinkDelay={BLINKS[i].delay}
            blinkDuration={BLINKS[i].duration}
            {...colors}
          />
        </div>
      ))}
    </div>
  )
}
