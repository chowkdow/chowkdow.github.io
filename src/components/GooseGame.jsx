import { useEffect, useRef, useState } from 'react'
import DinoGame from './DinoGame.jsx'
import Mascot from './Mascot.jsx'
import { MASCOT_VARIANTS } from '../mascotVariants.js'
import { SWATCH, BLINK, ROOM } from '../characters.js'

// Goose Crossing, from the old home page: a character (green unless
// another's picked) dodging the geese on the way to class at Waterloo -
// playable right in its tile, at the tile's own size. autoStart and onBack
// go to the game (see DinoGame)
export default function GooseGame({ character = 'green', autoStart = false, onBack }) {
  const { name: _name, ...colors } = MASCOT_VARIANTS.find((v) => v.name === character)
  const boxRef = useRef(null)
  const [box, setBox] = useState(null)

  useEffect(() => {
    const el = boxRef.current
    const measure = () => {
      const { width, height } = el.getBoundingClientRect()
      setBox({ width: Math.round(width), height: Math.round(height) })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={boxRef} style={{ position: 'absolute', inset: 0 }}>
      {box && box.width > 0 && (
        <DinoGame
          key={`${box.width}x${box.height}`}
          width={box.width}
          height={box.height}
          color={SWATCH[character]}
          room={ROOM[character]}
          autoStart={autoStart}
          onBack={onBack}
          runner={
            <Mascot
              size={48}
              motionPaused
              bobDisabled
              blinkDelay={BLINK[character].delay}
              blinkDuration={BLINK[character].duration}
              {...colors}
            />
          }
        />
      )}
    </div>
  )
}
