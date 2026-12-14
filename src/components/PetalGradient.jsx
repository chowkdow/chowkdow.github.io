import { useEffect, useRef } from 'react'

// a dreamy, out-of-focus close-up of a flower: big soft petals in butter
// yellow, cream and gold fanning out from a deep amber heart just off the
// top right corner, over a pale blue-grey - all blurred. For the BDC box,
// behind its dashboard
const BASE = '#cdd5d3' // the pale blue-grey between the petals
const HEART = { x: 0.92, y: 0.06 } // where the petals fan out from
// the petals, back to front: how far out from the heart (0..1.4 of the
// box's longer side), which way (radians, 0 = right, down is positive), how
// long and wide (of the longer side), and their colour at the tip and base
const PETALS = [
  { d: 0.55, a: 2.55, len: 0.75, w: 0.36, tip: '#f7e7b4', base: '#f1c454' },
  { d: 0.75, a: 2.05, len: 0.7, w: 0.34, tip: '#fbf1d6', base: '#f3cf6a' },
  { d: 0.45, a: 1.75, len: 0.62, w: 0.3, tip: '#f6dd94', base: '#eeb53c' },
  { d: 0.95, a: 2.85, len: 0.55, w: 0.3, tip: '#f9eccb', base: '#f2d277' },
  { d: 0.3, a: 2.25, len: 0.5, w: 0.24, tip: '#f4c75a', base: '#e7952a' },
  { d: 0.25, a: 1.25, len: 0.42, w: 0.2, tip: '#f2c04f', base: '#e2862a' },
  // (one wide, soft wash along the bottom)
  { d: 1.0, a: 1.75, len: 0.7, w: 0.6, tip: '#fbf2da', base: '#f5d77c' },
]
// how out of focus, as a share of the longer side - for a petal at the
// heart, and more the further out it reaches, so the far ones melt away
// rather than reading as round shapes
const BLUR = 0.03
const FAR_BLUR = 0.05

export default function PetalGradient() {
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
      const span = Math.max(W, H)

      ctx.filter = 'none'
      ctx.fillStyle = BASE
      ctx.fillRect(0, 0, W, H)
      // a warm glow round the heart, under the petals
      const hx = HEART.x * W
      const hy = HEART.y * H
      const glow = ctx.createRadialGradient(hx, hy, 0, hx, hy, span * 0.7)
      glow.addColorStop(0, 'rgba(232, 140, 40, 0.9)')
      glow.addColorStop(0.5, 'rgba(240, 190, 90, 0.35)')
      glow.addColorStop(1, 'rgba(240, 190, 90, 0)')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, W, H)

      for (const p of PETALS) {
        ctx.filter = `blur(${Math.round(span * (BLUR + FAR_BLUR * p.d))}px)`
        const cx = hx + Math.cos(p.a) * p.d * span
        const cy = hy + Math.sin(p.a) * p.d * span
        const len = p.len * span
        const pw = p.w * span
        ctx.save()
        ctx.translate(cx, cy)
        ctx.rotate(p.a)
        // its colour runs from deeper at the base (toward the heart) to
        // paler at the tip
        const grad = ctx.createLinearGradient(-len / 2, 0, len / 2, 0)
        grad.addColorStop(0, p.base)
        grad.addColorStop(1, p.tip)
        ctx.fillStyle = grad
        // a petal: narrow at the base, swelling, rounded at the tip
        ctx.beginPath()
        ctx.moveTo(-len / 2, 0)
        ctx.bezierCurveTo(-len * 0.2, -pw * 0.75, len * 0.45, -pw * 0.6, len / 2, 0)
        ctx.bezierCurveTo(len * 0.45, pw * 0.6, -len * 0.2, pw * 0.75, -len / 2, 0)
        ctx.fill()
        ctx.restore()
      }
      ctx.filter = 'none'

    }

    draw()
    // drawn again at the new size whenever its box changes
    const ro = new ResizeObserver(draw)
    ro.observe(canvas)
    return () => ro.disconnect()
  }, [])

  return <canvas ref={ref} aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
}
