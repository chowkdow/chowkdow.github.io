import { useEffect, useRef } from 'react'

// a soft, out-of-focus room of light: boxy blocks of mauve and slate violet
// standing on a pale floor, a bright glow between them. The darker blocks
// melt into a haze; the lighter ones, a see-through pane, a beam of light
// and the floor's sloping front edge stay crisp, so they overlap in lines. For the Presto box, behind
// its phones
const SKY = ['#ece7f3', '#ddd3ec'] // the back wall: top, then down at the floor
const FLOOR = ['#ece4f4', '#c9b6e4'] // the floor: just below the horizon, then at the front
const HORIZON = 0.6 // where the floor meets the wall, as a share of the height
// each block: its box (left, top, right, bottom, as shares of the box),
// its colour at the top and bottom, how solid, and (for the darker ones,
// so they melt into a haze, not read as flat blocks) how blurred
const BLOCKS = [
  // the tall block, top right: a deep slate blue turning plum lower down
  { box: [0.62, -0.05, 1.05, 0.6], c: ['#6c76b4', '#5f4a7e'], a: 0.9, blur: 0.08 },
  // a muted dusky purple just in front of it, lower down
  { box: [0.5, 0.3, 0.72, 0.6], c: ['#9a86b4', '#8a6c98'], a: 0.6, blur: 0.08 },
  // the low mauve-pink block, left
  { box: [0.16, 0.46, 0.45, 0.6], c: ['#c9a2c6', '#b58db7'], a: 0.85, blur: 0.003 },
  // a see-through lilac pane standing in front of it, overlapping, its
  // edges crisp
  { box: [0.06, 0.3, 0.3, 0.62], c: ['#e4d6f0', '#d6c4ea'], a: 0.45, blur: 0.002 },
  // a pale cyan-cream bar, right
  { box: [0.55, 0.45, 0.97, 0.58], c: ['#d8ecf2', '#f4efd6'], a: 0.75, blur: 0.004 },
  // a warm peach-pink glow, far left (taller than the blocks beside it,
  // so their tops don't line up across the box)
  { box: [-0.05, 0.27, 0.2, 0.6], c: ['#f6cfc8', '#f1b9b3'], a: 0.75 },
  // the bright glow between them
  { box: [0.44, 0.34, 0.5, 0.6], c: ['#ffffff', '#fffaf2'], a: 0.95, blur: 0.004 },
]
// the front edge of the floor, as a share of the height at the left and
// right - sloping gently down to the right, like the floor's seen at an angle
const FLOOR_EDGE = [0.63, 0.69]
const BLUR = 0.018 // how soft the edges are (unless set), as a share of the box's side

export default function SoftBlocks() {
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
      const hy = HORIZON * H

      ctx.filter = 'none'
      // the wall running down into the floor: the floor lighter just where
      // they meet, but blended over a short stretch so there's no line
      let g = ctx.createLinearGradient(0, 0, 0, H)
      g.addColorStop(0, SKY[0])
      g.addColorStop(HORIZON - 0.05, SKY[1])
      g.addColorStop(HORIZON + 0.05, FLOOR[0])
      g.addColorStop(1, FLOOR[1])
      ctx.fillStyle = g
      ctx.fillRect(0, 0, W, H)

      // the blocks, soft-edged
      for (const b of BLOCKS) {
        ctx.filter = `blur(${Math.round(Math.max(W, H) * (b.blur ?? BLUR))}px)`
        const [l, t, r, btm] = b.box
        const y0 = t * H
        const y1 = btm * H
        g = ctx.createLinearGradient(0, y0, 0, y1)
        g.addColorStop(0, b.c[0])
        g.addColorStop(1, b.c[1])
        ctx.globalAlpha = b.a
        ctx.fillStyle = g
        ctx.fillRect(l * W, y0, (r - l) * W, y1 - y0)
      }
      // their soft reflections on the floor, faint and fading down
      ctx.filter = `blur(${Math.round(Math.max(W, H) * BLUR)}px)`
      ctx.globalAlpha = 0.25
      for (const b of BLOCKS) {
        const [l, , r] = b.box
        // (fading in as well as out, so they don't start on a hard line)
        g = ctx.createLinearGradient(0, hy - 0.04 * H, 0, hy + 0.18 * H)
        g.addColorStop(0, 'rgba(255,255,255,0)')
        g.addColorStop(0.25, b.c[1])
        g.addColorStop(1, 'rgba(255,255,255,0)')
        ctx.fillStyle = g
        ctx.fillRect(l * W, hy - 0.04 * H, (r - l) * W, 0.22 * H)
      }

      // a soft beam of light slanting down across the wall, white turning
      // pale cyan and pink at its edges
      ctx.filter = `blur(${Math.round(Math.max(W, H) * 0.03)}px)`
      ctx.globalAlpha = 0.5
      g = ctx.createLinearGradient(0.28 * W, 0, 0.62 * W, 0)
      g.addColorStop(0, 'rgba(214,238,244,0)')
      g.addColorStop(0.3, 'rgba(214,238,244,1)')
      g.addColorStop(0.55, 'rgba(255,255,255,1)')
      g.addColorStop(0.8, 'rgba(246,214,226,1)')
      g.addColorStop(1, 'rgba(246,214,226,0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.moveTo(0.22 * W, -0.05 * H)
      ctx.lineTo(0.46 * W, -0.05 * H)
      ctx.lineTo(0.62 * W, hy)
      ctx.lineTo(0.38 * W, hy)
      ctx.closePath()
      ctx.fill()

      // the front of the floor: a pale sheet with a crisp edge, sloping
      // gently down to the right across the bottom of the blocks
      ctx.filter = `blur(${Math.max(1, Math.round(Math.max(W, H) * 0.002))}px)`
      const fl = (FLOOR_EDGE[0]) * H
      const fr = (FLOOR_EDGE[1]) * H
      g = ctx.createLinearGradient(0, fl, 0, H)
      g.addColorStop(0, 'rgba(248,245,252,0.7)')
      g.addColorStop(0.5, 'rgba(236,228,246,0.25)')
      g.addColorStop(1, 'rgba(236,228,246,0)')
      ctx.globalAlpha = 1
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.moveTo(-1, fl)
      ctx.lineTo(W + 1, fr)
      ctx.lineTo(W + 1, H + 1)
      ctx.lineTo(-1, H + 1)
      ctx.closePath()
      ctx.fill()
      // and a thin bright line along that edge
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'
      ctx.lineWidth = Math.max(1, Math.round(H * 0.003))
      ctx.beginPath()
      ctx.moveTo(-1, fl)
      ctx.lineTo(W + 1, fr)
      ctx.stroke()

      ctx.globalAlpha = 1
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
