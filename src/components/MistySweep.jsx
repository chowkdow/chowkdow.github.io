import { useEffect, useRef } from 'react'

// a misty sweep: pale green at the top, a wash of white through the
// middle and fresh green across the bottom, with a fine grain over it all.
// For the Mimo Pets box
const TOP = '#cfe8a6' // a soft green
const WHITE = '#bfe08a' // (a lighter green through the middle)
const GREEN = '#7fbf3a'
const ANGLE = -0.26 // the green's slant, rising to the right (radians)
const GRAIN = 22 // how strong the grain is (0 for none)
const SEED = 7

// a tiny seeded random, so the grain falls the same way every time
function seeded(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// panel: a white square in the middle, this share of the box's side, crisp
// on top of it all (for something to sit on)
export default function MistySweep({ panel = 0 }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')

    const draw = () => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      if (!w || !h) return
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      const W = canvas.width
      const H = canvas.height
      const S = Math.max(W, H)
      const rand = seeded(SEED)

      // pale green at the top, through white, to green across the bottom
      ctx.filter = 'none'
      ctx.globalAlpha = 1
      const g = ctx.createLinearGradient(W * 0.15, 0, W * 0.45, H)
      g.addColorStop(0, TOP)
      g.addColorStop(0.45, WHITE)
      g.addColorStop(0.72, '#a3d55a')
      g.addColorStop(1, GREEN)
      ctx.fillStyle = g
      ctx.fillRect(0, 0, W, H)

      // a soft swell of deeper green low on the left, rising to the right
      ctx.filter = `blur(${Math.round(S * 0.08)}px)`
      ctx.fillStyle = 'rgba(120, 190, 60, 0.55)'
      ctx.beginPath()
      ctx.ellipse(W * 0.35, H * 1.0, S * 0.6, S * 0.22, ANGLE, 0, Math.PI * 2)
      ctx.fill()
      ctx.filter = 'none'

      // a white mist through the middle, softening it all
      ctx.filter = `blur(${Math.round(S * 0.06)}px)`
      ctx.fillStyle = 'rgba(214, 236, 176, 0.4)'
      ctx.beginPath()
      ctx.ellipse(W * 0.6, H * 0.42, S * 0.42, S * 0.12, ANGLE, 0, Math.PI * 2)
      ctx.fill()
      ctx.filter = 'none'

      // a fine grain over it all: each pixel nudged lighter or darker at random
      const img = ctx.getImageData(0, 0, W, H)
      const d = img.data
      for (let k = 0; k < d.length; k += 4) {
        const n = (rand() - 0.5) * GRAIN
        d[k] += n
        d[k + 1] += n
        d[k + 2] += n
      }
      ctx.putImageData(img, 0, 0)

      if (panel) {
        ctx.fillStyle = '#fff'
        ctx.fillRect(((1 - panel) / 2) * W, ((1 - panel) / 2) * H, panel * W, panel * H)
      }
    }

    draw()
    // drawn again at the new size whenever its box changes
    const ro = new ResizeObserver(draw)
    ro.observe(canvas)
    return () => ro.disconnect()
  }, [panel])

  return <canvas ref={ref} aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
}
