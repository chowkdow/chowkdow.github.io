import { useEffect, useRef, useState } from 'react'
import { CLOUD_DEFS, buildCloudShape, cloudSize, fillCloudShape, randomSeed } from '../cloudShape.js'
import './HeroScene.css'

// ---------- tunables ----------
const RIDGE_LEFT = 0.75 // skyline height at the left edge, from the top
const RIDGE_RIGHT = 0.54 // skyline height at the right edge, from the top
const RIDGE_CURVE = 1.5 // >1 = steeper on the left, flattening toward the crest
const DENSITY = 56 // lower = more blades
const MAX_BLADES = 4200 // cap on wide screens, where DENSITY alone would keep adding more
const NEAR_THIN = 0.4 // fraction of blades dropped from the closest layer (0 = as dense as the rest)
const WIND = 1 // ambient breeze strength
const RADIUS = 150 // cursor reach, px
const PUSH = 1.6 // how hard the cursor parts the grass
const BANDS = 6 // depth bands, far to near
const BLADE_WIDTH = 1.8 // how wide each blade is at its widest (middle), relative to the old line thickness

// grass colours, nearest (darkest) to furthest (lightest)
const GRASS_HEX = ['#5a8549', '#6a9450', '#80a95b']
const FLOWER_HEX = ['#ffffff', '#f6dd7a', '#e6a4b4']
// flower stems: a deeper green than any grass, drawn as thin even lines so
// they read as stems rather than leaf-shaped blades
const STEM_HEX = '#3d6436'
const STEM_NIGHT_HEX = '#15291f'
const FLOWER_CHANCE = 0.045 // fraction of field spots that become a flower instead of a grass blade
const GROUND_FAR_HEX = '#97b97c'
const GROUND_NEAR_HEX = '#709f51'
// day sky: deeper blue overhead fading to a pale haze at the horizon,
// which is most of what gives the daytime scene its sense of distance
const SKY_TOP_HEX = '#4fb4ea' // bright, clear sky blue
const SKY_LOW_HEX = '#c8e9ef'
const CLOUD_HEX = '#ffffff'

// night palette: each day colour above has a night twin at the same index,
// and the scene blends between the two as the switch is flipped
const GRASS_MINGLE = 0.08 // how much neighbouring grass colours blend where their bands meet (0 = hard edges)
const GRASS_NIGHT_HEX = ['#1a3528', '#25452f', '#33573a']
const FLOWER_NIGHT_HEX = ['#9aa6c4', '#8d8a6a', '#86707e']
const GROUND_FAR_NIGHT_HEX = '#2c4640'
const GROUND_NEAR_NIGHT_HEX = '#1e3528'
const SKY_TOP_NIGHT_HEX = '#0b1430'
const SKY_LOW_NIGHT_HEX = '#2a3a68'
const CLOUD_NIGHT_HEX = '#4b5679'
const MOON_HEX = '#fff6d8'
const STAR_COUNT = 90
const FIREFLY_COUNT = 22
// stirred fireflies: brushing through the grass at night kicks up extra
// fireflies that rise out of it and fade away (dandelion seeds by day)
const STIR_MAX = 60 // most stirred fireflies/seeds alive at once
const STIR_RATE = 0.012 // higher = more per swipe through the grass
const STIR_LIFE = [1400, 2800] // how long each firefly lasts, ms
const NIGHT_FADE_MS = 1800 // how long the switch takes to fade day <-> night, passing through sunset

// sunset: the sky and clouds pass through these halfway between day and night
const SKY_TOP_DUSK_HEX = '#5d6aa6'
const SKY_LOW_DUSK_HEX = '#f4b088'
const CLOUD_DUSK_HEX = '#f5c3b6'
// sun: sits up in the top-right by day, then sinks behind the hill as the
// switch moves toward night
const SUN_HEX = '#ffe78f'
const SUN_DUSK_HEX = '#ff9d5c'
const SUN_X = 0.9 // across, as a fraction of width - mirroring the moon on the left
const SUN_Y = 0.2 // daytime height of its centre, from the top, as a fraction of height - level with the moon

// dandelion seeds: the daytime twin of the stirred fireflies - brushing
// through the grass sends little white specks floating up and off with the breeze
const SEED_LIFE = [2600, 4600] // how long each one lasts, ms

// lit windows at night: the house's two front windows, as polygons in the
// house.svg's own 238 x 180 coordinate space
const HOUSE_SVG_W = 238
const HOUSE_SVG_H = 180
const HOUSE_WINDOWS = [
  [40.5, 132.271, 65.5, 128.516, 65.5, 159.527, 40.5, 163.007],
  [87.5, 125.212, 112, 121.533, 112, 153.055, 87.5, 156.465],
]

// clouds drift around one shared loop, evenly spaced - the list of clouds
// themselves (sizes, spacing, seeds) lives in cloudShape.js as CLOUD_DEFS
const CLOUD_WRAP = 1.35 // minimum width of the repeating loop, in canvas-widths
const CLOUD_DRIFT = 0.000014 // how fast clouds drift, in canvas-widths per ms

const hex = (h) => {
  const n = parseInt(h.replace('#', ''), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`
const rand = (a, b) => a + Math.random() * (b - a)
const lerp = (a, b, t) => a + (b - a) * t
const smooth = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
// day -> sunset -> night, for the colours that pass through a sunset
const tri = (day, dusk, night, t) => (t < 0.5 ? mix(day, dusk, t * 2) : mix(dusk, night, t * 2 - 1))

// a small irregular rounded blob (not a perfect circle) for each flower,
// baked once per flower rather than recomputed every frame
function makeFlowerBlob(r) {
  const points = 5 + ((Math.random() * 2) | 0)
  const angleStep = (Math.PI * 2) / points
  const pts = []
  for (let k = 0; k < points; k++) {
    const angle = k * angleStep + rand(-0.25, 0.25)
    const rr = r * rand(0.6, 1.15)
    pts.push({ x: Math.cos(angle) * rr, y: Math.sin(angle) * rr })
  }
  const path = new Path2D()
  const start = { x: (pts[0].x + pts[points - 1].x) / 2, y: (pts[0].y + pts[points - 1].y) / 2 }
  path.moveTo(start.x, start.y)
  for (let k = 0; k < points; k++) {
    const cur = pts[k]
    const next = pts[(k + 1) % points]
    const mid = { x: (cur.x + next.x) / 2, y: (cur.y + next.y) / 2 }
    path.quadraticCurveTo(cur.x, cur.y, mid.x, mid.y)
  }
  path.closePath()
  return path
}

const GRASS = GRASS_HEX.map(hex)
const FLOWER = FLOWER_HEX.map(hex)
const GROUND_FAR = hex(GROUND_FAR_HEX)
const GROUND_NEAR = hex(GROUND_NEAR_HEX)
const SKY_TOP = hex(SKY_TOP_HEX)
const SKY_LOW = hex(SKY_LOW_HEX)
const CLOUD = hex(CLOUD_HEX)
const GRASS_NIGHT = GRASS_NIGHT_HEX.map(hex)
const FLOWER_NIGHT = FLOWER_NIGHT_HEX.map(hex)
const GROUND_FAR_NIGHT = hex(GROUND_FAR_NIGHT_HEX)
const GROUND_NEAR_NIGHT = hex(GROUND_NEAR_NIGHT_HEX)
const SKY_TOP_NIGHT = hex(SKY_TOP_NIGHT_HEX)
const SKY_LOW_NIGHT = hex(SKY_LOW_NIGHT_HEX)
const CLOUD_NIGHT = hex(CLOUD_NIGHT_HEX)
const MOON = hex(MOON_HEX)
const SKY_TOP_DUSK = hex(SKY_TOP_DUSK_HEX)
const SKY_LOW_DUSK = hex(SKY_LOW_DUSK_HEX)
const CLOUD_DUSK = hex(CLOUD_DUSK_HEX)
const SUN = hex(SUN_HEX)
const SUN_DUSK = hex(SUN_DUSK_HEX)
const STEM = hex(STEM_HEX)
const STEM_NIGHT = hex(STEM_NIGHT_HEX)

// house: positioned on the ridge line itself, using the same curve the
// ground is drawn with so its base always sits right on the hill crest
const HOUSE_X_PCT = 68 // % across, matching the reference screenshot
const houseRise = 1 - Math.pow(1 - HOUSE_X_PCT / 100, RIDGE_CURVE)
const HOUSE_TOP_PCT = (RIDGE_LEFT + (RIDGE_RIGHT - RIDGE_LEFT) * houseRise) * 100

const bandWidth = []
for (let b = 0; b < BANDS; b++) {
  const depth = (b + 0.5) / BANDS
  bandWidth[b] = 0.4 + 2.4 * Math.pow(depth, 1.3)
}

export default function HeroScene() {
  const fieldRef = useRef(null)
  const canvasRef = useRef(null)
  const [night, setNight] = useState(false)
  // the draw loop is set up once, so it reads the switch through a ref
  const nightTargetRef = useRef(night ? 1 : 0)
  useEffect(() => {
    nightTargetRef.current = night ? 1 : 0
  }, [night])

  useEffect(() => {
    const field = fieldRef.current
    const canvas = canvasRef.current
    const screenCtx = canvas.getContext('2d')
    // every draw function paints into `ctx`; it normally points at the
    // on-screen canvas, and is pointed at a cache layer while that layer is
    // being re-rendered (see paintLayer)
    let ctx = screenCtx
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let w = 0,
      h = 0,
      dpr = 1,
      k = 1,
      U = 1
    let buckets = []
    let flowerBuckets = []
    const mouse = { x: -9999, y: -9999, vx: 0, vy: 0, inside: false }
    // nightRaw moves steadily toward the switch's target (0 = day, 1 = night);
    // n is that eased, and is what everything draws from
    let nightRaw = nightTargetRef.current
    let n = nightRaw
    // the horizon sky colour this frame, which the distant clouds fade toward
    let skyLowNow = SKY_LOW

    // stars and fireflies are positioned in 0..1 fractions so they survive
    // resizes without being rebuilt
    const stars = Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random(),
      y: Math.pow(Math.random(), 1.4) * 0.6,
      r: rand(0.5, 1.5),
      ph: Math.random() * 6.28,
      sp: rand(0.0008, 0.0025),
    }))
    const fireflies = Array.from({ length: FIREFLY_COUNT }, () => ({
      x: Math.random(),
      d: rand(0.15, 0.85), // depth into the field, same meaning as groundY's d
      lift: rand(10, 60),
      ph: Math.random() * 6.28,
      sp: rand(0.0004, 0.0009),
    }))

    // big cumulus clouds: a wide arc of overlapping lobes, lifted higher in
    // the middle and flattened along the bottom, same silhouette a puffy
    // cauliflower cloud actually has. Drawn before the house and the hill
    // fill, so the hill still hides each cloud's base the same way it
    // hides the house's.
    let clouds = []
    // chosen once per mount, so resizing rescales each cloud without reshaping it
    const cloudSeeds = CLOUD_DEFS.map((def) => def.seed ?? randomSeed())
    // cloudReach: how far the widest cloud extends either side of its
    // anchor, in px. The loop starts and ends that far past each edge, so a
    // cloud slides fully in from offscreen instead of popping in at x = 0
    let cloudReach = 0
    let cloudLoop = 0
    const maxCloudH = Math.max(...CLOUD_DEFS.map((def) => def.hFrac))
    function buildClouds() {
      clouds = CLOUD_DEFS.map((def, i) => ({
        // pixel offsets relative to the cloud's own anchor point, baked
        // here since w/h only change on resize - draw time just translates
        // to the anchor and reuses these directly
        ...buildCloudShape(...cloudSize(def, w, h), cloudSeeds[i]),
        anchorXFrac: def.xFrac,
        sink: def.sink,
        speed: def.speed,
        // smaller clouds read as further away, so they fade more into the haze
        haze: Math.min(1, (1 - def.hFrac / maxCloudH) * 1.4) * 0.5,
      }))
      cloudReach = Math.max(...clouds.map((cl) => cl.reach)) + 2
      cloudLoop = Math.max(CLOUD_WRAP * w, w + cloudReach * 2)
    }

    function drawClouds(t) {
      const cloudCol = tri(CLOUD, CLOUD_DUSK, CLOUD_NIGHT, n)
      for (const cl of clouds) {
        const drift = reduceMotion ? 0 : t * CLOUD_DRIFT * cl.speed
        // spacing stays a fixed fraction of the loop, so the clouds remain
        // evenly spread however long the loop has to be
        const start = (cl.anchorXFrac / CLOUD_WRAP) * cloudLoop
        const baseX = ((start + drift * w) % cloudLoop) - cloudReach
        // clamp into the canvas before sampling the ridge, since the cloud
        // itself can wander slightly past the edges while drifting
        const baseY = ridgeY(Math.max(0, Math.min(w, baseX))) + cl.sink * h

        ctx.save()
        ctx.translate(baseX, baseY)

        ctx.fillStyle = css(mix(cloudCol, skyLowNow, cl.haze))
        fillCloudShape(ctx, cl)

        ctx.restore()
      }
    }

    // house: drawn onto the canvas itself (not a separate DOM layer) so the
    // far grass bands, drawn right after it, naturally overlap its base
    const houseImg = new Image()
    let houseReady = false
    houseImg.onload = () => {
      houseReady = true
    }
    houseImg.src = '/photos/house.svg'

    // the house's size and horizontal extent
    function houseSpan() {
      const drawW = Math.min(200, Math.max(110, w * 0.16)) * k
      const left = (HOUSE_X_PCT / 100) * w - drawW * 0.48
      return { drawW, left, right: left + drawW }
    }

    function drawHouse() {
      if (!houseReady) return
      const { drawW, left } = houseSpan()
      const drawH = drawW * (houseImg.naturalHeight / houseImg.naturalWidth)
      const anchorY = (HOUSE_TOP_PCT / 100) * h
      const top = anchorY - drawH * 0.9
      if (n > 0.01) ctx.filter = `brightness(${1 - 0.6 * n}) saturate(${1 - 0.4 * n})`
      ctx.drawImage(houseImg, left, top, drawW, drawH)
      ctx.filter = 'none'

      // windows light up warm as night falls
      const lit = smooth(0.5, 1, n)
      if (lit < 0.01) return
      ctx.save()
      ctx.translate(left, top)
      ctx.scale(drawW / HOUSE_SVG_W, drawH / HOUSE_SVG_H)
      ctx.shadowColor = `rgba(255,180,90,${lit * 0.9})`
      ctx.shadowBlur = 14 * k
      ctx.fillStyle = `rgba(255,214,140,${lit})`
      for (const win of HOUSE_WINDOWS) {
        ctx.beginPath()
        ctx.moveTo(win[0], win[1])
        for (let i = 2; i < win.length; i += 2) ctx.lineTo(win[i], win[i + 1])
        ctx.closePath()
        ctx.fill()
      }
      ctx.restore()
    }

    // Skyline: one smooth hill rising from lower-left to a high crest on the right
    function ridgeY(x) {
      const xf = Math.max(0, Math.min(1, x / w))
      const rise = 1 - Math.pow(1 - xf, RIDGE_CURVE)
      return h * (RIDGE_LEFT + (RIDGE_RIGHT - RIDGE_LEFT) * rise)
    }

    // d = 0 at the skyline, 1 at the bottom edge. The skyline itself is smooth;
    // a soft swell fades in toward the viewer.
    function groundY(x, d) {
      const ridge = ridgeY(x)
      const xn = x / (h * 2.3)
      const swell = (Math.sin(xn * 5.4 + d * 6.1) * 0.6 + Math.sin(xn * 12.3 - d * 9 + 1.4) * 0.3) * h * 0.03 * d
      return ridge + Math.pow(d, 1.4) * (h * 1.04 - ridge) - swell
    }

    // cached: sky gradient and sun. Only change with n or the canvas size
    function drawSkyBase() {
      ctx.clearRect(0, 0, w, h)
      // deeper overhead, paler toward the horizon - passing through sunset
      // oranges on the way to night
      skyLowNow = tri(SKY_LOW, SKY_LOW_DUSK, SKY_LOW_NIGHT, n)
      const sky = ctx.createLinearGradient(0, 0, 0, h * RIDGE_LEFT)
      sky.addColorStop(0, css(tri(SKY_TOP, SKY_TOP_DUSK, SKY_TOP_NIGHT, n)))
      sky.addColorStop(1, css(skyLowNow))
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, w, h)

      // sun: up in the top-right by day, sinking and turning orange as it
      // sets behind the hill
      const sunFade = 1 - smooth(0.5, 0.8, n)
      if (sunFade > 0.01) {
        const set = Math.min(1, n / 0.55)
        const sr = 22 * k // same size as the moon
        const sx = w * SUN_X
        const sy = lerp(h * SUN_Y, ridgeY(sx) + sr * 1.3, set * set)
        const sunCol = mix(SUN, SUN_DUSK, set)
        const glowR = sr * 5 // how far the sun's glow spreads
        const glow = ctx.createRadialGradient(sx, sy, sr, sx, sy, glowR)
        glow.addColorStop(0, css(sunCol, 0.55 * sunFade))
        glow.addColorStop(0.35, css(sunCol, 0.18 * sunFade))
        glow.addColorStop(1, css(sunCol, 0))
        ctx.fillStyle = glow
        ctx.fillRect(sx - glowR, sy - glowR, glowR * 2, glowR * 2)
        ctx.fillStyle = css(sunCol, sunFade)
        ctx.beginPath()
        ctx.arc(sx, sy, sr, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // per frame, since the stars twinkle: drawn over the cached sky
    function drawNightSky(t) {
      // stars only come out once the sunset is mostly over; the moon starts
      // rising a little earlier, as the sun goes down
      if (n < 0.3) return
      const nightA = smooth(0.45, 1, n)

      // stars, each twinkling on its own slow cycle
      ctx.fillStyle = css(MOON)
      for (const s of stars) {
        const tw = reduceMotion ? 0.8 : 0.55 + 0.45 * Math.sin(t * s.sp + s.ph)
        ctx.globalAlpha = nightA * tw
        ctx.beginPath()
        ctx.arc(s.x * w, s.y * h, s.r * k, 0, Math.PI * 2)
        ctx.fill()
      }

      // moon with a soft halo, up and to the left, away from the house. It
      // rises from behind the hill as the sun sets (and sinks again on the
      // way back to day) - drawn before the hills, so they hide it while low
      const rise = smooth(0.3, 0.95, n)
      const mr = 22 * k
      const mx = w * 0.1
      const my = lerp(ridgeY(mx) + mr * 1.3, h * 0.2, rise)
      const halo = ctx.createRadialGradient(mx, my, mr, mx, my, mr * 2.5)
      halo.addColorStop(0, css(MOON, 0.12))
      halo.addColorStop(1, css(MOON, 0))
      ctx.globalAlpha = smooth(0.3, 0.5, n)
      ctx.fillStyle = halo
      ctx.fillRect(mx - mr * 2.5, my - mr * 2.5, mr * 5, mr * 5)
      ctx.fillStyle = css(MOON)
      ctx.beginPath()
      ctx.arc(mx, my, mr, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = 1
    }

    // one soft glowing speck, shared by the ambient and stirred fireflies
    function drawGlow(x, y, a) {
      const r = 9 * k
      const glow = ctx.createRadialGradient(x, y, 0, x, y, r)
      glow.addColorStop(0, `rgba(240,255,170,${a})`)
      glow.addColorStop(0.25, `rgba(210,240,120,${a * 0.5})`)
      glow.addColorStop(1, 'rgba(210,240,120,0)')
      ctx.fillStyle = glow
      ctx.fillRect(x - r, y - r, r * 2, r * 2)
    }

    // stirred up where the cursor moves through the grass, more the faster
    // it moves: fireflies at night, dandelion seeds by day (and a mix of
    // both through the sunset). Each drifts up and away before fading
    const stirred = []
    let stirBudget = 0
    function stirParticles(dt) {
      if (mouse.inside && !reduceMotion && mouse.y > ridgeY(mouse.x)) {
        stirBudget += Math.hypot(mouse.vx, mouse.vy) * STIR_RATE
        while (stirBudget >= 1) {
          stirBudget -= 1
          if (stirred.length >= STIR_MAX) continue
          const fly = Math.random() < n
          stirred.push({
            fly,
            x: mouse.x + rand(-0.5, 0.5) * RADIUS * k,
            y: mouse.y + rand(-0.2, 0.3) * RADIUS * k,
            // seeds catch the breeze and travel off to the right
            vx: (fly ? rand(-0.02, 0.02) : rand(0.025, 0.06)) * k,
            vy: -(fly ? rand(0.02, 0.05) : rand(0.012, 0.03)) * k,
            age: 0,
            life: fly ? rand(STIR_LIFE[0], STIR_LIFE[1]) : rand(SEED_LIFE[0], SEED_LIFE[1]),
            ph: Math.random() * 6.28,
            r: rand(1.4, 2.4) * k,
          })
        }
      } else {
        stirBudget = 0
      }

      for (let i = stirred.length - 1; i >= 0; i--) {
        const f = stirred[i]
        f.age += dt
        if (f.age >= f.life) {
          stirred.splice(i, 1)
          continue
        }
        f.x += (f.vx + Math.sin(f.age * 0.004 + f.ph) * 0.015 * k) * dt
        f.y += f.vy * dt
        // fades in quickly and out slowly, dimming as its time of day passes
        const life = f.age / f.life
        const env = Math.min(1, life * 6) * (1 - life)
        if (f.fly) {
          const a = n * env
          if (a > 0.02) drawGlow(f.x, f.y, a)
        } else {
          // a small solid white dot, which reads more clearly than fine
          // filaments - fully opaque for most of its life, only fading in
          // over the first tenth and out over the last quarter
          const a = (1 - n) * Math.min(1, life * 10) * Math.min(1, (1 - life) * 4)
          if (a > 0.02) {
            ctx.fillStyle = `rgba(255,255,255,${a})`
            ctx.beginPath()
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
            ctx.fill()
          }
        }
      }
    }

    // fireflies: little glowing specks drifting above the grass, drawn last
    // so they float in front of it
    function drawFireflies(t) {
      if (n < 0.01) return
      for (const f of fireflies) {
        const wander = reduceMotion ? 0 : t * f.sp
        const x = ((f.x + Math.sin(wander + f.ph) * 0.03 + 1) % 1) * w
        const y = groundY(x, f.d) - f.lift * k - Math.sin(wander * 1.7 + f.ph) * 12 * k
        const pulse = reduceMotion ? 0.7 : Math.max(0, Math.sin(t * f.sp * 4 + f.ph))
        const a = n * pulse
        if (a < 0.02) continue
        drawGlow(x, y, a)
      }
    }

    // the hill fill itself, with its topmost edge following the ridge line
    // exactly - drawn over the house so only the part above the ridge (the
    // roof poking over the crest) stays visible, same as a house standing
    // just behind a hill
    function drawGroundFill() {
      const steps = 20
      for (let s = 0; s <= steps; s++) {
        const d = s / steps
        ctx.fillStyle = css(mix(mix(GROUND_FAR, GROUND_FAR_NIGHT, n), mix(GROUND_NEAR, GROUND_NEAR_NIGHT, n), d))
        ctx.beginPath()
        ctx.moveTo(0, h)
        for (let x = 0; x <= w + 6; x += 6) ctx.lineTo(x, groundY(x, d) - 1)
        ctx.lineTo(w + 6, h)
        ctx.closePath()
        ctx.fill()
      }
    }

    function buildField() {
      buckets = Array.from({ length: BANDS }, () => GRASS.map(() => []))
      flowerBuckets = Array.from({ length: BANDS }, () => FLOWER.map(() => []))
      const avgTop = h * ((RIDGE_LEFT + RIDGE_RIGHT) / 2)
      const count = Math.min(MAX_BLADES, Math.max(1200, Math.round((w * (h - avgTop)) / (DENSITY * k * k))))

      // tallest stretch of ground (at the high right-hand crest)
      const groundMax = h * 1.04 - Math.min(ridgeY(0), ridgeY(w))
      for (let i = 0; i < count; i++) {
        // the same number of blades per patch of screen everywhere, so every
        // layer of grass is equally dense: groundY spreads depth d over the
        // screen as d^1.4, so far rows are squeezed into a thin strip near
        // the ridge. Picking d as random^(1 / 1.4) undoes that squeeze
        const d = Math.pow(Math.random(), 1 / 1.4)
        // thin out the closest layer (the front third), where the blades are
        // tallest and would otherwise crowd the bottom of the scene
        if (d > 2 / 3 && Math.random() < NEAR_THIN) continue
        // the ridge sits lower on the left, so there's less ground there:
        // pick x in proportion to how tall the ground is at that point, or
        // the left side ends up far more crowded than the right
        let x
        do x = rand(-0.02, 1.02) * w
        while (Math.random() * groundMax > h * 1.04 - ridgeY(x))
        const y = groundY(x, d) + rand(0, 3)
        const band = Math.min(BANDS - 1, (d * BANDS) | 0)
        // size falls off with distance: shorter blades along the far ridge,
        // tall ones up close, for a sense of depth
        const len = (8 + 50 * Math.pow(d, 1.5)) * k * rand(0.6, 1.25)
        const stem = { x, y, d, b: 0, ph: Math.random() * 6.28 }

        if (Math.random() < FLOWER_CHANCE) {
          const fc = (Math.random() * FLOWER.length) | 0
          const fr = (1.4 + 4.4 * Math.pow(d, 1.6)) * k
          flowerBuckets[band][fc].push({ ...stem, len: len * 0.72, r: fr, shape: makeFlowerBlob(fr) })
          continue
        }

        // atmospheric perspective in bands: the nearest third of the field
        // is the darkest colour, getting lighter with distance. The jitter
        // lets the bands bleed into each other a little where they meet
        const c = Math.min(GRASS.length - 1, Math.max(0, ((1 - d + rand(-GRASS_MINGLE, GRASS_MINGLE)) * GRASS.length) | 0))
        buckets[band][c].push({ ...stem, len })
      }
    }

    // static layers, cached into offscreen canvases: the sky (gradient + sun)
    // behind the clouds, and the hill (house + ground fill) in front of
    // them. Both only change while the day/night fade runs, on resize, or
    // once the house image loads - every other frame they're one drawImage
    // each instead of the full-canvas gradients and 21 stacked hill fills
    function makeLayer() {
      const c = document.createElement('canvas')
      return { canvas: c, ctx: c.getContext('2d'), key: '' }
    }
    const skyLayer = makeLayer()
    const hillLayer = makeLayer()

    function sizeLayer(layer) {
      layer.canvas.width = canvas.width
      layer.canvas.height = canvas.height
      layer.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      layer.key = ''
    }

    function paintLayer(layer, key, paint) {
      if (layer.key !== key) {
        ctx = layer.ctx
        ctx.clearRect(0, 0, w, h)
        paint()
        ctx = screenCtx
        layer.key = key
      }
      ctx.drawImage(layer.canvas, 0, 0, w, h)
    }

    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1)
      w = field.clientWidth
      h = field.clientHeight
      if (w < 2 || h < 2) return
      k = Math.max(0.55, Math.min(2.2, h / 480))
      U = h * 2.3
      canvas.width = Math.ceil(w * dpr)
      canvas.height = Math.ceil(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      sizeLayer(skyLayer)
      sizeLayer(hillLayer)
      buildField()
      buildClouds()
    }

    function windAt(x, d, t, ph) {
      if (reduceMotion) return 0
      const xn = x / U
      const base = Math.sin(xn * 8 + t * 0.0016 + d * 3) * 0.18 + Math.sin(xn * 21 - t * 0.003 + ph) * 0.06
      const span = w / U + 0.8
      const front = ((t * 0.00006) % span) - 0.4
      const gust = Math.exp(-Math.pow((xn - front) * 5, 2)) * 0.45
      return (base + gust + 0.12) * WIND
    }

    function cursorPush(x, y) {
      if (!mouse.inside) return 0
      const dx = x - mouse.x,
        dy = y - mouse.y
      const dist = Math.hypot(dx, dy)
      const reach = RADIUS * k
      if (dist > reach) return 0
      const f = Math.pow(1 - dist / reach, 2)
      return (Math.sign(dx) || 1) * f * PUSH + mouse.vx * 0.035 * f
    }

    let rafId = 0
    let lastT = 0
    function frame(t) {
      if (!w || !h) {
        rafId = requestAnimationFrame(frame)
        return
      }
      // dt capped so a backgrounded tab doesn't jump everything on return
      const dt = Math.min(50, lastT ? t - lastT : 16)
      lastT = t
      // steady pace rather than an ease-out, so the sunset in the middle
      // gets its fair share of the fade instead of flashing past
      const nightTarget = nightTargetRef.current
      if (reduceMotion) nightRaw = nightTarget
      else {
        const step = dt / NIGHT_FADE_MS
        nightRaw += Math.max(-step, Math.min(step, nightTarget - nightRaw))
      }
      n = smooth(0, 1, nightRaw)
      const grassCol = GRASS.map((c, i) => css(mix(c, GRASS_NIGHT[i], n)))
      const flowerCol = FLOWER.map((c, i) => css(mix(c, FLOWER_NIGHT[i], n)))
      ctx.strokeStyle = css(mix(STEM, STEM_NIGHT, n))
      ctx.lineCap = 'round'

      ctx.clearRect(0, 0, w, h)
      paintLayer(skyLayer, String(n), drawSkyBase)
      drawNightSky(t)
      drawClouds(t)
      paintLayer(hillLayer, `${n}|${houseReady}`, () => {
        drawHouse()
        drawGroundFill()
      })
      for (let b = 0; b < BANDS; b++) {
        // each blade is a thin boat / leaf shape: pointed at the root,
        // swelling out through the middle, pointed again at the tip, with
        // both edges following the same bent curve
        const hw = bandWidth[b] * k * BLADE_WIDTH * 0.5
        for (let c = 0; c < GRASS.length; c++) {
          const list = buckets[b][c]
          if (!list.length) continue
          ctx.fillStyle = grassCol[c]
          ctx.beginPath()
          for (const s of list) {
            const target = windAt(s.x, s.d, t, s.ph) + cursorPush(s.x, s.y - s.len * 0.5)
            s.b += (target - s.b) * 0.12
            const bend = Math.max(-1.2, Math.min(1.2, s.b))
            const bx = bend * s.len
            const cx = s.x + bx * 0.35
            const cy = s.y - s.len * 0.55
            const tipX = s.x + bx
            const tipY = s.y - s.len * (1 - 0.3 * Math.abs(bend))
            // push the curve's control point out to either side, across the
            // blade (perpendicular to root -> tip); a quadratic only reaches
            // half its control's offset, hence the 2 * hw
            const dx = tipX - s.x
            const dy = tipY - s.y
            const inv = (2 * hw) / (Math.hypot(dx, dy) || 1)
            const nx = -dy * inv
            const ny = dx * inv
            ctx.moveTo(s.x, s.y)
            ctx.quadraticCurveTo(cx + nx, cy + ny, tipX, tipY)
            ctx.quadraticCurveTo(cx - nx, cy - ny, s.x, s.y)
          }
          ctx.fill()
        }

        // flowers: a thin, even stem bent the same way as the grass, with a
        // solid round bloom drawn at its tip
        ctx.lineWidth = (0.5 + 0.9 * ((b + 0.5) / BANDS)) * k
        for (let c = 0; c < FLOWER.length; c++) {
          const list = flowerBuckets[b][c]
          if (!list.length) continue
          ctx.fillStyle = flowerCol[c]
          for (const s of list) {
            const target = windAt(s.x, s.d, t, s.ph) + cursorPush(s.x, s.y - s.len * 0.5)
            s.b += (target - s.b) * 0.12
            const bend = Math.max(-1.2, Math.min(1.2, s.b))
            const bx = bend * s.len
            const tipX = s.x + bx
            const tipY = s.y - s.len * (1 - 0.3 * Math.abs(bend))
            ctx.beginPath()
            ctx.moveTo(s.x, s.y)
            ctx.quadraticCurveTo(s.x + bx * 0.35, s.y - s.len * 0.55, tipX, tipY)
            ctx.stroke()
            ctx.save()
            ctx.translate(tipX, tipY)
            ctx.fill(s.shape)
            ctx.restore()
          }
        }
      }

      drawFireflies(t)
      stirParticles(dt)

      mouse.vx *= 0.85
      mouse.vy *= 0.85

      rafId = requestAnimationFrame(frame)
    }

    function handleMove(e) {
      const rect = field.getBoundingClientRect()
      const x = e.clientX - rect.left,
        y = e.clientY - rect.top
      if (mouse.inside) {
        mouse.vx = x - mouse.x
        mouse.vy = y - mouse.y
      }
      mouse.x = x
      mouse.y = y
      mouse.inside = true
    }
    function handleLeave() {
      mouse.inside = false
    }

    field.addEventListener('pointermove', handleMove)
    field.addEventListener('pointerleave', handleLeave)

    let resizeTimer
    const scheduleResize = () => {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(resize, 80)
    }
    window.addEventListener('resize', scheduleResize)
    const ro = 'ResizeObserver' in window ? new ResizeObserver(scheduleResize) : null
    ro?.observe(field)

    // pause entirely while the hero is scrolled out of view (the browser
    // already pauses it for background tabs)
    function start() {
      if (rafId) return
      lastT = 0
      rafId = requestAnimationFrame(frame)
    }
    function stop() {
      cancelAnimationFrame(rafId)
      rafId = 0
    }
    const io =
      'IntersectionObserver' in window
        ? new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()))
        : null
    io?.observe(field)

    resize()
    start()

    return () => {
      io?.disconnect()
      field.removeEventListener('pointermove', handleMove)
      field.removeEventListener('pointerleave', handleLeave)
      window.removeEventListener('resize', scheduleResize)
      ro?.disconnect()
      stop()
    }
  }, [])

  return (
    <div className="hero-scene" ref={fieldRef}>
      <canvas className="hero-scene__canvas" ref={canvasRef} aria-hidden="true" />
      <button
        type="button"
        role="switch"
        aria-checked={night}
        aria-label="Night time"
        className={`hero-scene__switch${night ? ' is-night' : ''}`}
        onClick={() => setNight((v) => !v)}
      >
        <span className="hero-scene__knob">
          <svg className="hero-scene__icon hero-scene__icon--sun" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="4.5" />
            <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" />
          </svg>
          <svg className="hero-scene__icon hero-scene__icon--moon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
          </svg>
        </span>
      </button>
    </div>
  )
}
