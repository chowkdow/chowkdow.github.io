import { useEffect, useState } from 'react'
import './TileMosaic.css'

// one picture cut into a grid of tiles. Clicking a tile flips it over like a
// card to show its slice of the next image, so the picture turns into a
// patchwork of different images as you click around
const IMAGES = [
  '/photos/dance-1.jpg',
  '/photos/photo-3.png',
  '/photos/dance-2.jpg',
  '/photos/project-four-cover.png',
  '/photos/photo-1.png',
]
const COLS = 4
const ROWS = 3

const imageAt = (n) => IMAGES[((n % IMAGES.length) + IMAGES.length) % IMAGES.length]

export default function TileMosaic() {
  // how many times each tile has been flipped, which is also the number of
  // the image it's showing
  const [flips, setFlips] = useState(() => Array(COLS * ROWS).fill(0))

  // load every image up front, so a flip never reveals a blank tile
  useEffect(() => {
    for (const src of IMAGES) new Image().src = src
  }, [])

  function flip(i) {
    setFlips((all) => all.map((n, j) => (j === i ? n + 1 : n)))
  }

  return (
    <div className="mosaic" style={{ '--cols': COLS, '--rows': ROWS }}>
      {flips.map((n, i) => {
        // the face toward the viewer shows image n; the hidden one keeps the
        // previous image, so it only changes while it's turned away
        const faces = [0, 1].map((f) => (f === n % 2 ? n : n - 1))
        return (
          <button
            key={i}
            type="button"
            className="mosaic__tile"
            style={{ '--col': i % COLS, '--row': Math.floor(i / COLS) }}
            aria-label={`Tile ${i + 1}: show the next image`}
            onClick={() => flip(i)}
          >
            <span className="mosaic__card" style={{ transform: `rotateY(${n * 180}deg)` }}>
              {faces.map((img, f) => (
                <span key={f} className={`mosaic__face mosaic__face--${f}`}>
                  {img >= 0 && <span className="mosaic__slice" style={{ backgroundImage: `url(${imageAt(img)})` }} />}
                </span>
              ))}
            </span>
          </button>
        )
      })}
    </div>
  )
}
