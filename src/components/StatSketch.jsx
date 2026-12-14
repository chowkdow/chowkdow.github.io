import { useEffect, useRef } from 'react'
import './StatSketch.css'

// a small card for one of a case study's numbers: a solid colour with big
// soft shapes over it in lighter tints of that colour (no outlines -
// overlapping shapes just add up, a shade lighter each time). `kind` picks
// the shapes:
//   growth   - four hills stacked up, rising left to right
//   people   - twelve circles round a table
//   converge - wide bands from down the left that run together into one
const TINT = 'rgba(255, 255, 255, 0.08)' // one layer of lighter

const SHAPES = {
  // four hills, each climbing from the lower left to the upper right with a
  // gentle roll - the nearer ones a layer lighter, where they stack up
  growth(ctx, w, h) {
    for (let i = 0; i < 4; i++) {
      const start = 0.85 - i * 0.15
      ctx.beginPath()
      ctx.moveTo(0, h)
      for (let x = 0; x <= w; x += 6) {
        const u = x / w
        ctx.lineTo(x, h * (start - 0.36 * u - 0.04 * Math.sin(u * Math.PI * 2.2 + i * 1.7)))
      }
      ctx.lineTo(w, h)
      ctx.closePath()
      ctx.fillStyle = TINT
      ctx.fill()
    }
  },

  // twelve circles in a ring, like people round a table (the table a
  // fainter oval in the middle)
  people(ctx, w, h) {
    const cx = w * 0.5
    const cy = h * 0.5
    const rx = Math.min(w * 0.3, h * 0.42)
    const ry = Math.min(rx * 0.66, h * 0.3)
    const r = Math.min(w, h) * 0.085
    ctx.fillStyle = TINT
    ctx.beginPath()
    ctx.ellipse(cx, cy, rx * 0.6, ry * 0.52, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(255, 255, 255, 0.13)'
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      ctx.beginPath()
      ctx.arc(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, r, 0, Math.PI * 2)
      ctx.fill()
    }
  },

  // wide bands starting spread down the left that curve in and run
  // together - lighter and lighter where they overlap - then carry on as
  // one to the right edge
  converge(ctx, w, h) {
    const meet = [w * 0.62, h * 0.5]
    const n = 5
    ctx.lineCap = 'butt'
    ctx.lineWidth = h * 0.09
    ctx.strokeStyle = TINT
    for (let i = 0; i < n; i++) {
      const y0 = h * (0.08 + (i / (n - 1)) * 0.84)
      ctx.beginPath()
      ctx.moveTo(-10, y0)
      ctx.bezierCurveTo(meet[0] * 0.55, y0, meet[0] * 0.55, meet[1], meet[0], meet[1])
      ctx.lineTo(w + 10, meet[1])
      ctx.stroke()
    }
  },
}

export default function StatSketch({ kind, background }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const draw = () => {
      const dpr = window.devicePixelRatio || 1
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      if (!w || !h) return
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      SHAPES[kind]?.(ctx, w, h)
    }
    draw()
    const ro = new ResizeObserver(draw)
    ro.observe(canvas)
    return () => ro.disconnect()
  }, [kind])

  return (
    <div className="stat-sketch" style={{ background }}>
      <canvas ref={ref} className="stat-sketch__canvas" aria-hidden="true" />
    </div>
  )
}
