import { useEffect, useRef, useState } from 'react'
import DinoGame from './DinoGame.jsx'
import Mascot from './Mascot.jsx'
import { MASCOT_VARIANTS } from '../mascotVariants.js'

const GREEN = MASCOT_VARIANTS.find((v) => v.name === 'green')
const { name: _name, ...greenColors } = GREEN

// Goose Crossing, from the old home page: the green character dodging the
// geese on the way to class at Waterloo - playable right in its tile, at
// the tile's own size
export default function GooseGame() {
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
          color="#379256"
          runner={<Mascot size={48} motionPaused bobDisabled blinkDelay={-2.7} blinkDuration={4.1} {...greenColors} />}
        />
      )}
    </div>
  )
}
