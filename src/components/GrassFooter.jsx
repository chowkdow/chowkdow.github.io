import { useEffect, useRef } from 'react'

// the footer: a strip of the hero's grass (HeroScene.jsx) along the bottom
// of every page, full width, growing straight out of the page - no box, no
// sky. Drawn the hero's way, with its numbers: the same ground (a gradient
// with a grainy, sprayed top edge), the same leaf-shaped blades in depth
// bands (thin and short at the back, wide and tall at the front, darkest
// near), flowers in drifts (little five-petalled ones and soft clumps), and
// a few huge out-of-focus blades and flowers right in front at each side.
// It sways in the same breeze and parts for the cursor. In the dark theme
// it takes the hero's night colours
const GRASS_HEX = ['#31763e', '#4f9d48', '#7abd5a'] // near to far
const GRASS_NIGHT_HEX = ['#1a3528', '#25452f', '#33573a']
const FLOWER_HEX = ['#eecf3a', '#f4da5c', '#e7c32f']
const FLOWER_NIGHT_HEX = ['#9c8a35', '#a59545', '#8f7d2c']
const FLOWER_CENTER_HEX = '#f2c14e'
const FLOWER_CENTER_NIGHT_HEX = '#86702f'
// (the ground darkens down into the front, under the darkest blades, so
// they sit in it rather than on a lighter ground - to about the front
// blades' own darkest green, eased all the way so there's no edge to it)
const GROUND_FAR_HEX = '#7cbe5a'
const GROUND_NEAR_HEX = '#3b8243'
const GROUND_FAR_NIGHT_HEX = '#2c4640'
const GROUND_NEAR_NIGHT_HEX = '#1d3427'
const GROUND_STOPS = 12
const NEAR_GREEN_HEX = ['#1f4d2a', '#2a6236', '#357340']
const NEAR_GREEN_NIGHT_HEX = ['#0f2119', '#142a1f', '#1a3326']

// the hero's own sizes
const K = 0.875 // the hero's scale for its grass (its card height, 420, over 480)
const BANDS = 6
const BLADE_WIDTH = 1.8
const GRASS_MINGLE = 0.08
// px² of ground per blade (lower = more). The hero's own number is 56, but
// its cap on blades means it really ends up about one per 125 px² - so this
// matches what's on screen there, not the number
const DENSITY = 125
const NEAR_THIN = 0.4
const FLOWER_SINGLES = 0.02
const FLOWER_PATCHES = 7 // drifts per 1280px of width
const HILL_SPRAY = 4 // how far the ground's grainy edge speckles in, px
const WIND = 1
const RADIUS = 150
const PUSH = 1.6
const NEAR_BLUR = 4
// SHOW_LITTLE_GRASS: the field of little blades on the ground. Off: just the
// ground, path, house and flowers, with the huge blurry ones in front
const SHOW_LITTLE_GRASS = true

// where the ground starts, down the strip - above it is just the page, with
// the farthest blades poking up into it
const GROUND_TOP = 0.62 // where the ground's top edge is half way up its rise, down the strip
const HILL_RISE = 0.08 // how much higher it is at the right than the left, as a share of the strip
const HILL_CURVE = 1.5 // the hero's too: >1 = steeper on the left, flattening toward the right
// the hero's pale dirt path (HeroScene.jsx, its numbers too): it comes up
// out of the foreground at the left, winds up the hill to pass just in
// front of the house, then wanders on along the hill. Its edges are sprayed
// grainy so it frays into the grass, and the odd blade grows on it
const PATH_HEX = '#f0e4c6'
const PATH_NIGHT_HEX = '#3d4652'
const PATH_NEAR = 0.95 // depth (groundY's d) where it comes in at the left edge
const PATH_FAR = 0.17 // depth it settles at along the hill, just in front of the house
const PATH_WIDTH = 0.045 // how wide it is, in d
const PATH_NEAR_WIDEN = 1.4 // extra width in the foreground, where it comes in at the bottom
const PATH_SPRAY = 2.5 // how wide its speckled edges are, px (The Hill's is 4)
// the hero's house (public/photos/house.svg), standing in the grass in the
// middle: how tall (a share of the strip), how far its bottom sinks into
// the grass's top edge (the hero shows 82% of it) - it stands just behind
// the edge, all the grass in front of it
const HOUSE_SRC = '/photos/house.svg'
const HOUSE_SVG_W = 242
const HOUSE_SVG_H = 184
const HOUSE_X = 0.68 // across the page (the hero's is at 68% too)
const HOUSE_SIZE = 0.36
const HOUSE_SINK = 0.18
// its two front windows (as in the hero), lit warm in the dark theme
const HOUSE_WINDOWS = [
  [42.5, 134.271, 67.5, 130.516, 67.5, 161.527, 42.5, 165.007],
  [89.5, 127.212, 114, 123.533, 114, 155.055, 89.5, 158.465],
]
// the huge blades in front (the hero's NEAR_BLADES): x across the strip,
// len as a share of its height, width in px, lean its resting tilt, c which
// of NEAR_GREEN (darkest first)
const NEAR_BLADES = [
  { x: 0.0, len: 0.62, width: 26, lean: 0.24, c: 1 },
  { x: 0.016, len: 0.82, width: 32, lean: 0.08, c: 0 },
  { x: 0.04, len: 0.55, width: 24, lean: 0.34, c: 2 },
  { x: 0.028, len: 0.42, width: 20, lean: -0.22, c: 1 },
  { x: 0.068, len: 0.38, width: 18, lean: 0.42, c: 0 },
  { x: 0.91, len: 0.42, width: 20, lean: -0.4, c: 0 },
  { x: 0.935, len: 0.75, width: 30, lean: -0.1, c: 1 },
  { x: 0.96, len: 0.58, width: 26, lean: 0.16, c: 0 },
  { x: 0.978, len: 0.38, width: 20, lean: -0.3, c: 2 },
  { x: 1.0, len: 0.66, width: 28, lean: -0.2, c: 1 },
]
const NEAR_FLOWERS = [
  { x: 0.05, len: 0.32, r: 14, lean: 0.3 },
  { x: 0.925, len: 0.42, r: 16, lean: -0.32 },
  { x: 0.972, len: 0.27, r: 12, lean: 0.18 },
]
const NEAR_FLOWER_SHADE = 0.15
const NEAR_RISE = 0.85 // how tall the blurry ones stand against their len (1 = as listed)
// the blurry ones are rooted this share of their length below the strip's
// bottom edge - nearer the camera, so their roots are cut off and only the
// upper part shows (their length grows to match, so they still reach as high)
const NEAR_SINK = 0.35
const NEAR_WIDEN = 1.3 // and wider, being closer

const hex = (h) => {
  const n = parseInt(h.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
const css = (c) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`
const rand = (a, b) => a + Math.random() * (b - a)
const smooth = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const bandWidth = Array.from({ length: BANDS }, (_, b) => 0.4 + 2.4 * Math.pow((b + 0.5) / BANDS, 1.3))

function addEllipse(path, x, y, rx, ry, rot) {
  path.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot))
  path.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2)
}

// a flower's bloom, as in the hero: a little five-petalled flower (with a
// yellow middle) or a soft clump of tiny blossoms
function makeBloom(r) {
  const shape = new Path2D()
  if (Math.random() < 0.45) {
    const turn = rand(0, Math.PI * 2)
    for (let p = 0; p < 5; p++) {
      const a = turn + (p * Math.PI * 2) / 5
      addEllipse(shape, Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.45, r * 0.5, r * 0.36, a)
    }
    return { shape, center: true }
  }
  const dabs = 3 + ((Math.random() * 3) | 0)
  for (let i = 0; i < dabs; i++) {
    addEllipse(shape, rand(-0.6, 0.6) * r, rand(-0.4, 0.3) * r, r * rand(0.45, 0.7), r * rand(0.38, 0.55), rand(-0.4, 0.4))
  }
  return { shape, center: false }
}

export default function GrassFooter() {
  const ref = useRef(null)
  const nearRef = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const nearCanvas = nearRef.current
    const ctx = canvas.getContext('2d')
    const nctx = nearCanvas.getContext('2d')
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const mouse = { x: -9999, y: -9999, vx: 0, inside: false }
    let w = 0
    let h = 0
    let top = 0
    let buckets = [] // [band][colour] -> blades
    let flowerBuckets = [] // [band][colour] -> flowers
    let ground = null // the ground, baked: { canvas, night }
    let spray = null // the ground's grainy mask
    let pathMask = null // the path's grainy shape
    let pathTint = null // ...coloured: { canvas, night }
    const nearBend = NEAR_BLADES.map((b) => b.lean)
    // the house, once its picture is decoded (an SVG drawn the moment it
    // loads can come out blank)
    let houseReady = false
    const houseImg = new Image()
    houseImg.src = HOUSE_SRC
    houseImg
      .decode()
      .catch(() => {})
      .then(() => {
        houseReady = true
        if (!raf) frame(performance.now())
      })

    // the house, standing at its depth, its bottom sunk into the grass -
    // dimmed by night, with its windows lit
    function drawHouse(night) {
      if (!houseReady) return
      const dh = h * HOUSE_SIZE
      const dw = (dh * HOUSE_SVG_W) / HOUSE_SVG_H
      const x = HOUSE_X * w
      const left = x - dw / 2
      const topY = ridgeY(x) - dh * (1 - HOUSE_SINK)
      if (night) ctx.filter = 'brightness(0.4) saturate(0.6)'
      ctx.drawImage(houseImg, left, topY, dw, dh)
      ctx.filter = 'none'
      if (!night) return
      ctx.save()
      ctx.translate(left, topY)
      ctx.scale(dw / HOUSE_SVG_W, dh / HOUSE_SVG_H)
      ctx.shadowColor = 'rgba(255,180,90,0.9)'
      ctx.shadowBlur = 14
      ctx.fillStyle = 'rgb(255,214,140)'
      for (const win of HOUSE_WINDOWS) {
        ctx.beginPath()
        ctx.moveTo(win[0], win[1])
        for (let i = 2; i < win.length; i += 2) ctx.lineTo(win[i], win[i + 1])
        ctx.closePath()
        ctx.fill()
      }
      ctx.restore()
    }
    const nearFlowerBend = NEAR_FLOWERS.map((f) => f.lean)

    // the ground's top edge, the hero's hill in miniature: lower at the
    // left, rising - steeper at first, then flattening - toward its crest at
    // the right edge
    const ridgeY = (x) => {
      const u = Math.max(0, Math.min(1, x / w))
      const rise = 1 - Math.pow(1 - u, HILL_CURVE)
      return top + h * HILL_RISE * (0.5 - rise)
    }
    // depth d (0 far .. 1 near) to height, squeezing the far rows toward
    // the top edge as the hero does
    const groundY = (x, d) => ridgeY(x) + Math.pow(d, 1.4) * (h - ridgeY(x))

    // the path's middle at x, in depth d, and half its width there (wider
    // up close, widening more steeply where it comes in at the bottom)
    function pathDepth(x) {
      const xf = x / w
      return PATH_FAR + 0.04 * Math.sin(xf * 7.3 + 1) + (PATH_NEAR - PATH_FAR) * (1 - smooth(-0.05, 0.62, xf))
    }
    const pathHalf = (d) => PATH_WIDTH * (0.35 + d + PATH_NEAR_WIDEN * d * d * d)
    function onPath(x, d) {
      const pd = pathDepth(x)
      return Math.abs(d - pd) < pathHalf(pd)
    }

    // the whole path, its edges sprayed grainy: drawn small and scaled up
    // (softening its edge into a gradient), then each pixel along that
    // gradient kept or dropped at random, more likely dropped the fainter
    function makePath() {
      const W = Math.ceil(w)
      const H = Math.ceil(h)
      const small = document.createElement('canvas')
      small.width = Math.ceil(W / PATH_SPRAY)
      small.height = Math.ceil(H / PATH_SPRAY)
      const sc = small.getContext('2d')
      sc.scale(1 / PATH_SPRAY, 1 / PATH_SPRAY)
      sc.fillStyle = '#fff'
      sc.beginPath()
      const xs = []
      for (let x = -PATH_SPRAY * 4; x <= W + PATH_SPRAY * 4; x += 6) xs.push(x)
      xs.forEach((x, i) => {
        const pd = pathDepth(x)
        const y = groundY(x, Math.max(0, pd - pathHalf(pd)))
        if (i === 0) sc.moveTo(x, y)
        else sc.lineTo(x, y)
      })
      for (let i = xs.length - 1; i >= 0; i--) {
        const pd = pathDepth(xs[i])
        sc.lineTo(xs[i], groundY(xs[i], Math.min(1.1, pd + pathHalf(pd))))
      }
      sc.closePath()
      sc.fill()
      const c = document.createElement('canvas')
      c.width = W
      c.height = H
      const g = c.getContext('2d')
      g.imageSmoothingQuality = 'high'
      g.drawImage(small, 0, 0, W, H)
      const img = g.getImageData(0, 0, W, H)
      const d = img.data
      for (let i = 0; i < d.length; i += 4) {
        d[i] = d[i + 1] = d[i + 2] = 255
        d[i + 3] = Math.random() < smooth(0.05, 0.9, d[i + 3] / 255) ? 255 : 0
      }
      g.putImageData(img, 0, 0)
      pathMask = c
      pathTint = null
    }
    function tintPath(night) {
      const c = document.createElement('canvas')
      c.width = pathMask.width
      c.height = pathMask.height
      const g = c.getContext('2d')
      g.drawImage(pathMask, 0, 0)
      g.globalCompositeOperation = 'source-in'
      g.fillStyle = night ? PATH_NIGHT_HEX : PATH_HEX
      g.fillRect(0, 0, c.width, c.height)
      pathTint = { canvas: c, night }
    }

    function addFlower(x, d, colour) {
      if (onPath(x, d)) return
      const y = Math.max(groundY(x, d) + rand(0, 3), ridgeY(x) + HILL_SPRAY + rand(0, 2))
      const band = Math.min(BANDS - 1, (d * BANDS) | 0)
      const r = (1.6 + 5.2 * Math.pow(d, 1.6)) * K * rand(0.8, 1.3)
      const len = (8 + 50 * Math.pow(d, 1.5)) * K * rand(0.25, 0.55)
      flowerBuckets[band][colour].push({ x, y, d, b: 0, ph: Math.random() * 6.28, len, r, ...makeBloom(r) })
    }

    // the ground's grainy edge, worked out pixel by pixel along the exact
    // curve: solid below it, nothing above, and across a thin band either
    // side of it each pixel kept at random - more often the deeper it is -
    // so the edge speckles out evenly all the way along, with no steps
    function makeSpray() {
      const mask = document.createElement('canvas')
      mask.width = Math.ceil(w)
      mask.height = Math.ceil(h)
      const c = mask.getContext('2d')
      const img = c.createImageData(mask.width, mask.height)
      const px = img.data
      const band = HILL_SPRAY * 1.5
      for (let x = 0; x < mask.width; x++) {
        const edge = ridgeY(x + 0.5)
        for (let y = Math.max(0, Math.floor(edge - band)); y < mask.height; y++) {
          const t = (y + 0.5 - (edge - band)) / (2 * band)
          if (t >= 1 || Math.random() < smooth(0, 1, t)) px[(y * mask.width + x) * 4 + 3] = 255
        }
      }
      c.putImageData(img, 0, 0)
      spray = mask
    }

    // the ground: its gradient, cut to the grainy mask (baked, and baked
    // again only when the theme or the size changes)
    function bakeGround(night) {
      const dpr = canvas.width / w
      const c = document.createElement('canvas')
      c.width = canvas.width
      c.height = canvas.height
      const g = c.getContext('2d')
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      const fill = g.createLinearGradient(0, top - h * 0.15, 0, h)
      // (many stops along a smooth ease in and out, not a straight line
      // between two colours, whose ends show as edges)
      const far = hex(night ? GROUND_FAR_NIGHT_HEX : GROUND_FAR_HEX)
      const near = hex(night ? GROUND_NEAR_NIGHT_HEX : GROUND_NEAR_HEX)
      for (let i = 0; i <= GROUND_STOPS; i++) {
        const t = i / GROUND_STOPS
        fill.addColorStop(t, css(mix(far, near, t * t * (3 - 2 * t))))
      }
      g.fillStyle = fill
      g.fillRect(0, 0, w, h)
      g.globalCompositeOperation = 'destination-in'
      g.drawImage(spray, 0, 0, w, h)
      ground = { canvas: c, night }
    }

    function build() {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      w = canvas.clientWidth
      h = canvas.clientHeight
      if (!w || !h) return
      for (const cv of [canvas, nearCanvas]) {
        cv.width = Math.round(w * dpr)
        cv.height = Math.round(h * dpr)
        cv.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0)
      }
      top = h * GROUND_TOP
      makeSpray()
      makePath()
      ground = null
      buckets = Array.from({ length: BANDS }, () => GRASS_HEX.map(() => []))
      flowerBuckets = Array.from({ length: BANDS }, () => FLOWER_HEX.map(() => []))
      const count = Math.round((w * (h - top)) / (DENSITY * K * K))
      for (let i = 0; i < count; i++) {
        const d = Math.pow(Math.random(), 1 / 1.4)
        if (d > 2 / 3 && Math.random() < NEAR_THIN) continue
        const x = rand(-0.02, 1.02) * w
        // the path is kept clear: no blades growing on it
        if (onPath(x, d)) continue
        if (Math.random() < FLOWER_SINGLES) {
          addFlower(x, d, (Math.random() * FLOWER_HEX.length) | 0)
          continue
        }
        const y = Math.max(groundY(x, d) + rand(0, 3), ridgeY(x) + HILL_SPRAY + rand(0, 2))
        const band = Math.min(BANDS - 1, (d * BANDS) | 0)
        const len = (8 + 50 * Math.pow(d, 1.5)) * K * rand(0.6, 1.25)
        const c = Math.min(2, Math.max(0, ((1 - d + rand(-GRASS_MINGLE, GRASS_MINGLE)) * 3) | 0))
        buckets[band][c].push({ x, y, d, len, b: 0, ph: Math.random() * 6.28 })
      }
      // drifts of flowers: a loose spread round one spot, mostly one colour
      const spreadOut = () => Math.random() + Math.random() + Math.random() - 1.5
      const patches = Math.max(3, Math.round((FLOWER_PATCHES * w) / 1280))
      for (let p = 0; p < patches; p++) {
        const d0 = Math.pow(Math.random(), 1 / 1.4)
        const x0 = rand(0.08, 0.92) * w
        const colour = (Math.random() * FLOWER_HEX.length) | 0
        const spread = rand(40, 130) * (0.5 + d0) * K
        const n = Math.round(rand(10, 28) * (0.6 + d0))
        for (let i = 0; i < n; i++) {
          const d = Math.max(0.03, Math.min(1, d0 + spreadOut() * 0.05))
          addFlower(x0 + spreadOut() * spread, d, Math.random() < 0.8 ? colour : (Math.random() * FLOWER_HEX.length) | 0)
        }
      }
    }

    function windAt(x, d, t, ph) {
      if (reduceMotion) return 0
      const U = 1400
      const xn = x / U
      const base = Math.sin(xn * 8 + t * 0.0016 + d * 3) * 0.18 + Math.sin(xn * 21 - t * 0.003 + ph) * 0.06
      const span = w / U + 0.8
      const front = ((t * 0.00006) % span) - 0.4
      const gust = Math.exp(-Math.pow((xn - front) * 5, 2)) * 0.45
      return (base + gust + 0.12) * WIND
    }

    function cursorPush(x, y) {
      if (!mouse.inside) return 0
      const dx = x - mouse.x
      const dist = Math.hypot(dx, y - mouse.y)
      const reach = RADIUS * K
      if (dist > reach) return 0
      const f = Math.pow(1 - dist / reach, 2)
      return (Math.sign(dx) || 1) * f * PUSH + mouse.vx * 0.035 * f
    }

    function bendOf(s, t) {
      const target = windAt(s.x, s.d, t, s.ph) + cursorPush(s.x, s.y - s.len * 0.5)
      s.b += (target - s.b) * 0.12
      return Math.max(-1.2, Math.min(1.2, s.b))
    }

    // a leaf-shaped blade from (x, y), bent by `bend`, into `path`
    function blade(path, x, y, len, bend, hw) {
      const bx = bend * len
      const cx = x + bx * 0.35
      const cy = y - len * 0.55
      const tipX = x + bx
      const tipY = y - len * (1 - 0.3 * Math.abs(bend))
      const dx = tipX - x
      const dy = tipY - y
      const inv = (2 * hw) / (Math.hypot(dx, dy) || 1)
      path.moveTo(x, y)
      path.quadraticCurveTo(cx - dy * inv, cy + dx * inv, tipX, tipY)
      path.quadraticCurveTo(cx + dy * inv, cy - dx * inv, x, y)
    }

    function frame(t) {
      if (!w || !h) return
      const night = document.documentElement.dataset.theme === 'dark'
      if (!ground || ground.night !== night) bakeGround(night)
      const grass = night ? GRASS_NIGHT_HEX : GRASS_HEX
      const flower = night ? FLOWER_NIGHT_HEX : FLOWER_HEX
      const centre = night ? FLOWER_CENTER_NIGHT_HEX : FLOWER_CENTER_HEX

      ctx.clearRect(0, 0, w, h)
      // the house first, behind the ground: its bottom is hidden by the
      // ground's grainy top edge and the grass on it, as if just over the rise
      drawHouse(night)
      ctx.drawImage(ground.canvas, 0, 0, w, h)
      // the path, on the ground under the grass
      if (!pathTint || pathTint.night !== night) tintPath(night)
      ctx.drawImage(pathTint.canvas, 0, 0, w, h)
      for (let b = 0; b < BANDS; b++) {
        const hw = bandWidth[b] * K * BLADE_WIDTH * 0.5
        for (let c = 0; c < grass.length; c++) {
          const list = buckets[b][c]
          if (!SHOW_LITTLE_GRASS || !list.length) continue
          const shape = new Path2D()
          for (const s of list) blade(shape, s.x, s.y, s.len, bendOf(s, t), hw)
          ctx.fillStyle = grass[c]
          ctx.fill(shape)
        }
        for (let c = 0; c < flower.length; c++) {
          for (const s of flowerBuckets[b][c]) {
            const bend = bendOf(s, t)
            ctx.save()
            ctx.translate(s.x + bend * s.len, s.y - s.len * (1 - 0.3 * Math.abs(bend)))
            ctx.fillStyle = flower[c]
            ctx.fill(s.shape)
            if (s.center) {
              ctx.fillStyle = centre
              ctx.beginPath()
              ctx.arc(0, 0, s.r * 0.24, 0, Math.PI * 2)
              ctx.fill()
            }
            ctx.restore()
          }
        }
      }

      // the huge blurry ones in front, on their own blurred canvas
      const nearGreen = (night ? NEAR_GREEN_NIGHT_HEX : NEAR_GREEN_HEX).map(hex)
      nctx.clearRect(0, 0, w, h)
      NEAR_BLADES.forEach((bl, i) => {
        const x = bl.x * w
        const len = (bl.len * h * NEAR_RISE) / (1 - NEAR_SINK)
        const y = h + len * NEAR_SINK
        const sway = windAt(x, 1, t, i * 1.7) * 0.35 + cursorPush(x, y - len * 0.5) * 0.5
        nearBend[i] += (bl.lean + sway - nearBend[i]) * 0.08
        const p = new Path2D()
        blade(p, x, y, len, Math.max(-1, Math.min(1, nearBend[i])), bl.width * K * 0.5 * NEAR_WIDEN)
        nctx.fillStyle = css(nearGreen[bl.c])
        nctx.fill(p)
      })
      const petal = css(mix(hex(flower[0]), nearGreen[0], NEAR_FLOWER_SHADE))
      const middle = css(mix(hex(centre), nearGreen[0], NEAR_FLOWER_SHADE))
      NEAR_FLOWERS.forEach((f, i) => {
        const x = f.x * w
        const len = (f.len * h * NEAR_RISE) / (1 - NEAR_SINK)
        const y = h + len * NEAR_SINK
        const sway = windAt(x, 1, t, 4.2 + i * 2.3) * 0.3 + cursorPush(x, y - len * 0.5) * 0.5
        nearFlowerBend[i] += (f.lean + sway - nearFlowerBend[i]) * 0.08
        const bend = Math.max(-1, Math.min(1, nearFlowerBend[i]))
        const tipX = x + bend * len
        const tipY = y - len * (1 - 0.3 * Math.abs(bend))
        nctx.strokeStyle = css(nearGreen[1])
        nctx.lineWidth = 5 * K
        nctx.beginPath()
        nctx.moveTo(x, y)
        nctx.quadraticCurveTo(x + bend * len * 0.35, y - len * 0.55, tipX, tipY)
        nctx.stroke()
        const r = f.r * K
        nctx.save()
        nctx.translate(tipX, tipY)
        nctx.rotate(bend * 0.5)
        nctx.scale(1, 0.55)
        nctx.fillStyle = petal
        for (let p = 0; p < 5; p++) {
          nctx.rotate((Math.PI * 2) / 5)
          nctx.beginPath()
          nctx.ellipse(0, -r * 0.55, r * 0.42, r * 0.58, 0, 0, Math.PI * 2)
          nctx.fill()
        }
        nctx.fillStyle = middle
        nctx.beginPath()
        nctx.arc(0, 0, r * 0.3, 0, Math.PI * 2)
        nctx.fill()
        nctx.restore()
      })
    }

    // only animated while it's on screen
    let raf = 0
    let visible = false
    const loop = (t) => {
      frame(t)
      mouse.vx *= 0.85
      raf = visible && !reduceMotion ? requestAnimationFrame(loop) : 0
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !raf) raf = requestAnimationFrame(loop)
    })
    io.observe(canvas)

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect()
      const x = e.clientX - r.left
      mouse.vx = x - mouse.x
      mouse.x = x
      mouse.y = e.clientY - r.top
      mouse.inside = mouse.y >= -RADIUS && mouse.y <= h + RADIUS
    }
    window.addEventListener('pointermove', onMove, { passive: true })

    build()
    frame(0)
    const ro = new ResizeObserver(() => {
      build()
      frame(performance.now())
    })
    ro.observe(canvas)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  const fill = { position: 'absolute', inset: 0, width: '100%', height: '100%' }
  return (
    <>
      <canvas ref={ref} aria-hidden="true" style={fill} />
      {/* the huge blades right in front, out of focus */}
      <canvas ref={nearRef} aria-hidden="true" style={{ ...fill, filter: `blur(${NEAR_BLUR}px)` }} />
    </>
  )
}
