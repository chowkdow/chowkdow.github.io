import { useEffect, useRef, useState } from 'react'
import DinoGame from './DinoGame.jsx'

// Goose Crossing with a small black square running instead of a
// character, dodging the geese on the way to class. It opens on the game's own Start screen and
// fits itself to its box
// (small, so the jump looks high: it rises about ten times its own
// height, about 135px)
const RUNNER_SIZE = 14
// a quick pop up and a quick drop back to the grass, still about 135px
// high (about 0.3s up, 0.3s down)
const GRAVITY = 0.0026
const FALL_GRAVITY = 0.0028
const JUMP = -0.84
// (a plain black square, the logo taken off it)
const RUNNER = <div style={{ width: '100%', height: '100%', background: '#000000' }} />

export default function CandyGame() {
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
        // (the buttons black, to go with the square)
        <DinoGame
          key={`${box.width}x${box.height}`}
          width={box.width}
          height={box.height}
          color="#111111"
          runner={RUNNER}
          runnerSize={RUNNER_SIZE}
          runnerInset={0.08}
          gravity={GRAVITY}
          jump={JUMP}
          fallGravity={FALL_GRAVITY}
          spin={2}
        />
      )}
    </div>
  )
}
