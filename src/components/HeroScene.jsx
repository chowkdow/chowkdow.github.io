import { useEffect, useRef, useState } from 'react'
import { CLOUD_DEFS, buildCloudShape, cloudSize, fillCloudShape, randomSeed } from '../cloudShape.js'
import './HeroScene.css'

// ---------- tunables ----------
const RIDGE_LEFT = 0.75 // skyline height at the left edge, from the top
const RIDGE_RIGHT = 0.54 // skyline height at the right edge, from the top
const RIDGE_CURVE = 1.5 // >1 = steeper on the left, flattening toward the crest
const RIDGE_BEYOND = 0.08 // how far the crest rolls back down past the right edge, seen while panning
// the ground's ends and underside. As set, it runs off both sides of the
// walk and down past the bottom edge, so it fills the bottom of the scene.
// For a floating island instead: ends [0.03, 2.07], bottom 0.74, sag 0.1,
// lumps 0.025 (and RIDGE_LEFT 0.6, RIDGE_RIGHT 0.42 to lift it up)
const GROUND_ENDS = [-1, 3] // where it starts and ends along the world, in hero-widths
const GROUND_END_ROUND = 1.2 // how far in each end curves round, as a multiple of half the ground's thickness there
const GROUND_BOTTOM = 1.04 // the underside's height near the ends, from the top, as a fraction of the height
const GROUND_SAG = 0 // how much further down it hangs in the middle
const GROUND_LUMPS = 0 // how bumpy it is
// false: no sky gradient or clouds, so the ground (with the sun or moon
// above it) sits straight on the page
const SHOW_SKY = true
// About Me (panel): over which parts of the walk (0 to 1) the scene shrinks
// over to the left half, and then the name comes in beside it - the second
// only once the first's done
const NAME_SHRINK = [0.15, 0.6]
const NAME_IN = [0.62, 0.85]
// play (the About Me page): how long the whole sequence takes to play out
// by itself - curl in, shrink over, name in
const PLAY_MS = 2600
// where each of the panel's lines' numbers sits on the shrunk scene, in
// vw across and vh down the screen (the scene's then the left half, below
// the white band) - up in the sky, clear of the hill
const LINE_NUMBER_AT = [
  { x: 16, y: 22 },
  { x: 34, y: 34 },
  { x: 24, y: 48 },
]
// the grass's soft focus, built up in steps toward the viewer so there's no
// hard jump between sharp and blurred: from band `from` on, blurred `blur` px
// (bands before the first step stay with the hill). Each step is another
// canvas to draw and blur every frame, so they're kept to a few. Empty for
// none, all the grass sharp on the hill's canvas - e.g. to bring it back:
//   { from: 2, blur: 0.6 }, { from: 4, blur: 1.2 }, { from: 5, blur: 1.8 }
const DREAM_FRONT = []
const DREAM_SKY_BLUR = 0 // how blurred the sky is (sun, moon, stars, clouds), px - 0 for none
// the resolution the blurred canvases are drawn at, as a fraction of full
const DREAM_RES_BACK = DREAM_SKY_BLUR >= 3 ? 0.4 : 1 // (full when the blur is too light to hide a lower one)
const DREAM_RES_FRONT = 0.6
// the walk: the scene pans left a little, as if taking a few steps along the
// hill (by scrolling the page with pageScroll, or by itself with play)
const PAN = 0.4 // how far the scene pans over the whole scroll, in hero-widths
const PAN_SCROLL = 850 // px of scrolling it takes to pan all the way
const PAN_EASE = 0.12 // how quickly the pan catches up with the scrolling (1 = instantly)
const PAGE_PAN_EASE = 0.3 // the same with pageScroll, where the page's own scrolling is already smooth
const NIGHT_FADE_MS = 1800 // toggle: how long the switch takes to fade day <-> night, passing through sunset
const PAGE_PAN_HOLD = 0.15 // pageScroll: the last share of the walk's scrolling just holds the finished scene, before the page moves on
// the tall scene (unless pageScroll) starts out filling the whole page, and
// curls in to the card (see --curl in HeroScene.css) before the walk begins
const CURL_SCROLL = 350 // px of scrolling the curl takes
const CLOUD_PARALLAX = 0.35 // clouds are further away, so they pan slower than the hill
const CLOUD_SIZE = 1.8 // scales every cloud up from its size in cloudShape.js
const DENSITY = 56 // lower = more blades
const MAX_BLADES = 4200 // cap on wide screens, where DENSITY alone would keep adding more
const NEAR_THIN = 0.4 // fraction of blades dropped from the closest layer (0 = as dense as the rest)
const WIND = 1 // ambient breeze strength
const RADIUS = 150 // cursor reach, px
const PUSH = 1.6 // how hard the cursor parts the grass
const BANDS = 6 // depth bands, far to near
const CARD_H = 420 // the tall scene's things are sized as if it were this tall, rather than growing with the screen
// grainy, sprayed edges, like a textured airbrush
const CLOUD_SPRAY = 9 // how wide the clouds' speckled edges are, in px
const HILL_SPRAY = 4 // how far the ground's edge speckles in from its outline, roughly, in px
const PATH_SPRAY = 4 // how wide the path's speckled edges are, in px
const SUN_SPRAY = 4 // how wide the sun's speckled edge is, in px
const SUN_R = 22 // sun (and moon) radius, before scaling
const SUN_GLOW = false // the soft glow spreading round the sun
// the sun (by day) and moon (by night) - off for just the sky's colours
// changing as you scroll, with the stars coming out
const SHOW_SUN_MOON = false
// a few huge blades right at the bottom edge, as if just in front of the
// camera: a clump at each side, framing the scene. x is across the scene
// and len is how tall each stands, both as fractions of the scene; width
// is in px at its widest; lean is its resting tilt (+ leans right); c picks
// its green (NEAR_GREEN, darkest first - darker than the field, being so
// close they're nearly silhouettes)
const NEAR_BLADES = [
  { x: 0.0, len: 0.4, width: 30, lean: 0.24, c: 1 },
  { x: 0.018, len: 0.53, width: 38, lean: 0.08, c: 0 },
  { x: 0.045, len: 0.35, width: 28, lean: 0.34, c: 2 },
  { x: 0.03, len: 0.26, width: 24, lean: -0.22, c: 1 },
  { x: 0.075, len: 0.24, width: 22, lean: 0.42, c: 0 },
  { x: 0.9, len: 0.27, width: 24, lean: -0.4, c: 0 },
  { x: 0.93, len: 0.48, width: 36, lean: -0.1, c: 1 },
  { x: 0.955, len: 0.37, width: 30, lean: 0.16, c: 0 },
  { x: 0.975, len: 0.24, width: 24, lean: -0.3, c: 2 },
  { x: 1.0, len: 0.42, width: 32, lean: -0.2, c: 1 },
]
// and a few smaller flowers up close among the clumps, each on its stem: x
// and len (its stem's height) as fractions of the scene, r its bloom's
// radius in px, lean its resting tilt. Several small ones, spread out, so
// no one of them pulls the eye
const NEAR_FLOWERS = [
  { x: 0.05, len: 0.2, r: 17, lean: 0.3 },
  { x: 0.92, len: 0.27, r: 20, lean: -0.32 },
  { x: 0.97, len: 0.17, r: 15, lean: 0.18 },
]
const NEAR_FLOWER_SHADE = 0.15 // how far their yellow is toned down toward the dark green (0 = full bright)
const NEAR_BLUR = 4 // px: they're so close they're out of focus
const NEAR_GREEN_HEX = ['#1f4d2a', '#2a6236', '#357340']
const NEAR_GREEN_NIGHT_HEX = ['#0f2119', '#142a1f', '#1a3326']
const BLADE_WIDTH = 1.8 // how wide each blade is at its widest (middle), relative to the old line thickness

// grass colours, nearest (darkest) to furthest (lightest)
const GRASS_HEX = ['#31763e', '#4f9d48', '#7abd5a']
const FLOWER_HEX = ['#eecf3a', '#f4da5c', '#e7c32f']
const FLOWER_CENTER_HEX = '#f2c14e' // the middle of the little five-petalled flowers
const FLOWER_CENTER_NIGHT_HEX = '#86702f'
// flowers grow in drifts, like dabs of paint scattered across the hill,
// with a few lone ones in between
const FLOWER_PATCHES = 12 // drifts per hero-width of hill
const FLOWER_SINGLES = 0.02 // fraction of field spots that get a lone flower
const GROUND_FAR_HEX = '#7cbe5a' // soft minty green in the distance
const GROUND_NEAR_HEX = '#3c8444'
// day sky: deeper blue overhead fading to a paler blue at the horizon
const SKY_TOP_HEX = '#2460b7'
const SKY_LOW_HEX = '#4393da'
const CLOUD_HEX = '#fbf8f0'

// night palette: each day colour above has a night twin at the same index,
// and the scene blends between the two as night falls
const GRASS_MINGLE = 0.08 // how much neighbouring grass colours blend where their bands meet (0 = hard edges)
const GRASS_NIGHT_HEX = ['#1a3528', '#25452f', '#33573a']
const FLOWER_NIGHT_HEX = ['#9c8a35', '#a59545', '#8f7d2c'] // still yellow at night, just dimmed (the same flowers, in the dark)
const GROUND_FAR_NIGHT_HEX = '#2c4640'
const GROUND_NEAR_NIGHT_HEX = '#1e3528'
// a pale dirt path winding up the hill and along it
const PATH_HEX = '#f0e4c6'
const PATH_NIGHT_HEX = '#3d4652'
const PATH_NEAR = 0.95 // depth (groundY's d) where the path comes in at the left edge
const PATH_FAR = 0.17 // depth it settles at along the hill, just in front of the house
const PATH_WIDTH = 0.045 // how wide it is, in d
const PATH_NEAR_WIDEN = 1.4 // extra width in the foreground, where it comes in at the bottom (0 = none)
const PATH_STRAYS = 0.06 // fraction of grass blades left growing on the path
// the night sky's one flat navy, top to bottom (no gradient)
const SKY_TOP_NIGHT_HEX = '#16214a'
const SKY_LOW_NIGHT_HEX = SKY_TOP_NIGHT_HEX
const CLOUD_NIGHT_HEX = '#4b5679'
const MOON_HEX = '#fff6d8'
const STAR_COUNT = 40
const FIREFLY_COUNT = 22
// stirred fireflies: brushing through the grass at night kicks up extra
// fireflies that rise out of it and fade away (dandelion seeds by day)
const STIR_MAX = 60 // most stirred fireflies/seeds alive at once
const STIR_RATE = 0.012 // higher = more per swipe through the grass
const STIR_LIFE = [1400, 2800] // how long each firefly lasts, ms

// sun: sits up in the top-right by day, then sinks behind the hill as night
// falls
const SUN_HEX = '#ffe78f'
const SUN_DUSK_HEX = '#ff9d5c'
const SUN_X = 0.9 // across, as a fraction of width - mirroring the moon on the left
const SUN_Y = 0.2 // daytime height of its centre, from the top, as a fraction of height - level with the moon

// dandelion seeds: the daytime twin of the stirred fireflies - brushing
// through the grass sends little white specks floating up and off with the breeze
const SEED_LIFE = [2600, 4600] // how long each one lasts, ms

// the house.svg's size, and its two front windows (lit at night), as
// polygons in its own coordinate space
const HOUSE_SVG_W = 242
const HOUSE_SVG_H = 184
const HOUSE_WINDOWS = [
  [42.5, 134.271, 67.5, 130.516, 67.5, 161.527, 42.5, 165.007],
  [89.5, 127.212, 114, 123.533, 114, 155.055, 89.5, 158.465],
]

// clouds drift around one shared loop, evenly spaced - the list of clouds
// themselves (sizes, spacing, seeds) lives in cloudShape.js as CLOUD_DEFS
const CLOUD_WRAP = 1.35 // minimum width of the repeating loop, in canvas-widths
const MOON_RISE = 0.5 // how far up the sky the moon climbs (1 = right up near the top)
const CLOUD_DRIFT = 0.00002 // how fast clouds drift, in canvas-widths per ms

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
// day -> night, eased in and out: straight from one to the other, with no
// sunset colours on the way - the sky and clouds only ever darken, so
// there's no flash of brighter colour mid-change
const fade = (day, night, t) => mix(day, night, t * t * (3 - 2 * t))

function addEllipse(path, x, y, rx, ry, rot) {
  // moveTo first, so the path doesn't draw a line over from the last one
  path.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot))
  path.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2)
}

// each flower's bloom, baked once rather than recomputed every frame, with
// no stem - just the flower itself floating among the grass, like a dab of
// paint. Either a little five-petalled flower (which gets a yellow middle)
// or a soft clump of tiny blossoms
function makeBloom(r) {
  const shape = new Path2D()
  if (Math.random() < 0.45) {
    const turn = rand(0, Math.PI * 2)
    for (let p = 0; p < 5; p++) {
      const a = turn + (p * Math.PI * 2) / 5
      // squashed a little vertically, since we see it from the side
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
const PATH = hex(PATH_HEX)
const PATH_NIGHT = hex(PATH_NIGHT_HEX)

const SKY_TOP_NIGHT = hex(SKY_TOP_NIGHT_HEX)
const SKY_LOW_NIGHT = hex(SKY_LOW_NIGHT_HEX)
const CLOUD_NIGHT = hex(CLOUD_NIGHT_HEX)
const MOON = hex(MOON_HEX)
const SUN = hex(SUN_HEX)
const SUN_DUSK = hex(SUN_DUSK_HEX)
const FLOWER_CENTER = hex(FLOWER_CENTER_HEX)
const FLOWER_CENTER_NIGHT = hex(FLOWER_CENTER_NIGHT_HEX)

// house: positioned on the ridge line itself, using the same curve the
// ground is drawn with so its base always sits right on the hill crest
const HOUSE_X_PCT = 68 // % across, matching the reference screenshot
const HOUSE_SHOW = 0.82 // how much of the house's height stands above the ridge; the rest is hidden in the grass
const houseRise = 1 - Math.pow(1 - HOUSE_X_PCT / 100, RIDGE_CURVE)
const HOUSE_TOP_PCT = (RIDGE_LEFT + (RIDGE_RIGHT - RIDGE_LEFT) * houseRise) * 100

const bandWidth = []
for (let b = 0; b < BANDS; b++) {
  const depth = (b + 0.5) / BANDS
  bandWidth[b] = 0.4 + 2.4 * Math.pow(depth, 1.3)
}

// tall: filling the screen (less the white bands round it - see
// HeroScene.css), and able to curl in to a card.
// pageScroll: the scene starts as the card (no curling in), the screen's
// height, and the page scrolls as normal: how far down it is walks the scene
// along the hill over the first PAN_SCROLL px (unless split or toggle).
// scrollNight: day turns to night as the scene walks along the hill (with
// pageScroll, over the first scrolling), sunset on the way.
// split (with pageScroll): no walk along the hill - the page around it does
// the moving (see /preview/split) - but day still turns to night, spread
// over the whole page's scrolling.
// toggle (with pageScroll): no walk along the hill either - the scene just
// scrolls away up the page - and a day/night switch instead, fading
// through sunset (NIGHT_FADE_MS).
// play: the whole sequence - curl in, walk, shrink over, name in - plays out
// by itself as soon as it's on the page (the About Me page).
// panel: { title, lines } - the name and the lines about me that come in
// beside the shrunk scene, with play, each line picked by hovering its
// number on the scene
export default function HeroScene({ tall = false, panel = null, pageScroll = false, scrollNight = false, play = false, split = false, toggle = false }) {
  const fieldRef = useRef(null)
  const aboutRef = useRef(null)
  const canvasRef = useRef(null)
  const backRef = useRef(null)
  const gridRef = useRef(null)
  const frontRefs = useRef([])
  const nearRef = useRef(null)
  // toggle: the day/night switch. The draw loop is set up once, so it reads
  // the switch through a ref. Night is the whole site's dark mode too: it
  // starts from the site's current theme (remembered between visits, and
  // set on <html> before the page draws - see index.html), and flipping it
  // flips the site
  const [night, setNight] = useState(() => toggle && document.documentElement.dataset.theme === 'dark')
  const nightTargetRef = useRef(night ? 1 : 0)
  useEffect(() => {
    nightTargetRef.current = night ? 1 : 0
    if (!toggle) return
    document.documentElement.dataset.theme = night ? 'dark' : 'light'
    try {
      localStorage.setItem('theme', night ? 'dark' : 'light')
    } catch {
      // (private browsing etc - it just won't be remembered)
    }
  }, [night, toggle])
  // which of the panel's lines is showing under the name,
  // picked by hovering its number on the scene
  const [activeLine, setActiveLine] = useState(0)
  const numbersRef = useRef(null)
  useEffect(() => {
    const field = fieldRef.current
    const canvas = canvasRef.current
    const screenCtx = canvas.getContext('2d')
    // the sky and the nearest grass go on canvases of their own, behind and
    // in front of this one, so each can be blurred by a different amount,
    // like a camera's depth of field: the clouds, sun and moon on the back
    // one, the blue behind them on a sharp one of its own
    const backCtx = backRef.current.getContext('2d')
    // one front canvas per step of DREAM_FRONT, nearest last
    const frontCtxs = frontRefs.current.map((c) => c.getContext('2d'))
    const gridCtx = gridRef.current.getContext('2d')
    // the huge blades in front of the camera, on a blurred canvas of their own
    const nearCtx = nearRef.current.getContext('2d')
    const allCtx = [gridCtx, backCtx, screenCtx, ...frontCtxs, nearCtx]
    // the blurred canvases are drawn at a fraction of full resolution: the
    // blur hides it, and it saves most of the work of drawing and blurring
    // them every frame
    const resOf = (c) => (c === screenCtx || c === gridCtx ? 1 : c === backCtx ? DREAM_RES_BACK : DREAM_RES_FRONT)
    // (nearCtx is drawn at DREAM_RES_FRONT too: the blur hides it)
    // every draw function paints into `ctx`; it normally points at one of
    // the on-screen canvases, and is pointed at a cache layer while that
    // layer is being re-rendered (see paintLayer)
    let ctx = screenCtx
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // scaleH: the height things are sized from (see resize)
    let scaleH = 0
    let w = 0,
      h = 0,
      dpr = 1,
      k = 1,
      U = 1
    let buckets = []
    let flowerBuckets = []
    const mouse = { x: -9999, y: -9999, vx: 0, vy: 0, inside: false }
    // the hill, house and grass live in "world" coordinates, which run past
    // the right edge; pan is how far the view has moved along them, in px.
    // The sky, sun, moon, stars and fireflies stay put on screen.
    // panTarget is where the scrolling has asked to be (0 to 1); panNow
    // eases toward it, so the scene glides instead of jumping
    let pan = 0
    let panTarget = 0
    let panNow = 0
    // the tall scene's curl into its card, eased the same way: 0 = filling
    // the page, 1 = the rounded card. Only the tall scene curls
    let curlTarget = tall && !pageScroll ? 0 : 1
    let curlNow = curlTarget
    let curlShown = -1
    // n: how far into the night it is (0 = day, 1 = night), which everything
    // draws from (scrollNight sets it from the walk)
    let n = 0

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
    function buildClouds() {
      clouds = CLOUD_DEFS.map((def, i) => {
        const [baseW, baseH] = cloudSize(def, w, scaleH)
        const cloudW = baseW * CLOUD_SIZE
        const cloudH = baseH * CLOUD_SIZE
        // pixel offsets relative to the cloud's own anchor point, baked
        // here since w/h only change on resize
        const shape = buildCloudShape(cloudW, cloudH, cloudSeeds[i])
        return {
          ...shape,
          sprite: makeCloudSprite(shape, cloudH),
          tint: null,
          tintKey: '',
          anchorXFrac: def.xFrac,
          sink: def.sink,
          speed: def.speed,
        }
      })
      cloudReach = Math.max(...clouds.map((cl) => cl.reach)) + 2
      cloudLoop = Math.max(CLOUD_WRAP * w, w + cloudReach * 2)
    }

    // a white sw x sh sprite of whatever `paint` draws, its edge dissolved
    // into speckles like a grainy airbrush: the shape is drawn small and
    // scaled back up, which softens its edge into a gradient `spray` px wide,
    // then every pixel along that gradient is kept or dropped at random -
    // more likely dropped the fainter it was. Sprites are at 1 css px per
    // pixel, so the speckles stay chunky enough to read as grain
    function sprayMask(sw, sh, spray, paint) {
      const small = document.createElement('canvas')
      small.width = Math.ceil(sw / spray)
      small.height = Math.ceil(sh / spray)
      const sc = small.getContext('2d')
      sc.scale(1 / spray, 1 / spray)
      sc.fillStyle = '#ffffff'
      paint(sc)

      const canvas = document.createElement('canvas')
      canvas.width = sw
      canvas.height = sh
      const c = canvas.getContext('2d')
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
      return canvas
    }

    // each cloud baked once into a sprayed sprite, anchored like its shape
    // Baked at the screen's own pixel density, so it's drawn 1:1 and never
    // stretched (which smears the speckles), and can glide smoothly by
    // fractions of a pixel
    function makeCloudSprite(shape, cloudH) {
      const pad = CLOUD_SPRAY * 3
      const left = -shape.reach - pad
      const top = -cloudH * 2 - pad
      const sw = Math.ceil(shape.reach * 2 + pad * 2)
      const sh = Math.ceil(cloudH * 2.4 + pad * 2)
      const canvas = sprayMask(Math.ceil(sw * dpr), Math.ceil(sh * dpr), CLOUD_SPRAY * dpr, (sc) => {
        sc.scale(dpr, dpr)
        sc.translate(-left, -top)
        fillCloudShape(sc, shape)
      })
      return { canvas, left, top, w: canvas.width / dpr, h: canvas.height / dpr }
    }

    // the sun's disc, sprayed the same way. The moon is the same size, so
    // it reuses this disc, recoloured and kept on its own holder
    let sun = null
    const moon = { tint: null, tintKey: '' }
    function makeSunSprite() {
      const r = SUN_R * k
      const size = Math.ceil((r + SUN_SPRAY * 3) * 2)
      const canvas = sprayMask(size, size, SUN_SPRAY, (sc) => {
        sc.beginPath()
        sc.arc(size / 2, size / 2, r, 0, Math.PI * 2)
        sc.fill()
      })
      sun = { canvas, half: size / 2, tint: null, tintKey: '' }
      moon.tintKey = '' // the disc changed size, so the moon's copy is redone too
    }

    // a white speckle mask recoloured, for the time of day; kept on its holder and only redone when that colour changes,
    // i.e. during the day/night fade
    function tinted(holder, mask, color) {
      if (holder.tintKey !== color) {
        const t = holder.tint ?? document.createElement('canvas')
        t.width = mask.width
        t.height = mask.height
        const c = t.getContext('2d')
        c.drawImage(mask, 0, 0)
        c.globalCompositeOperation = 'source-in'
        c.fillStyle = color
        c.fillRect(0, 0, t.width, t.height)
        holder.tint = t
        holder.tintKey = color
      }
      return holder.tint
    }

    // the ground's outline, sprayed like the clouds' edges: a speckled mask
    // of the whole mound (skyline and rounded ends), baked once per resize in
    // world coordinates, that the ground is cut down to. The outline is
    // painted small and blown back up, so it comes out soft all the way
    // round, steep ends included; just inside it each pixel is kept or
    // dropped at random, kept more often the further in it is
    let hillSpray = null
    function makeHillSpray() {
      const f = HILL_SPRAY * 3 // how much smaller it's painted, which sets how soft (so how grainy) the edge is
      const x0 = -f * 2
      const W = Math.ceil((1 + PAN) * w + f * 4)
      let minY = Infinity
      let maxY = -Infinity
      for (let x = x0; x <= x0 + W; x += 2) {
        minY = Math.min(minY, ridgeY(x))
        maxY = Math.max(maxY, floorY(x))
      }
      const y0 = Math.floor(minY - f * 2)
      const H = Math.ceil(maxY + f * 2 - y0)

      const small = document.createElement('canvas')
      small.width = Math.ceil(W / f) + 1
      small.height = Math.ceil(H / f) + 1
      const sc = small.getContext('2d')
      sc.scale(1 / f, 1 / f)
      sc.translate(-x0, -y0)
      sc.fillStyle = '#ffffff'
      // along the top edge, then back along the underside
      sc.beginPath()
      for (let x = x0; x <= x0 + W; x += 2) sc.lineTo(x, ridgeY(x))
      for (let x = x0 + W; x >= x0; x -= 2) sc.lineTo(x, floorY(x))
      sc.closePath()
      sc.fill()

      const mask = document.createElement('canvas')
      mask.width = W
      mask.height = H
      const c = mask.getContext('2d')
      c.imageSmoothingQuality = 'high'
      c.drawImage(small, 0, 0, small.width * f, small.height * f)
      const img = c.getImageData(0, 0, W, H)
      const d = img.data
      for (let i = 0; i < d.length; i += 4) {
        // the outline is where the soft edge is half way, so only specks
        // inside it are kept: the ground never spills past its own fill
        const keep = Math.random() < smooth(0.5, 0.97, d[i + 3] / 255)
        d[i] = d[i + 1] = d[i + 2] = 255
        d[i + 3] = keep ? 255 : 0
      }
      c.putImageData(img, 0, 0)
      hillSpray = { mask, x0, y0 }
    }

    function drawClouds(t) {
      const cloudCol = css(fade(CLOUD, CLOUD_NIGHT, n))
      for (const cl of clouds) {
        const drift = reduceMotion ? 0 : t * CLOUD_DRIFT * cl.speed
        // spacing stays a fixed fraction of the loop, so the clouds remain
        // evenly spread however long the loop has to be
        const start = (cl.anchorXFrac / CLOUD_WRAP) * cloudLoop
        const pos = (start + drift * w - pan * CLOUD_PARALLAX) % cloudLoop
        const baseX = ((pos + cloudLoop) % cloudLoop) - cloudReach
        // clamp into the canvas before sampling the ridge, since the cloud
        // itself can wander slightly past the edges while drifting
        const baseY = hillY(Math.max(0, Math.min(w, baseX)) + pan) + cl.sink * h

        const tint = tinted(cl, cl.sprite.canvas, cloudCol)
        ctx.drawImage(tint, baseX + cl.sprite.left, baseY + cl.sprite.top, cl.sprite.w, cl.sprite.h)
      }
    }

    // house: drawn onto the canvas itself (not a separate DOM layer) so the
    // far grass bands, drawn right after it, naturally overlap its base
    const houseImg = new Image()
    let houseReady = false
    houseImg.src = '/photos/house.svg'
    // wait for the image to be fully decoded, not just loaded: an SVG drawn
    // the moment it loads can come out blank, and the hill layer is only
    // repainted once, when houseReady flips
    houseImg
      .decode()
      .catch(() => {})
      .then(() => {
        houseReady = true
      })

    // where the house is drawn, in world coordinates
    function houseBox() {
      const drawW = Math.min(200, Math.max(110, w * 0.16)) * k
      const drawH = drawW * (HOUSE_SVG_H / HOUSE_SVG_W)
      const left = (HOUSE_X_PCT / 100) * w - drawW * 0.48
      const top = (HOUSE_TOP_PCT / 100) * h - drawH * HOUSE_SHOW
      return { left, top, drawW, drawH }
    }

    // About Me (panel): the CSS shrinks the scene over to the left from
    // --shrink, and brings the name in beside it from --name-in - first the
    // shrink, all the way; only then the name, over the stretch after it
    let aboutShown = -1
    function placePanel() {
      if (!panel || !tall || panNow === aboutShown) return
      aboutShown = panNow
      const shrink = smooth(NAME_SHRINK[0], NAME_SHRINK[1], panNow)
      const nameIn = smooth(NAME_IN[0], NAME_IN[1], panNow)
      const root = document.documentElement.style
      root.setProperty('--shrink', shrink.toFixed(4))
      root.setProperty('--name-in', nameIn.toFixed(4))
      // they only take clicks and hovers once they're showing
      const nameEl = aboutRef.current
      if (nameEl) nameEl.style.pointerEvents = nameIn > 0.5 ? 'auto' : 'none'
      const nums = numbersRef.current
      if (nums) nums.style.pointerEvents = nameIn > 0.5 ? 'auto' : 'none'
    }

    // drawn behind what's already on the layer (destination-over), so each
    // piece goes behind the one before: the lit windows first, then the
    // house itself behind them
    function drawHouse() {
      if (!houseReady) return
      const { left, top, drawW, drawH } = houseBox()

      // windows light up warm as night falls (someone's home)
      const lit = smooth(0.5, 1, n)
      if (lit >= 0.01) {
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

      if (n > 0.01) ctx.filter = `brightness(${1 - 0.6 * n}) saturate(${1 - 0.4 * n})`
      ctx.drawImage(houseImg, left, top, drawW, drawH)
      ctx.filter = 'none'
    }

    // Skyline: one smooth hill rising from lower-left to a high crest on the
    // right. x is in world coordinates, so past the right edge (only seen
    // while panning) the crest rolls gently back down
    // (the hill before its ends are rounded off: the clouds, sun and moon
    // sit on this one, so they don't sink down past the ends)
    function hillY(x) {
      const xf = Math.max(0, x / w)
      if (xf > 1) {
        const dip = (1 - Math.cos(Math.min(1, xf - 1) * Math.PI)) / 2
        return h * (RIDGE_RIGHT + RIDGE_BEYOND * dip)
      }
      const rise = 1 - Math.pow(1 - xf, RIDGE_CURVE)
      return h * (RIDGE_LEFT + (RIDGE_RIGHT - RIDGE_LEFT) * rise)
    }
    // the ground's top and bottom edges at x: the hill on top, its flat
    // underside below, and at each end the two curving round to meet
    // half way, like the end of a pill. Past the ends they've met, so
    // there's no ground there at all
    function undersideY(x) {
      const t = Math.max(0, Math.min(1, (x / w - GROUND_ENDS[0]) / (GROUND_ENDS[1] - GROUND_ENDS[0])))
      const xf = x / w
      const lumps = Math.sin(xf * 9.1 + 1.3) * 0.6 + Math.sin(xf * 23.7 + 0.4) * 0.4
      return h * (GROUND_BOTTOM + GROUND_SAG * Math.pow(Math.sin(t * Math.PI), 0.7) + GROUND_LUMPS * lumps)
    }
    function groundEdges(x) {
      const top = hillY(x)
      const bottom = undersideY(x)
      const mid = (top + bottom) / 2
      const fromEnd = Math.min(x - GROUND_ENDS[0] * w, GROUND_ENDS[1] * w - x)
      if (fromEnd <= 0) return [mid, mid]
      const u = Math.min(1, fromEnd / ((bottom - top) * 0.5 * GROUND_END_ROUND))
      const s = Math.sqrt(1 - (1 - u) * (1 - u))
      return [mid - (mid - top) * s, mid + (bottom - mid) * s]
    }
    function ridgeY(x) {
      return groundEdges(x)[0]
    }
    function floorY(x) {
      return groundEdges(x)[1]
    }

    // d = 0 at the skyline, 1 at the ground's underside. The skyline itself
    // is smooth; a soft swell fades in toward the viewer (less of it where
    // the ground thins out at its ends)
    function groundY(x, d) {
      const [ridge, floor] = groundEdges(x)
      const xn = x / (h * 2.3)
      const thin = Math.min(1, (floor - ridge) / (h * 0.2))
      const swell = (Math.sin(xn * 5.4 + d * 6.1) * 0.6 + Math.sin(xn * 12.3 - d * 9 + 1.4) * 0.3) * h * 0.03 * d * thin
      return ridge + Math.pow(d, 1.4) * (floor - ridge) - swell
    }

    // the sky's gradient: deeper overhead, paler toward the horizon
    function drawSkyFill() {
      const sky = ctx.createLinearGradient(0, 0, 0, h * RIDGE_LEFT)
      sky.addColorStop(0, css(fade(SKY_TOP, SKY_TOP_NIGHT, n)))
      sky.addColorStop(1, css(fade(SKY_LOW, SKY_LOW_NIGHT, n)))
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, w, h)
    }

    // cached: the sun. Only changes with n, the walk or the canvas size
    function drawSkyBase() {
      ctx.clearRect(0, 0, w, h)
      // (the blue itself goes on a canvas of its own, behind - see frame)

      // sun: up in the top-right by day, sinking and turning orange as it
      // sets behind the hill
      const sunFade = 1 - smooth(0.5, 0.8, n)
      if (SHOW_SUN_MOON && sunFade > 0.01) {
        const set = Math.min(1, n / 0.55)
        const sr = SUN_R * k
        const sx = w * SUN_X
        const sy = lerp(h * SUN_Y, hillY(sx + pan) + sr * 1.3, set * set)
        const sunCol = mix(SUN, SUN_DUSK, set)
        if (SUN_GLOW) {
          const glowR = sr * 5 // how far the sun's glow spreads
          const glow = ctx.createRadialGradient(sx, sy, sr, sx, sy, glowR)
          glow.addColorStop(0, css(sunCol, 0.55 * sunFade))
          glow.addColorStop(0.35, css(sunCol, 0.18 * sunFade))
          glow.addColorStop(1, css(sunCol, 0))
          ctx.fillStyle = glow
          ctx.fillRect(sx - glowR, sy - glowR, glowR * 2, glowR * 2)
        }
        const disc = tinted(sun, sun.canvas, css(sunCol, sunFade))
        ctx.drawImage(disc, sx - sun.half, sy - sun.half, sun.half * 2, sun.half * 2)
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

      if (!SHOW_SUN_MOON) {
        ctx.globalAlpha = 1
        return
      }

      // moon with a soft halo, up and to the left, away from the house. It
      // rises from behind the hill as the sun sets (and sinks again on the
      // way back to day) - drawn before the hills, so they hide it while low
      const rise = smooth(0.3, 0.95, n)
      const mr = SUN_R * k
      const mx = w * 0.1
      // it only climbs about half way up the sky above the hill, staying
      // clear of the name box in the top left corner
      const ground = hillY(mx + pan)
      const my = lerp(ground + mr * 1.3, lerp(ground, h * 0.2, MOON_RISE), rise)
      const haloR = mr * 2.5
      const halo = ctx.createRadialGradient(mx, my, mr, mx, my, haloR)
      halo.addColorStop(0, css(MOON, 0.12))
      halo.addColorStop(1, css(MOON, 0))
      ctx.globalAlpha = smooth(0.3, 0.5, n)
      ctx.fillStyle = halo
      ctx.fillRect(mx - haloR, my - haloR, haloR * 2, haloR * 2)
      // the same sprayed disc as the sun, in the moon's colour
      ctx.drawImage(tinted(moon, sun.canvas, css(MOON)), mx - sun.half, my - sun.half, sun.half * 2, sun.half * 2)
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
    // both through the sunset). Each drifts up and away before fading. They
    // live in world coordinates, so they pan away with the grass
    const stirred = []
    let stirBudget = 0
    function stirParticles(dt) {
      const [mTop, mFloor] = groundEdges(mouse.x + pan)
      if (mouse.inside && !reduceMotion && mouse.y > mTop && mouse.y < mFloor) {
        stirBudget += Math.hypot(mouse.vx, mouse.vy) * STIR_RATE
        while (stirBudget >= 1) {
          stirBudget -= 1
          if (stirred.length >= STIR_MAX) continue
          const fly = Math.random() < n
          stirred.push({
            fly,
            x: mouse.x + pan + rand(-0.5, 0.5) * RADIUS * k,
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
        const y = groundY(x + pan, f.d) - f.lift * k - Math.sin(wander * 1.7 + f.ph) * 12 * k
        const pulse = reduceMotion ? 0.7 : Math.max(0, Math.sin(t * f.sp * 4 + f.ph))
        const a = n * pulse
        if (a < 0.02) continue
        drawGlow(x, y, a)
      }
    }

    // the hill fill itself, with its topmost edge following the ridge line
    // exactly - drawn over the house so only the part above the ridge (the
    // roof poking over the crest) stays visible, same as a house standing
    // just behind a hill. Covers only the part of the world in view
    // the ground under the grass: one smooth gradient, light along the top
    // of the hill down to darker at the bottom of the scene
    function drawGroundFill() {
      let top = h
      for (let x = pan; x <= pan + w + 6; x += 6) top = Math.min(top, groundY(x, 0))
      const fill = ctx.createLinearGradient(0, top, 0, h)
      fill.addColorStop(0, css(mix(GROUND_FAR, GROUND_FAR_NIGHT, n)))
      fill.addColorStop(1, css(mix(GROUND_NEAR, GROUND_NEAR_NIGHT, n)))
      ctx.fillStyle = fill
      ctx.beginPath()
      ctx.moveTo(pan, h)
      for (let x = pan; x <= pan + w + 6; x += 6) ctx.lineTo(x, groundY(x, 0) - 1)
      ctx.lineTo(pan + w + 6, h)
      ctx.closePath()
      ctx.fill()
    }

    // the path: a band of the field between two depths that wind along it.
    // pathDepth is the path's middle at world x, in groundY's d - it comes up
    // out of the foreground at the left, winds up the hill to pass just in
    // front of the house, then wanders on along the hill
    function pathDepth(x) {
      const xf = x / w
      return PATH_FAR + 0.04 * Math.sin(xf * 7.3 + 1) + (PATH_NEAR - PATH_FAR) * (1 - smooth(-0.05, 0.62, xf))
    }
    // half its width, in d: wider up close, and widening more steeply in
    // the foreground where it comes in at the bottom
    function pathHalf(d) {
      return PATH_WIDTH * (0.35 + d + PATH_NEAR_WIDEN * d * d * d)
    }
    function onPath(x, d) {
      const pd = pathDepth(x)
      return Math.abs(d - pd) < pathHalf(pd)
    }

    // the path's outline between world x0 and x1: its far edge along the
    // top, then back along its near edge
    function tracePath(c, x0, x1) {
      c.beginPath()
      const xs = []
      for (let x = x0; x <= x1; x += 6) xs.push(x)
      xs.forEach((x, i) => {
        const pd = pathDepth(x)
        const y = groundY(x, Math.max(0, pd - pathHalf(pd)))
        if (i === 0) c.moveTo(x, y)
        else c.lineTo(x, y)
      })
      for (let i = xs.length - 1; i >= 0; i--) {
        const pd = pathDepth(xs[i])
        c.lineTo(xs[i], groundY(xs[i], Math.min(1.1, pd + pathHalf(pd))))
      }
      c.closePath()
    }

    // the whole path, sprayed like the clouds' edges so it frays into the
    // grass either side: baked once per resize in world coordinates, and
    // recoloured for the time of day
    let pathSpray = null
    function makePathSpray() {
      const x0 = -PATH_SPRAY * 4
      const x1 = (1 + PAN) * w + PATH_SPRAY * 4
      let minY = Infinity
      let maxY = -Infinity
      for (let x = x0; x <= x1; x += 6) {
        minY = Math.min(minY, ridgeY(x))
        maxY = Math.max(maxY, floorY(x))
      }
      const y0 = Math.floor(minY - PATH_SPRAY * 4)
      const W = Math.ceil(x1 - x0)
      const H = Math.ceil(maxY + PATH_SPRAY * 4 - y0)
      const canvas = sprayMask(W, H, PATH_SPRAY, (sc) => {
        sc.translate(-x0, -y0)
        tracePath(sc, x0, x1)
        sc.fill()
      })
      pathSpray = { canvas, x0, y0, tint: null, tintKey: '' }
    }

    function buildField() {
      buckets = Array.from({ length: BANDS }, () => GRASS.map(() => []))
      flowerBuckets = Array.from({ length: BANDS }, () => FLOWER.map(() => []))
      const avgTop = h * ((RIDGE_LEFT + RIDGE_RIGHT) / 2)
      // grass across the whole stretch the view can pan over, not just the
      // first screen - so as many more blades as there is more ground
      const worldScale = 1 + PAN
      const count = Math.min(
        MAX_BLADES * worldScale,
        Math.max(1200 * worldScale, Math.round((w * worldScale * (h * GROUND_BOTTOM - avgTop)) / (DENSITY * k * k))),
      )

      // thickest stretch of ground
      const thick = (x) => floorY(x) - ridgeY(x)
      let groundMax = 0
      for (let x = 0; x <= (1 + PAN) * w; x += 8) groundMax = Math.max(groundMax, thick(x))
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
        do x = rand(-0.02, 1.02 + PAN) * w
        while (Math.random() * groundMax > thick(x))
        // the path is kept mostly clear, with the odd blade poking through
        if (onPath(x, d) && Math.random() > PATH_STRAYS) continue
        // rooted below the hill's sprayed edge, so the farthest blades don't
        // draw a solid line back through its speckles
        const y = Math.max(groundY(x, d) + rand(0, 3), ridgeY(x) + HILL_SPRAY + rand(0, 2))
        const band = Math.min(BANDS - 1, (d * BANDS) | 0)
        // size falls off with distance: shorter blades along the far ridge,
        // tall ones up close, for a sense of depth
        const len = (8 + 50 * Math.pow(d, 1.5)) * k * rand(0.6, 1.25)
        const stem = { x, y, d, b: 0, ph: Math.random() * 6.28 }

        if (Math.random() < FLOWER_SINGLES) {
          addFlower(x, d, (Math.random() * FLOWER.length) | 0)
          continue
        }

        // atmospheric perspective in bands: the nearest third of the field
        // is the darkest colour, getting lighter with distance. The jitter
        // lets the bands bleed into each other a little where they meet
        const c = Math.min(GRASS.length - 1, Math.max(0, ((1 - d + rand(-GRASS_MINGLE, GRASS_MINGLE)) * GRASS.length) | 0))
        buckets[band][c].push({ ...stem, len })
      }

      // the drifts: each a loose spread of flowers around one spot, mostly
      // in one colour, wider and with bigger blooms the nearer it is
      const spreadOut = () => Math.random() + Math.random() + Math.random() - 1.5 // roughly bell-shaped, -1.5..1.5
      const patches = Math.round(FLOWER_PATCHES * worldScale)
      for (let p = 0; p < patches; p++) {
        const d0 = Math.pow(Math.random(), 1 / 1.4)
        const x0 = rand(-0.02, 1.02 + PAN) * w
        const colour = (Math.random() * FLOWER.length) | 0
        const spread = rand(40, 130) * (0.5 + d0) * k
        const count = Math.round(rand(10, 28) * (0.6 + d0))
        for (let i = 0; i < count; i++) {
          const d = Math.max(0.03, Math.min(1, d0 + spreadOut() * 0.05))
          addFlower(x0 + spreadOut() * spread, d, Math.random() < 0.8 ? colour : (Math.random() * FLOWER.length) | 0)
        }
      }
    }

    // one flower at world x, depth d: its bloom sits a little way up among
    // the grass blades, sized by how near it is
    function addFlower(x, d, colour) {
      if (onPath(x, d) || floorY(x) - ridgeY(x) < 1) return // on the path, or past the ground's ends
      const y = Math.max(groundY(x, d) + rand(0, 3), ridgeY(x) + HILL_SPRAY + rand(0, 2))
      const band = Math.min(BANDS - 1, (d * BANDS) | 0)
      const r = (1.6 + 5.2 * Math.pow(d, 1.6)) * k * rand(0.8, 1.3)
      const len = (8 + 50 * Math.pow(d, 1.5)) * k * rand(0.25, 0.55)
      const bloom = makeBloom(r)
      flowerBuckets[band][colour].push({ x, y, d, b: 0, ph: Math.random() * 6.28, len, r, ...bloom })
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
    // just the sky's gradient (see skyFill)
    const skyFillLayer = makeLayer()
    const hillLayer = makeLayer()

    function sizeLayer(layer) {
      layer.canvas.width = canvas.width
      layer.canvas.height = canvas.height
      layer.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      layer.key = ''
    }

    function paintLayer(layer, key, paint) {
      if (layer.key !== key) {
        const onScreen = ctx
        ctx = layer.ctx
        ctx.clearRect(0, 0, w, h)
        paint()
        ctx = onScreen
        layer.key = key
      }
      ctx.drawImage(layer.canvas, 0, 0, w, h)
    }

    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1)
      w = field.clientWidth
      h = field.clientHeight
      if (w < 2 || h < 2) return
      // the tall scene's house, grass and flowers keep the card's size
      // rather than growing with the screen
      scaleH = tall ? Math.min(h, CARD_H) : h
      k = Math.max(0.55, Math.min(2.2, scaleH / 480))
      U = h * 2.3
      for (const c of allCtx) {
        const s = dpr * resOf(c)
        c.canvas.width = Math.ceil(w * s)
        c.canvas.height = Math.ceil(h * s)
        c.setTransform(s, 0, 0, s, 0, 0)
      }
      sizeLayer(skyLayer)
      sizeLayer(skyFillLayer)
      sizeLayer(hillLayer)
      makeHillSpray()
      makePathSpray()
      makeSunSprite()
      buildField()
      buildClouds()
    }

    // the huge blades in front of the camera (NEAR_BLADES): rooted just
    // below the scene's bottom edge, the same leaf shape as the rest of the
    // grass, swaying a little less (they're big) and parting for the cursor
    const nearBend = NEAR_BLADES.map(() => 0)
    const NEAR_GREEN = NEAR_GREEN_HEX.map(hex)
    const NEAR_GREEN_NIGHT = NEAR_GREEN_NIGHT_HEX.map(hex)
    function drawNearBlades(t) {
      NEAR_BLADES.forEach((bl, i) => {
        const x = bl.x * w
        const y = h + 8 * k
        const len = bl.len * h
        const sway = windAt(x, 1, t, i * 1.7) * 0.35 + cursorPush(x, y - len * 0.5) * 0.5
        nearBend[i] += (bl.lean + sway - nearBend[i]) * 0.08
        const bend = Math.max(-1, Math.min(1, nearBend[i]))
        const bx = bend * len
        const cx = x + bx * 0.35
        const cy = y - len * 0.55
        const tipX = x + bx
        const tipY = y - len * (1 - 0.3 * Math.abs(bend))
        const dx = tipX - x
        const dy = tipY - y
        const inv = (2 * bl.width * k * 0.5) / (Math.hypot(dx, dy) || 1)
        const nx = -dy * inv
        const ny = dx * inv
        ctx.fillStyle = css(mix(NEAR_GREEN[bl.c], NEAR_GREEN_NIGHT[bl.c], n))
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.quadraticCurveTo(cx + nx, cy + ny, tipX, tipY)
        ctx.quadraticCurveTo(cx - nx, cy - ny, x, y)
        ctx.fill()
      })
      drawNearFlowers(t)
    }

    // the flowers up close (NEAR_FLOWERS): each a stem curving up from below
    // the edge, swaying like the blades, and a five-petalled bloom on top,
    // its face tipped back (squashed top to bottom) so it's seen from the
    // side rather than head-on
    const nearFlowerBend = NEAR_FLOWERS.map((f) => f.lean)
    function drawNearFlowers(t) {
      const petal = css(mix(mix(FLOWER[0], NEAR_GREEN[0], NEAR_FLOWER_SHADE), FLOWER_NIGHT[0], n))
      const centre = css(mix(mix(FLOWER_CENTER, NEAR_GREEN[0], NEAR_FLOWER_SHADE), FLOWER_CENTER_NIGHT, n))
      const stem = css(mix(NEAR_GREEN[1], NEAR_GREEN_NIGHT[1], n))
      NEAR_FLOWERS.forEach((f, i) => {
        const x = f.x * w
        const y = h + 8 * k
        const len = f.len * h
        const sway = windAt(x, 1, t, 4.2 + i * 2.3) * 0.3 + cursorPush(x, y - len * 0.5) * 0.5
        nearFlowerBend[i] += (f.lean + sway - nearFlowerBend[i]) * 0.08
        const bend = Math.max(-1, Math.min(1, nearFlowerBend[i]))
        const tipX = x + bend * len
        const tipY = y - len * (1 - 0.3 * Math.abs(bend))
        ctx.strokeStyle = stem
        ctx.lineWidth = 5 * k
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.quadraticCurveTo(x + bend * len * 0.35, y - len * 0.55, tipX, tipY)
        ctx.stroke()
        const r = f.r * k
        ctx.save()
        ctx.translate(tipX, tipY)
        ctx.rotate(bend * 0.5)
        ctx.scale(1, 0.55)
        ctx.fillStyle = petal
        for (let p = 0; p < 5; p++) {
          ctx.rotate((Math.PI * 2) / 5)
          ctx.beginPath()
          ctx.ellipse(0, -r * 0.55, r * 0.42, r * 0.58, 0, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.fillStyle = centre
        ctx.beginPath()
        ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      })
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

    // the blue sky's gradient, cached (it only changes with n)
    function skyFill() {
      if (skyFillLayer.key !== `${n}`) {
        const onScreen = ctx
        ctx = skyFillLayer.ctx
        ctx.clearRect(0, 0, w, h)
        drawSkyFill()
        skyFillLayer.key = `${n}`
        ctx = onScreen
      }
      return skyFillLayer.canvas
    }
    // as if scrolled `at` px from the top
    function scrollTo(at) {
      const curlPx = tall ? CURL_SCROLL : 0
      at = Math.max(0, Math.min(curlPx + PAN_SCROLL, at))
      if (tall) curlTarget = Math.min(1, at / curlPx)
      panTarget = Math.max(0, (at - curlPx) / PAN_SCROLL)
    }
    // play: the sequence run through by itself, as if scrolled down at an
    // easy pace, as far as the name being all the way in
    let playT = 0
    const playTo = (tall ? CURL_SCROLL : 0) + PAN_SCROLL * NAME_IN[1]


    function cursorPush(x, y) {
      if (!mouse.inside) return 0
      const dx = x - (mouse.x + pan),
        dy = y - mouse.y
      const dist = Math.hypot(dx, dy)
      const reach = RADIUS * k
      if (dist > reach) return 0
      const f = Math.pow(1 - dist / reach, 2)
      return (Math.sign(dx) || 1) * f * PUSH + mouse.vx * 0.035 * f
    }

    let rafId = 0
    let nightRaw = nightTargetRef.current
    let lastT = 0
    function frame(t) {
      if (!w || !h) {
        rafId = requestAnimationFrame(frame)
        return
      }
      // dt capped so a backgrounded tab doesn't jump everything on return
      const dt = Math.min(50, lastT ? t - lastT : 16)
      lastT = t
      // toggle: the switch fades the time of day over, at a steady pace
      // (rather than an ease-out) so the sunset in the middle gets its fair
      // share. scrollNight: how far along the walk is sets it instead
      if (toggle) {
        const target = nightTargetRef.current
        if (reduceMotion) nightRaw = target
        else {
          const step = dt / NIGHT_FADE_MS
          nightRaw += Math.max(-step, Math.min(step, target - nightRaw))
        }
        // (steady: tri eases each colour change itself)
        n = nightRaw
      } else n = scrollNight ? panNow : 0
      if (play && playT < PLAY_MS) {
        playT = reduceMotion ? PLAY_MS : Math.min(PLAY_MS, playT + dt)
        scrollTo(smooth(0, 1, playT / PLAY_MS) * playTo)
      }
      panNow = reduceMotion ? panTarget : panNow + (panTarget - panNow) * (pageScroll ? PAGE_PAN_EASE : PAN_EASE)
      if (Math.abs(panTarget - panNow) < 0.0005) panNow = panTarget
      curlNow = reduceMotion ? curlTarget : curlNow + (curlTarget - curlNow) * PAN_EASE
      if (Math.abs(curlTarget - curlNow) < 0.0005) curlNow = curlTarget
      // the CSS clips the scene to the card (and drops the header in with
      // it) from this
      if (tall && curlNow !== curlShown) {
        curlShown = curlNow
        document.documentElement.style.setProperty('--curl', curlNow.toFixed(4))
      }
      pan = split || toggle ? 0 : panNow * PAN * w
      placePanel()
      const grassCol = GRASS.map((c, i) => css(mix(c, GRASS_NIGHT[i], n)))
      const flowerCol = FLOWER.map((c, i) => css(mix(c, FLOWER_NIGHT[i], n)))
      const centerCol = css(mix(FLOWER_CENTER, FLOWER_CENTER_NIGHT, n))
      for (const c of allCtx) {
        c.lineCap = 'round'
        c.clearRect(0, 0, w, h)
      }
      // the blue sky on its own sharp canvas, at the very back, then the
      // sun, moon, stars and clouds on the blurred one in front of it
      if (SHOW_SKY) gridCtx.drawImage(skyFill(), 0, 0, w, h)
      ctx = backCtx
      paintLayer(skyLayer, `${n}|${pan}`, drawSkyBase)
      drawNightSky(t)
      if (SHOW_SKY) drawClouds(t)
      // then the hill, house and the far grass on the middle one
      ctx = screenCtx
      paintLayer(hillLayer, `${n}|${houseReady}|${pan}`, () => {
        ctx.save()
        ctx.translate(-pan, 0)
        drawGroundFill()
        if (pathSpray) {
          const path = tinted(pathSpray, pathSpray.canvas, css(mix(PATH, PATH_NIGHT, n)))
          ctx.drawImage(path, pathSpray.x0, pathSpray.y0)
        }
        if (hillSpray) {
          ctx.globalCompositeOperation = 'destination-in'
          ctx.drawImage(hillSpray.mask, hillSpray.x0, hillSpray.y0)
          ctx.globalCompositeOperation = 'source-over'
        }
        // the house goes in last but behind everything already here, so it
        // fills the sky specks along the ridge instead of being cut by them
        ctx.globalCompositeOperation = 'destination-over'
        drawHouse()
        ctx.globalCompositeOperation = 'source-over'
        ctx.restore()
      })
      // grass, flowers and stirred seeds are drawn in world coordinates,
      // skipping any blade that's panned out of view
      ctx.save()
      ctx.translate(-pan, 0)
      const viewL = pan - 80 * k
      const viewR = pan + w + 80 * k
      for (let b = 0; b < BANDS; b++) {
        // nearer bands of grass move on to blurrier front canvases, when
        // there are some
        const step = frontCtxs.length ? DREAM_FRONT.findIndex((s) => s.from === b) : -1
        if (step >= 0) {
          ctx.restore()
          ctx = frontCtxs[step]
          ctx.save()
          ctx.translate(-pan, 0)
        }
        // each blade is a thin boat / leaf shape: pointed at the root,
        // swelling out through the middle, pointed again at the tip, with
        // both edges following the same bent curve. Each colour's blades go
        // into one shape, filled at once
        const hw = bandWidth[b] * k * BLADE_WIDTH * 0.5
        for (let c = 0; c < GRASS.length; c++) {
          const list = buckets[b][c]
          if (!list.length) continue
          const shape = new Path2D()
          for (const s of list) {
            if (s.x < viewL || s.x > viewR) continue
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
            shape.moveTo(s.x, s.y)
            shape.quadraticCurveTo(cx + nx, cy + ny, tipX, tipY)
            shape.quadraticCurveTo(cx - nx, cy - ny, s.x, s.y)
          }
          ctx.fillStyle = grassCol[c]
          ctx.fill(shape)
        }

        // flowers: just the bloom, swaying with the grass around it as if
        // on a hidden stem
        for (let c = 0; c < FLOWER.length; c++) {
          const list = flowerBuckets[b][c]
          if (!list.length) continue
          for (const s of list) {
            if (s.x < viewL || s.x > viewR) continue
            const target = windAt(s.x, s.d, t, s.ph) + cursorPush(s.x, s.y - s.len * 0.5)
            s.b += (target - s.b) * 0.12
            const bend = Math.max(-1.2, Math.min(1.2, s.b))
            const tipX = s.x + bend * s.len
            const tipY = s.y - s.len * (1 - 0.3 * Math.abs(bend))
            ctx.save()
            ctx.translate(tipX, tipY)
            ctx.fillStyle = flowerCol[c]
            ctx.fill(s.shape)
            if (s.center) {
              ctx.fillStyle = centerCol
              ctx.beginPath()
              ctx.arc(0, 0, s.r * 0.24, 0, Math.PI * 2)
              ctx.fill()
            }
            ctx.restore()
          }
        }
      }

      stirParticles(dt)
      ctx.restore()
      drawFireflies(t)
      ctx = nearCtx
      drawNearBlades(t)
      ctx = screenCtx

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

    // pageScroll: how far down the page is sets how far along the walk is.
    // The walk's done a little before the page lets go (PAGE_PAN_HOLD), so
    // it's always finished - eased all the way in - before the page moves on
    function handlePageScroll() {
      const reach = split ? document.documentElement.scrollHeight - window.innerHeight : PAN_SCROLL * (1 - PAGE_PAN_HOLD)
      panTarget = Math.max(0, Math.min(1, window.scrollY / Math.max(1, reach)))
    }
    if (pageScroll) {
      handlePageScroll()
      panNow = panTarget // (coming back to a page already scrolled down)
      window.addEventListener('scroll', handlePageScroll, { passive: true })
    }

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
      const root = document.documentElement.style
      root.removeProperty('--curl')
      root.removeProperty('--shrink')
      window.removeEventListener('scroll', handlePageScroll)
      root.removeProperty('--name-in')
      io?.disconnect()
      field.removeEventListener('pointermove', handleMove)
      field.removeEventListener('pointerleave', handleLeave)
      window.removeEventListener('resize', scheduleResize)
      ro?.disconnect()
      stop()
    }
  }, [tall, pageScroll, scrollNight, play, panel, split, toggle])

  return (
    <>
    <div
      className={`hero-scene hero-scene--dreamy${tall ? ' hero-scene--tall' : ''}${pageScroll ? ' hero-scene--page' : ''}`}
      ref={fieldRef}
    >
      {/* the blue sky at the back, then the sun, moon and clouds, the hill,
          and the nearest grass in front, each blurred its own amount */}
      <canvas className="hero-scene__canvas hero-scene__canvas--grid" ref={gridRef} aria-hidden="true" />
      <canvas
        className="hero-scene__canvas hero-scene__canvas--back"
        style={{ filter: DREAM_SKY_BLUR ? `blur(${DREAM_SKY_BLUR}px)` : undefined }}
        ref={backRef}
        aria-hidden="true"
      />
      <canvas className="hero-scene__canvas hero-scene__canvas--mid" ref={canvasRef} aria-hidden="true" />
      {DREAM_FRONT.map((s, i) => (
        <canvas
          key={s.from}
          className="hero-scene__canvas"
          style={{ filter: `blur(${s.blur}px)` }}
          ref={(el) => (frontRefs.current[i] = el)}
          aria-hidden="true"
        />
      ))}
      {/* the huge blades right in front of the camera, out of focus */}
      <canvas
        className="hero-scene__canvas"
        style={{ filter: `blur(${NEAR_BLUR}px)` }}
        ref={nearRef}
        aria-hidden="true"
      />
      {/* toggle: the day/night switch, a black square in the bottom left
          corner whose sun turns into a moon */}
      {toggle && (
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
      )}
      {/* a number on the scene for each of the panel's lines; hovering (or
          focusing) one shows its line under the name */}
      {panel && tall && panel.lines.length > 0 && (
        <div className="hero-scene__numbers" ref={numbersRef}>
          {panel.lines.map((line, i) => {
            const at = LINE_NUMBER_AT[i % LINE_NUMBER_AT.length]
            return (
              <button
                key={line}
                type="button"
                className={`hero-scene__number${i === activeLine ? ' is-active' : ''}`}
                style={{ left: `${at.x}vw`, top: `${at.y}vh` }}
                aria-pressed={i === activeLine}
                aria-label={`Show line ${i + 1}`}
                onMouseEnter={() => setActiveLine(i)}
                onFocus={() => setActiveLine(i)}
                onClick={() => setActiveLine(i)}
              >
                {String(i + 1).padStart(2, '0')}
              </button>
            )
          })}
        </div>
      )}
    </div>
    {/* the name, out on the page's white beside the scene once it's shrunk
        over to the left (placePanel sets --shrink) */}
    {panel && tall && (
      <div className="hero-name" ref={aboutRef}>
        <h1 className="hero-name__title">{panel.title}</h1>
        {/* the line picked by hovering its number on the scene (keyed, so
            it fades in afresh each time it changes) */}
        <div className="hero-name__lines" aria-live="polite">
          {panel.lines[activeLine] && (
            <p key={activeLine} className="hero-name__line">
              <span className="hero-name__line-number">{String(activeLine + 1).padStart(2, '0')}</span>
              {panel.lines[activeLine]}
            </p>
          )}
        </div>
      </div>
    )}
    </>
  )
}
