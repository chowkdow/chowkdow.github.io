import { useEffect, useRef } from 'react'
import { CLOUD_DEFS, CLOUD_REF_H, buildCloudShape, cloudSize, fillCloudShape } from '../cloudShape.js'

// the footer's sky: the hero's blue (HeroScene.jsx), deeper overhead and
// paler down at the grass, with a few of its cumulus clouds (cloudShape.js)
// sitting low on the hill, their edges sprayed grainy like the hero's. They
// drift slowly to the right. In the dark theme it takes the hero's night
// navy and dim clouds. The grass is drawn over its bottom
const SKY_HEX = ['#2460b7', '#4393da'] // top, then down at the grass
const SKY_NIGHT_HEX = ['#16214a', '#16214a']
const CLOUD_HEX = '#fbf8f0'
const CLOUD_NIGHT_HEX = '#4b5679'
// the clouds are The Hill's own (CLOUD_DEFS, the same seeds' shapes and
// proportions, worked out at its height), sitting the same way: their
// bases sunk a little below the grass's top edge, so they rise from behind
// the hill. A touch smaller than The Hill's, so they stay under the words
const CLOUD_SIZE = 1.1 // (The Hill's is 1.8)
const CLOUD_GAP = 16 // how far below the words the clouds' tops stay, px
const SEEDS = [4271, 8812, 1937, 5523, 3109, 7741] // fixed silhouettes
// more of them than The Hill has: its three sizes taken in turn, spaced
// evenly round the loop
const COUNT = 5
// each scaled by its own amount, so some are big and some small
const SCALES = [1, 0.5, 0.82, 0.4, 0.66]
const FOOTER_CLOUDS = Array.from({ length: COUNT }, (_, i) => ({
  ...CLOUD_DEFS[i % CLOUD_DEFS.length],
  xFrac: i / COUNT,
  scale: SCALES[i % SCALES.length],
}))
// where the grass's top edge is, down its strip (GrassFooter.jsx's GROUND_TOP)
const GROUND_TOP = 0.62
const SPRAY = 9 // how wide the clouds' speckled edges are, px
const DRIFT = 0.000006 // how fast they drift, in sky-widths per ms

const smooth = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export default function FooterSky() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0
    let h = 0
    let dpr = 1
    let sprites = []
    let night = false
    let hill = 0
    let ceiling = 0
    let raf = 0
    let visible = true

    // a cloud baked once into a white sprite, its edge dissolved into
    // speckles: drawn small and scaled up (softening the edge into a
    // gradient), then each pixel along that gradient kept or dropped at
    // random, more likely dropped the fainter it was
    function sprite(def, i) {
      const [bw, bh] = cloudSize(def, w, CLOUD_REF_H)
      let cw = bw * CLOUD_SIZE * def.scale
      let ch = bh * CLOUD_SIZE * def.scale
      let shape = buildCloudShape(cw, ch, SEEDS[i])
      // capped so its top stays below the words: if it would reach past
      // `ceiling`, it's shrunk (keeping its shape) until it doesn't
      const base = hill + def.sink * CLOUD_REF_H * CLOUD_SIZE * 0.5
      const rise = -Math.min(shape.bodyCy - shape.bodyRy, ...shape.lobes.map((lb) => lb.ly - lb.lr))
      const room = base - ceiling
      if (rise > room) {
        const k = Math.max(0.2, room / rise)
        cw *= k
        ch *= k
        shape = buildCloudShape(cw, ch, SEEDS[i])
      }
      const pad = SPRAY * 3
      const left = -shape.reach - pad
      const top = -ch * 2 - pad
      const sw = Math.ceil((shape.reach * 2 + pad * 2) * dpr)
      const sh = Math.ceil((ch * 2.4 + pad * 2) * dpr)
      const spray = SPRAY * dpr
      const small = document.createElement('canvas')
      small.width = Math.ceil(sw / spray)
      small.height = Math.ceil(sh / spray)
      const sc = small.getContext('2d')
      sc.scale(dpr / spray, dpr / spray)
      sc.translate(-left, -top)
      sc.fillStyle = '#fff'
      fillCloudShape(sc, shape)
      const out = document.createElement('canvas')
      out.width = sw
      out.height = sh
      const c = out.getContext('2d')
      c.imageSmoothingQuality = 'high'
      c.drawImage(small, 0, 0, sw, sh)
      const img = c.getImageData(0, 0, sw, sh)
      const d = img.data
      for (let i = 0; i < d.length; i += 4) {
        const v = d[i + 3] / 255
        d[i] = d[i + 1] = d[i + 2] = 255
        d[i + 3] = Math.random() < smooth(0.05, 0.9, v) ? 255 : 0
      }
      c.putImageData(img, 0, 0)
      // tinted to the cloud colour
      c.globalCompositeOperation = 'source-in'
      c.fillStyle = night ? CLOUD_NIGHT_HEX : CLOUD_HEX
      c.fillRect(0, 0, sw, sh)
      return { canvas: out, left, top, reach: shape.reach + pad, def }
    }

    function build() {
      w = canvas.clientWidth
      h = canvas.clientHeight
      if (!w || !h) return
      dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      night = document.documentElement.dataset.theme === 'dark'
      // the grass's top edge, in the sky's own coordinates
      const grass = canvas.parentElement.querySelector('.site-footer__grass')
      const box = canvas.getBoundingClientRect()
      const gb = grass ? grass.getBoundingClientRect() : null
      hill = gb ? gb.top - box.top + gb.height * GROUND_TOP : h * 0.8
      // the lowest the clouds may reach up to: a little under the words
      const words = canvas.parentElement.querySelector('.site-footer__inner')
      const wb = words ? words.getBoundingClientRect() : null
      ceiling = wb ? wb.bottom - box.top + CLOUD_GAP : 0
      sprites = FOOTER_CLOUDS.map(sprite)
    }

    function draw(t) {
      if (!w || !h) return
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const [top, low] = night ? SKY_NIGHT_HEX : SKY_HEX
      const g = ctx.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, top)
      g.addColorStop(1, low)
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
      // the clouds drift round a loop a little wider than the sky, so each
      // slides fully off one side before coming back on the other
      const reach = Math.max(...sprites.map((s) => s.reach))
      const loop = Math.max(1.35 * w, w + reach * 2)
      const shift = still ? 0 : t * DRIFT * w
      for (const s of sprites) {
        const x = (((s.def.xFrac * loop + shift) % loop) + loop) % loop - reach
        const y = hill + s.def.sink * CLOUD_REF_H * CLOUD_SIZE * 0.5
        ctx.drawImage(s.canvas, x + s.left, y + s.top, s.canvas.width / dpr, s.canvas.height / dpr)
      }
    }

    function frame(t) {
      draw(t)
      if (!still && visible) raf = requestAnimationFrame(frame)
    }

    build()
    raf = requestAnimationFrame(frame)
    const ro = new ResizeObserver(() => {
      build()
      draw(performance.now())
    })
    ro.observe(canvas)
    // only animate while it's on screen
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      cancelAnimationFrame(raf)
      if (visible) raf = requestAnimationFrame(frame)
    })
    io.observe(canvas)
    // recoloured when the theme changes
    const mo = new MutationObserver(() => {
      build()
      draw(performance.now())
    })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      mo.disconnect()
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className="site-footer__sky" />
}
