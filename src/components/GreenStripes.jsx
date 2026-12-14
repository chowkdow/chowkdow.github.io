import { useEffect, useRef } from 'react'

// a deep green backdrop cut into tall stripes, with a band of pale mint
// light falling through them on a slant - each stripe lit a little lower
// than the one before it, so the band steps down from left to right, like
// light through a slatted screen. For the GP box, behind its dashboard
const BASE = [58, 104, 80] // the deep green
const LIGHT = [214, 238, 218] // the pale mint at the band's brightest
const STRIPES = 8 // across the box
// where the band crosses each stripe, as a share of the box's height:
// the first stripe's, and how much lower each next one is
// (starting above the top, so the band's lit across the top of the box and
// down its left side, and reaches the bottom on the right - round the
// dashboard sitting in the middle)
const BAND_START = -0.12
const BAND_STEP = 0.12
const BAND_WIDTH = 0.7 // how tall the band is, as a share of the height

const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t))

export default function GreenStripes() {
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
      const sw = W / STRIPES

      for (let i = 0; i < STRIPES; i++) {
        // this stripe's band: lower down, and a touch dimmer, further right
        // - every other stripe dimmer again, so each stands out from the
        // next
        const mid = BAND_START + i * BAND_STEP
        const peak = 0.95 - (i % 2) * 0.22 - i * 0.03
        const g = ctx.createLinearGradient(0, 0, 0, H)
        for (let k = 0; k <= 20; k++) {
          const y = k / 20
          const d = Math.abs(y - mid) / (BAND_WIDTH / 2)
          // a soft bell, brightest at its middle
          const t = d >= 1 ? 0 : peak * Math.pow(Math.cos((d * Math.PI) / 2), 2)
          g.addColorStop(y, `rgb(${mix(BASE, LIGHT, t).join(',')})`)
        }
        ctx.fillStyle = g
        // (overlapping a hair, so no seam shows between stripes)
        ctx.fillRect(Math.floor(i * sw), 0, Math.ceil(sw) + 1, H)
      }
    }

    draw()
    // drawn again at the new size whenever its box changes
    const ro = new ResizeObserver(draw)
    ro.observe(canvas)
    return () => ro.disconnect()
  }, [])

  return <canvas ref={ref} aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
}
