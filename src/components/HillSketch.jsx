import { useEffect, useRef } from 'react'

// (now drawn still: see `still` below)
// rolling hill lines drawn as if in pencil - each ridge gone over a few
// times with a slightly shaky hand, "boiling" a few times a second like
// hand-drawn animation - each hill filled in its own slightly different
// green, far to near. For the BDC tile, behind the
// laptop, on its forest green
const RIDGES = [
  // y: height across the box (0 top, 1 bottom), amp: how hilly, freq: how
  // many hills across, alpha: how strong (speed: no longer used - the
  // ridges used to drift sideways at that many px a second)
  { y: 0.3, amp: 0.05, freq: 1.3, speed: 2.5, alpha: 0.22 },
  { y: 0.45, amp: 0.07, freq: 1.0, speed: 4.5, alpha: 0.3 },
  { y: 0.62, amp: 0.08, freq: 0.8, speed: 7, alpha: 0.38 },
  { y: 0.8, amp: 0.09, freq: 0.65, speed: 10, alpha: 0.46 },
]
const LINE = [196, 228, 190] // a pale leaf green, like the hero's far grass
// each hill's fill, far to near, on the tile's forest green (#2f5a45): the
// far hills a touch lighter (hazier), the near ones a touch deeper
const FILLS = ['#4a7d62', '#3d6e55', '#2a5240', '#1f4232']
const PASSES = 3 // times each ridge is gone over
const BOIL_MS = 200 // how often the pencil wobble redraws
const STEP = 10 // px between the points along a ridge

// a little seeded random, so each boil frame's wobble stays put until the next
function rng(seed) {
  let s = seed >>> 0 || 1
  return () => {
    s ^= s << 13
    s ^= s >>> 17
    s ^= s << 5
    return ((s >>> 0) % 10000) / 10000
  }
}

export default function HillSketch() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    // drawn once and left still (no wobble, no wind) - set to the
    // reduced-motion check instead to bring the motion back:
    // window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const still = true
    let w = 0
    let h = 0
    let raf = 0
    let shown = true
    let lastBoil = -Infinity
    let boil = 1

    const size = () => {
      const dpr = window.devicePixelRatio || 1
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      lastBoil = -Infinity
      // still: draw it again at the new size
      if (still) {
        cancelAnimationFrame(raf)
        raf = requestAnimationFrame(draw)
      }
    }

    // the ridge's height at x, scrolled along by `shift`
    const ridgeY = (r, x, shift) => {
      const u = (x + shift) / w
      return (
        h * r.y -
        h * r.amp * (Math.sin(u * Math.PI * 2 * r.freq + r.y * 9) * 0.7 + Math.sin(u * Math.PI * 2 * r.freq * 2.3 + r.y * 4) * 0.3)
      )
    }

    const draw = (now) => {
      raf = requestAnimationFrame(draw)
      if (!shown || !w) return
      // the pencil wobble only changes on each boil tick
      if (now - lastBoil >= BOIL_MS) {
        lastBoil = now
        boil++
      }

      ctx.clearRect(0, 0, w, h)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      RIDGES.forEach((r, ri) => {
        const rand = rng(boil * 97 + ri * 13)
        const shift = 0
        // the hill itself: everything under the ridge, in its own green -
        // each nearer hill a shade apart from the one behind it
        ctx.fillStyle = FILLS[ri]
        ctx.beginPath()
        ctx.moveTo(-STEP, h + 2)
        for (let x = -STEP; x <= w + STEP; x += STEP) ctx.lineTo(x, ridgeY(r, x, shift))
        ctx.lineTo(w + STEP, h + 2)
        ctx.closePath()
        ctx.fill()
        // the line, gone over a few times, each a touch off the last
        for (let p = 0; p < PASSES; p++) {
          ctx.strokeStyle = `rgba(${LINE}, ${r.alpha * (p === 0 ? 1 : 0.55)})`
          ctx.lineWidth = p === 0 ? 1.4 : 0.9
          ctx.beginPath()
          const off = (rand() - 0.5) * 2.4
          for (let x = -STEP; x <= w + STEP; x += STEP) {
            const y = ridgeY(r, x, shift) + off + (rand() - 0.5) * 1.6
            if (x === -STEP) ctx.moveTo(x, y)
            else ctx.lineTo(x + (rand() - 0.5) * 2, y)
          }
          ctx.stroke()
        }
      })
      if (still) cancelAnimationFrame(raf)
    }

    size()
    const ro = new ResizeObserver(size)
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => {
      shown = e.isIntersecting
    })
    io.observe(canvas)
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
}
