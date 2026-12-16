import { useEffect, useRef } from 'react'
import './NameToLogo.css'

// "Jennifer Yi." turning into the candy logo:
//   1. the name, as it is on the home page
//   2. the letters all shrink away to nothing at once, each into its own
//      middle, leaving the three dots (the two i's dots and the full stop)
//      hanging where they were
//   3. the dots glide into a line going diagonally down to the right
//   4. they slide together and stick, the outer two bumping up against
//      the middle one, then all three swell up together
//   5. the middle dot swells into the candy's round body, while the outer
//      two grow into the wrapper's ends, which unfold out of the body's
//      edge - landing exactly on the logo
// Clicking the name/logo plays it again. With reduced motion it goes
// straight to the logo.

const NAME = 'Jennifer Yi'

// Figtree's metrics (in em, from the font file): the i's dot is 0.1em
// across, centred 0.116em in from the i's left edge and 0.284em down from
// the top of its box (ascent 0.95 - dot height 0.666)
const DOT_R = 0.05
const I_DOT_X = 0.116
const I_DOT_Y = 0.284

// the timeline, in ms
const T = {
  hold: 900, // the name on its own
  letters: 500, // letters shrinking away, all together
  gap1: 150,
  line: 950, // dots gliding into the diagonal
  gap2: 150,
  stick: 600, // dots sliding together and sticking
  gap3: 150,
  swell: 550, // the stuck dots swelling up together
  gap4: 120,
  grow: 1000, // dots growing into the logo
}
const START = {
  letters: T.hold,
  line: T.hold + T.letters + T.gap1,
}
START.stick = START.line + T.line + T.gap2
START.swell = START.stick + T.stick + T.gap3
START.grow = START.swell + T.swell + T.gap4
const END = START.grow + T.grow

// the candy logo (public/brand/candy.svg), in its own units: 452 x 413,
// its round body centred at (223.4, 209.2) with a radius of 117, and the
// wrapper's two ends flaring out to the top left and bottom right
const LOGO_PATH =
  'M119.405 0.392578C142.954 -5.13117 155.221 48.8424 161.245 89.6309C163.185 96.1676 163.744 102.616 163.278 108.829C187.896 94.0805 217.959 88.3 248.216 94.8701C311.361 108.582 351.435 170.888 337.724 234.033C336.878 237.926 335.847 241.73 334.644 245.44C377.199 237.903 448.92 199.059 450.598 257.854C457.313 296.663 436.193 279.962 433.505 299.379C422.801 327.169 392.847 365.388 369.977 378.521C359.394 393.226 375.709 392.521 329.108 411.775C305.434 416.734 294.462 362.482 289.416 321.562C288.08 316.628 287.517 311.762 287.578 307.022C262.244 323.645 230.51 330.479 198.561 323.541C135.415 309.829 95.3412 247.524 109.053 184.379C110.307 178.604 111.968 173.021 113.999 167.655C71.3388 177.689 4.62587 214.168 1.63379 157.178C-6.00883 118.54 15.5055 134.731 17.7285 115.255C27.7645 87.2164 56.7946 48.291 79.3447 34.6152C89.5719 19.6606 73.2793 20.7567 119.405 0.392578Z'
const LOGO_BODY = { x: 223.4, y: 209.2 }
// the logo's size: 1.9em across (so it stands well out, its body a good
// deal taller than the name's capitals)
const LOGO_SCALE = 1.9 / 454
const LOGO_R = 117 // the body's radius
// the middle of each wrapper end, and the direction to it from the body's
// centre - each outer dot sticks to the body on that side, and its end
// unfolds from there
const END_AT = [
  { x: 85, y: 102 },
  { x: 366, y: 311 },
]
const END_DIR = END_AT.map((e) => {
  const dx = e.x - LOGO_BODY.x
  const dy = e.y - LOGO_BODY.y
  const len = Math.hypot(dx, dy)
  return { x: dx / len, y: dy / len }
})
// each end, cut from the logo: everything past a line across the body
// (70% of the way out from its centre - the rest of the end is under the
// body anyway), as a clip in the logo's units
const END_CUT = 0.7 * LOGO_R
const END_CLIP = END_DIR.map((d) => {
  const qx = LOGO_BODY.x + d.x * END_CUT
  const qy = LOGO_BODY.y + d.y * END_CUT
  const w = { x: -d.y, y: d.x }
  const L = 2000
  const pt = (a, b) => `${qx + w.x * a + d.x * b} ${qy + w.y * a + d.y * b}`
  return `M ${pt(L, 0)} L ${pt(L, L)} L ${pt(-L, L)} L ${pt(-L, 0)} Z`
})

// the diagonal the dots line up on first: the line through the logo's two
// ends; how far apart they are on it, and their size there (still the i's
// dot's - they only start growing once they've stuck together)
const AXIS = (() => {
  const dx = END_AT[1].x - END_AT[0].x
  const dy = END_AT[1].y - END_AT[0].y
  const len = Math.hypot(dx, dy)
  return { x: dx / len, y: dy / len }
})()
const LINE_GAP = 0.4
const LINE_R = [DOT_R, DOT_R, DOT_R]
// how big the stuck dots swell (all the same) before they morph - in step
// with the logo's size, so they grow into it the same way
const SWELL_R = 0.19

const clamp = (x) => Math.min(1, Math.max(0, x))
const lerp = (a, b, t) => a + (b - a) * t
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeIn = (t) => t * t * t
// ease out with a slight overshoot past the end, then back
const easeBack = (t, c = 1.4) => 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2)

// loop: if set, how long (ms) to hold on the logo before playing it again
export default function NameToLogo({ label = NAME, loop = 0, className = '' }) {
  const rootRef = useRef(null)
  const textRef = useRef(null)
  const lettersRef = useRef([])
  const iRefs = useRef([])
  const periodRef = useRef(null)
  const svgRef = useRef(null)
  const dotRefs = useRef([])
  const partsRef = useRef(null)
  const endRefs = useRef([])
  const candyRef = useRef(null)
  const startRef = useRef(0)
  const rafRef = useRef(0)
  const loopRef = useRef(0)

  useEffect(() => {
    const root = rootRef.current
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const draw = (t) => {
      // (React lets go of the elements before this effect's cleanup runs, so
      // a last frame can land after they've gone - skip it)
      if (
        !root.isConnected ||
        lettersRef.current.some((el) => !el) ||
        !periodRef.current ||
        !textRef.current ||
        !svgRef.current ||
        !partsRef.current ||
        !candyRef.current
      )
        return
      const em = parseFloat(getComputedStyle(root).fontSize)
      const letters = lettersRef.current

      // 2. the letters, all at once, each shrinking away into its own
      // middle as it fades
      const lettersP = easeInOut(clamp((t - START.letters) / T.letters))
      letters.forEach((el) => {
        const p = lettersP
        el.style.opacity = String(1 - p)
        el.style.transform = p > 0 ? `scale(${1 - p})` : ''
      })

      // where the three dots start: on the i's, and the full stop
      // (each letter's box is the line's height, with the font's own 1.2em
      // tall box centred in it, which the dot's height is measured from)
      const lh = parseFloat(getComputedStyle(root).lineHeight)
      const fontTop = (lh - 1.2 * em) / 2
      const from = iRefs.current.map((el) => ({
        x: el.offsetLeft + I_DOT_X * em,
        y: el.offsetTop + fontTop + I_DOT_Y * em,
      }))
      const p = periodRef.current
      from.push({ x: p.offsetLeft + p.offsetWidth / 2, y: p.offsetTop + p.offsetHeight / 2 })

      // where they end up: on a diagonal through the middle of the name
      // (half way along it, and half way up its capitals)
      const text = textRef.current
      const cx = text.offsetLeft + text.offsetWidth / 2
      const cy = text.offsetTop + 0.6 * em
      const on = (k) => ({ x: cx + k * AXIS.x * em, y: cy + k * AXIS.y * em })

      // the three dots are drawn ones from the start (the i's are dotless
      // and the full stop's hidden), so they stay put as the letters go
      p.style.visibility = 'hidden'
      svgRef.current.style.visibility = 'visible'

      const lineP = easeInOut(clamp((t - START.line) / T.line))
      const stickP = easeBack(clamp((t - START.stick) / T.stick))
      const swellP = easeBack(clamp((t - START.swell) / T.swell), 1.1)
      const growT = clamp((t - START.grow) / T.grow)
      const growP = easeBack(growT, 1.2)
      const k = em * LOGO_SCALE // logo units to px

      // all three swell up together once they're stuck
      const rSwell = lerp(LINE_R[1], SWELL_R, swellP)
      // the middle dot: swollen, then growing into the body
      const rMid = lerp(rSwell * em, LOGO_R * k, growP)

      dotRefs.current.forEach((c, i) => {
        // a touch of stagger, so they don't move as one block
        const lp = easeInOut(clamp((t - START.line - i * 70) / (T.line - 140)))
        const lineTo = on((i - 1) * LINE_GAP)
        let x = lerp(from[i].x, lineTo.x, lp)
        let y = lerp(from[i].y, lineTo.y, lp)
        let r = lerp(DOT_R, LINE_R[i], lineP)
        if (i === 1) {
          r = t >= START.swell ? rMid / em : r
        } else if (t >= START.stick) {
          // the outer dots slide in till they touch the middle one (and stay
          // touching it as they all swell, and as it grows), shrinking away
          // inside their end as it unfolds
          const d = END_DIR[i === 0 ? 0 : 1]
          r = rSwell * (1 - easeIn(growT))
          const touch = rMid + rSwell * em
          const stuck = { x: cx + d.x * touch, y: cy + d.y * touch }
          x = lerp(lineTo.x, stuck.x, stickP)
          y = lerp(lineTo.y, stuck.y, stickP)
          if (t >= START.grow) {
            // keep it riding on the body's edge as it shrinks
            const at = rMid + r * em
            x = cx + d.x * at
            y = cy + d.y * at
          }
        }
        c.setAttribute('cx', x)
        c.setAttribute('cy', y)
        c.setAttribute('r', Math.max(0, r * em))
      })

      // the wrapper's ends, each unfolding out of the body's edge: scaled
      // up from where it meets the body, which moves out as the body grows
      const endScale = lerp(0.06, 1, growP)
      endRefs.current.forEach((g, i) => {
        const d = END_DIR[i]
        const ax = cx + d.x * rMid
        const ay = cy + d.y * rMid
        const lx = LOGO_BODY.x + d.x * LOGO_R
        const ly = LOGO_BODY.y + d.y * LOGO_R
        g.setAttribute('transform', `translate(${ax} ${ay}) scale(${k * endScale}) translate(${-lx} ${-ly})`)
        g.style.visibility = t >= START.grow ? 'visible' : 'hidden'
      })

      // at the end, the pieces give way to the logo itself (the same shape)
      const done = t >= END
      partsRef.current.style.visibility = done ? 'hidden' : 'visible'
      candyRef.current.style.visibility = done ? 'visible' : 'hidden'
      candyRef.current.setAttribute(
        'transform',
        `translate(${cx} ${cy}) scale(${k}) translate(${-LOGO_BODY.x} ${-LOGO_BODY.y})`,
      )
    }

    const tick = (now) => {
      const t = now - startRef.current
      draw(t)
      if (t < END) rafRef.current = requestAnimationFrame(tick)
      else if (loop) loopRef.current = setTimeout(play, loop)
    }

    function play() {
      cancelAnimationFrame(rafRef.current)
      clearTimeout(loopRef.current)
      if (reduce) {
        draw(END)
        return
      }
      startRef.current = performance.now()
      rafRef.current = requestAnimationFrame(tick)
    }

    // wait for Figtree, so the dots are measured off the real letters
    let cancelled = false
    document.fonts.ready.then(() => !cancelled && play())

    // keep the finished logo in place if the window's resized
    const onResize = () => {
      if (performance.now() - startRef.current >= END || reduce) draw(END)
    }
    window.addEventListener('resize', onResize)
    root.addEventListener('click', play)
    return () => {
      cancelled = true
      cancelAnimationFrame(rafRef.current)
      clearTimeout(loopRef.current)
      window.removeEventListener('resize', onResize)
      root.removeEventListener('click', play)
    }
  }, [loop])

  // the name split into letters, with each i given a ref (for its dot) and
  // drawn dotless - its dot's drawn separately, so it can stay behind
  // (Figtree's dotless i is the same width, with the stem in the same
  // place)
  let iCount = 0
  const letters = [...NAME].map((ch, i) => {
    const iIndex = ch === 'i' ? iCount++ : -1
    return (
    <span
      key={i}
      className="name-logo__letter"
      ref={(el) => {
        lettersRef.current[i] = el
        if (iIndex >= 0) iRefs.current[iIndex] = el
      }}
    >
      {ch === ' ' ? ' ' : ch === 'i' ? 'ı' : ch}
    </span>
    )
  })

  return (
    <h1 ref={rootRef} className={`home-intro__name name-logo ${className}`} aria-label={label}>
      <span ref={textRef} aria-hidden="true">
        {letters}
        <span ref={periodRef} className="home-intro__dot" />
      </span>
      <svg ref={svgRef} className="name-logo__svg" aria-hidden="true">
        <defs>
          {END_CLIP.map((d, i) => (
            <clipPath key={i} id={`name-logo-end-${i}`} clipPathUnits="userSpaceOnUse">
              <path d={d} />
            </clipPath>
          ))}
        </defs>
        <g ref={partsRef}>
          {[0, 1].map((i) => (
            <g key={i} ref={(el) => (endRefs.current[i] = el)} style={{ visibility: 'hidden' }}>
              <path d={LOGO_PATH} clipPath={`url(#name-logo-end-${i})`} />
            </g>
          ))}
          {[0, 1, 2].map((i) => (
            <circle key={i} ref={(el) => (dotRefs.current[i] = el)} r="0" />
          ))}
        </g>
        <g ref={candyRef} style={{ visibility: 'hidden' }}>
          <path d={LOGO_PATH} />
        </g>
      </svg>
    </h1>
  )
}
