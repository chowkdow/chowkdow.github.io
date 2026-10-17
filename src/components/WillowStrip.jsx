import { useEffect, useRef } from 'react'
import './WillowStrip.css'

const STRAND_COUNT = 38
// density weight across the strip: 1 everywhere except a dip in the middle,
// so strands spread fairly evenly but thin out toward the center instead of
// bunching into discrete clusters.
const MIDDLE_DIP = 0.94
const MIDDLE_DIP_WIDTH = 0.42
// how much the far left/right edges thin out, and over what fraction of the
// strip width that taper ramps in
const EDGE_FADE_MIN = 0.55
const EDGE_FADE_WIDTH = 0.1
const INFLUENCE_RADIUS = 220

function densityWeight(x) {
  const middle = 1 - MIDDLE_DIP * Math.exp(-((x - 0.5) ** 2) / (2 * MIDDLE_DIP_WIDTH ** 2))
  const distFromEdge = Math.min(x, 1 - x)
  const edge = EDGE_FADE_MIN + (1 - EDGE_FADE_MIN) * Math.min(1, distFromEdge / EDGE_FADE_WIDTH)
  return middle * edge
}

// stratified placement: invert the density CDF at evenly spaced (lightly
// jittered) quantiles so strands spread out without random clumping.
const CDF_STEPS = 400
const DENSITY_CDF = (() => {
  const cdf = [0]
  for (let k = 1; k <= CDF_STEPS; k++) cdf.push(cdf[k - 1] + densityWeight((k - 0.5) / CDF_STEPS))
  return cdf.map((v) => v / cdf[CDF_STEPS])
})()

function sampleXPct(i) {
  const u = (i + 0.2 + seededRandom(i * 97.7) * 0.6) / STRAND_COUNT
  let k = 1
  while (k < CDF_STEPS && DENSITY_CDF[k] < u) k++
  const span = DENSITY_CDF[k] - DENSITY_CDF[k - 1] || 1
  return (k - 1 + (u - DENSITY_CDF[k - 1]) / span) / CDF_STEPS
}

// golden-ratio sequence: neighbouring strands get very different lengths,
// so the tips are spread through the strip instead of bunching.
const GOLDEN = 0.6180339887
function lengthFrac(i) {
  return (i * GOLDEN + seededRandom(i * 3.1) * 0.08) % 1
}

// intro: lines grow down (staggered), and each leaf/flower blooms in right
// as the growing tip reaches its spot on the branch, instead of waiting for
// every line to finish landing first.
const GROW_STAGGER = 0.45
const GROW_DURATION = 0.8
const BLOOM_STAGGER = 0.12
const BLOOM_DURATION = 0.45

// lake: fixed pixel dims matching the CSS height, so the mirrored reflection
// svg lines up exactly with the real strand coordinates above it.
const CONTAINER_HEIGHT = 420
const LAKE_HEIGHT = 220
const LAKE_TOP = CONTAINER_HEIGHT - LAKE_HEIGHT
const MOUNTAIN_HEIGHT = 130

// a handful of fixed spots where a concentric ripple periodically expands
// and fades, so ripples surface "every so often" rather than continuously.
// this is a shallow, angled view of the water rather than looking straight
// down, so each ring is flattened into an ellipse: spots nearer the far/
// mountain edge (lower topPct) are viewed at more of a glancing angle and
// get squished flatter, spots nearer the front read rounder.
const RIPPLE_SPOT_COUNT = 7
const RIPPLE_SPOTS = Array.from({ length: RIPPLE_SPOT_COUNT }, (_, i) => {
  const topPct = 22 + seededRandom(i * 19.1) * 68
  return {
    leftPct: 4 + seededRandom(i * 12.4) * 92,
    topPct,
    squish: 0.2 + (topPct / 100) * 0.45,
    size: 90 + seededRandom(i * 6.6) * 150,
    duration: 9 + seededRandom(i * 3.3) * 6,
    delay: seededRandom(i * 8.8) * 14,
  }
})

// lilypads scattered across the water, same perspective-squish idea as the
// ripples: pads nearer the far edge are flatter/smaller, nearer the front
// are rounder/bigger.
const LILYPAD_COUNT = 9
const LILYPADS = Array.from({ length: LILYPAD_COUNT }, (_, i) => {
  const topPct = 20 + seededRandom(i * 14.6 + 3) * 72
  return {
    leftPct: 3 + seededRandom(i * 9.3 + 1) * 94,
    topPct,
    squish: 0.2 + (topPct / 100) * 0.45,
    size: (40 + (topPct / 100) * 46) * (0.85 + seededRandom(i * 5.5) * 0.3),
    rotation: seededRandom(i * 7.1) * 360,
    bobDuration: 3.5 + seededRandom(i * 4.4) * 2.5,
    bobDelay: seededRandom(i * 6.2) * 4,
  }
})

// a few small fish drifting back and forth beneath the surface, same
// perspective-squish idea as everything else in the lake
const FISH_COUNT = 4
const FISH = Array.from({ length: FISH_COUNT }, (_, i) => {
  const topPct = 25 + seededRandom(i * 11.3 + 5) * 60
  const direction = seededRandom(i * 6.9) < 0.5 ? 1 : -1
  return {
    topPct,
    direction,
    squish: 0.35 + (topPct / 100) * 0.4,
    size: (26 + (topPct / 100) * 20) * (0.85 + seededRandom(i * 5.1) * 0.3),
    duration: 16 + seededRandom(i * 4.6) * 10,
    delay: seededRandom(i * 8.2) * 12,
    color: ['#c98a4b', '#7a8b6f', '#b0743f'][i % 3],
  }
})

const easeOutCubic = (x) => 1 - (1 - x) ** 3
const easeOutBack = (x) => {
  const c = 1.9
  return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2
}
const clamp01 = (x) => Math.min(1, Math.max(0, x))

// mid-point (control) spring is stiffer/quicker; the tip spring is looser
// and under-damped so it lags behind and overshoots, giving the curve a
// whip-like trailing flow instead of the whole line snapping as one rigid unit.
const MID_STIFFNESS = 55
const MID_DAMPING = 9
const TIP_STIFFNESS = 22
const TIP_DAMPING = 5

const LEAF_COLORS = ['#3f6e42', '#5c8f52', '#2e5330', '#79a862', '#4d7a4e']
const BLOB_FLOWER_COLORS = ['#ffffff', '#fbfaf5', '#f3f1e8', '#f7f4e9', '#f0c948', '#f6dd7a']

function seededRandom(seed) {
  const x = Math.sin(seed) * 10000
  return x - Math.floor(x)
}

function quadPoint(p0, p1, p2, t) {
  const mt = 1 - t
  return {
    x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
    y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
  }
}

// derivative of the quadratic bezier: gives the branch's local direction at
// t, so each leaf can be rotated to lie along the branch instead of at a
// fixed angle
function quadTangent(p0, p1, p2, t) {
  const mt = 1 - t
  return {
    x: 2 * mt * (p1.x - p0.x) + 2 * t * (p2.x - p1.x),
    y: 2 * mt * (p1.y - p0.y) + 2 * t * (p2.y - p1.y),
  }
}

// sleek, pointed willow-leaf shape (a lens/vesica outline) instead of a
// round blob: pointed at the tip, slightly bowed to one side for a more
// hand-drawn, organic look. Anchored at its base (0,0) rather than centered,
// so it can be attached directly to a point on the branch instead of
// floating around it.
function makeLeafPath(length, seed) {
  const width = length * (0.14 + seededRandom(seed * 2.1) * 0.08)
  const bow = (seededRandom(seed * 3.7) - 0.5) * length * 0.22
  const mid = length * 0.55
  return `M 0 0 Q ${width + bow} ${mid} 0 ${length} Q ${-width + bow} ${mid} 0 0 Z`
}

// irregular round blob (the original flower shape), kept as an alternate
// look so a portion of branches show clustered round flowers instead of
// the sleek pointed leaves
function makeBlobPath(radius, seed) {
  const points = 6 + Math.floor(seededRandom(seed * 5.5) * 3)
  const angleStep = (Math.PI * 2) / points
  const pts = []
  for (let k = 0; k < points; k++) {
    const angle = k * angleStep + seededRandom(seed + k * 1.3) * 0.4
    const r = radius * (0.65 + seededRandom(seed + k * 3.3) * 0.6)
    pts.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r })
  }

  const startMid = {
    x: (pts[0].x + pts[points - 1].x) / 2,
    y: (pts[0].y + pts[points - 1].y) / 2,
  }
  let d = `M ${startMid.x} ${startMid.y} `
  for (let k = 0; k < points; k++) {
    const cur = pts[k]
    const next = pts[(k + 1) % points]
    const mid = { x: (cur.x + next.x) / 2, y: (cur.y + next.y) / 2 }
    d += `Q ${cur.x} ${cur.y} ${mid.x} ${mid.y} `
  }
  return `${d}Z`
}

// roughly this fraction of individual leaf spots become round irregular
// flowers instead, scattered here and there across any given branch
const BLOB_FLOWER_CHANCE = 0.4

export default function WillowStrip() {
  const containerRef = useRef(null)
  const pathRefs = useRef([])
  const flowerRefs = useRef([])
  const mouseRef = useRef({ x: -9999, y: -9999 })
  const springRef = useRef([])

  const strands = useRef(
    Array.from({ length: STRAND_COUNT }, (_, i) => {
      const xPct = sampleXPct(i)
      const flowerCount = 26 + Math.floor(seededRandom(i * 17.2) * 26)

      return {
        xPct: Math.min(0.98, Math.max(0.02, xPct)),
        lengthPct: 0.44 + lengthFrac(i) * 0.48,
        growDelay: seededRandom(i * 8.3) * GROW_STAGGER,
        phase: seededRandom(i * 7.7) * Math.PI * 2,
        speed: 0.5 + seededRandom(i * 5.3) * 0.5,
        idleAmp: 8 + seededRandom(i * 2.9) * 10,
        strokeWidth: 1 + seededRandom(i * 4.4) * 1.2,
        flowers: Array.from({ length: flowerCount }, (_, fi) => {
          const seed = i * 31.7 + fi * 9.1
          const leafLength = 16 + seededRandom(seed * 3.1) * 18
          const blobRadius = 1.8 + seededRandom(seed * 3.1) * 2.2
          // most spots on a branch are leaves, with the occasional flower
          // scattered in here and there, mixed on the same branch rather
          // than whole branches being one or the other
          const isBlobFlower = seededRandom(seed * 21.6) < BLOB_FLOWER_CHANCE
          return {
            t: (fi + 0.15 + seededRandom(seed) * 0.7) / flowerCount,
            bloomDelay: seededRandom(seed * 6.1) * BLOOM_STAGGER,
            // tiny jitter only, so the leaf's base stays right on the branch
            // line instead of floating off to the side of it
            offsetX: (seededRandom(seed * 1.7) - 0.5) * (isBlobFlower ? 9 : 3),
            offsetY: (seededRandom(seed * 2.3) - 0.5) * (isBlobFlower ? 5 : 3),
            // splay well away from the branch's own direction (instead of
            // lying flush along it) so leaves lift outward rather than
            // clumping flat against the line; sign alternates which side.
            // round blobs don't need this - any rotation looks the same.
            splay: isBlobFlower
              ? 0
              : (seededRandom(seed * 8.4) < 0.5 ? -1 : 1) * (20 + seededRandom(seed * 9.9) * 25),
            angleJitter: isBlobFlower ? 0 : (seededRandom(seed * 8.4) - 0.5) * 20,
            color: isBlobFlower
              ? BLOB_FLOWER_COLORS[Math.floor(seededRandom(seed * 4.9) * BLOB_FLOWER_COLORS.length)]
              : LEAF_COLORS[Math.floor(seededRandom(seed * 4.9) * LEAF_COLORS.length)],
            shapePath: isBlobFlower ? makeBlobPath(blobRadius, seed) : makeLeafPath(leafLength, seed),
          }
        }),
      }
    })
  ).current

  useEffect(() => {
    const el = containerRef.current
    springRef.current = strands.map(() => ({ midPos: 0, midVel: 0, tipPos: 0, tipVel: 0 }))

    function handleMove(e) {
      const rect = el.getBoundingClientRect()
      mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top }
    }

    function handleLeave() {
      mouseRef.current = { x: -9999, y: -9999 }
    }

    el.addEventListener('mousemove', handleMove)
    el.addEventListener('mouseleave', handleLeave)

    const start = performance.now()
    let lastTime = start
    let rafId

    function tick(now) {
      const t = (now - start) / 1000
      const dt = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now
      const rect = el.getBoundingClientRect()
      const { width, height } = rect
      const mouse = mouseRef.current

      strands.forEach((s, i) => {
        const baseX = s.xPct * width
        const idle = Math.sin(t * s.speed + s.phase) * s.idleAmp

        const dx = baseX - mouse.x
        const dist = Math.hypot(dx, mouse.y - height * 0.4)
        let push = 0
        if (dist < INFLUENCE_RADIUS) {
          const strength = (1 - dist / INFLUENCE_RADIUS) ** 2
          push = Math.sign(dx || 1) * strength * 150
        }

        const target = idle + push
        const spring = springRef.current[i]

        const midAccel = (target - spring.midPos) * MID_STIFFNESS - spring.midVel * MID_DAMPING
        spring.midVel += midAccel * dt
        spring.midPos += spring.midVel * dt

        // the tip chases the mid point's position (not the raw target directly),
        // which is what creates the trailing/lag flow down the strand
        const tipAccel = (spring.midPos - spring.tipPos) * TIP_STIFFNESS - spring.tipVel * TIP_DAMPING
        spring.tipVel += tipAccel * dt
        spring.tipPos += spring.tipVel * dt

        const grow = easeOutCubic(clamp01((t - s.growDelay) / GROW_DURATION))
        const fullY = s.lengthPct * height
        const bottomY = fullY * grow
        const p0 = { x: baseX, y: 0 }
        const p1 = { x: baseX + spring.midPos, y: bottomY * 0.5 }
        const p2 = { x: baseX + spring.tipPos, y: bottomY }

        const path = pathRefs.current[i]
        if (path) {
          path.setAttribute('d', `M ${p0.x} ${p0.y} Q ${p1.x} ${p1.y} ${p2.x} ${p2.y}`)
        }

        const flowerNodes = flowerRefs.current[i]
        if (flowerNodes) {
          s.flowers.forEach((f, fi) => {
            const pt = quadPoint(p0, p1, p2, f.t)
            const node = flowerNodes[fi]
            if (node) {
              // bloom starts right as the growing tip passes this spot on
              // the branch, so leaves/flowers pop in while the line is still
              // coming down rather than waiting for it to fully land
              const reachTime = s.growDelay + f.t * GROW_DURATION
              const bloom = easeOutBack(clamp01((t - reachTime - f.bloomDelay) / BLOOM_DURATION))
              const tangent = quadTangent(p0, p1, p2, f.t)
              const angle =
                (Math.atan2(tangent.y, tangent.x) * 180) / Math.PI - 90 + f.splay + f.angleJitter
              node.setAttribute(
                'transform',
                `translate(${pt.x + f.offsetX} ${pt.y + f.offsetY}) rotate(${angle}) scale(${bloom})`
              )
            }
          })
        }
      })

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)

    return () => {
      el.removeEventListener('mousemove', handleMove)
      el.removeEventListener('mouseleave', handleLeave)
      cancelAnimationFrame(rafId)
    }
  }, [strands])

  return (
    <div className="willow-strip" ref={containerRef}>
      <div className="willow-strip__mountains" style={{ bottom: `${LAKE_HEIGHT}px`, height: `${MOUNTAIN_HEIGHT}px` }}>
        <svg viewBox="0 0 400 130" preserveAspectRatio="none" className="willow-strip__mountains-svg">
          <path
            className="willow-strip__mountain willow-strip__mountain--far"
            d="M0 100 L40 55 L75 85 L115 40 L160 90 L205 50 L250 95 L290 60 L330 92 L370 65 L400 100 L400 130 L0 130 Z"
          />
          <path
            className="willow-strip__mountain willow-strip__mountain--near"
            d="M0 115 L55 75 L100 105 L150 65 L195 110 L245 80 L290 112 L340 78 L400 115 L400 130 L0 130 Z"
          />
        </svg>
      </div>

      <div className="willow-strip__lake">
        <svg
          className="willow-strip__lake-reflection"
          style={{ top: `${-(CONTAINER_HEIGHT - LAKE_HEIGHT)}px`, height: `${CONTAINER_HEIGHT}px` }}
        >
          <defs>
            <filter id="willow-water-ripple" x="-20%" y="-20%" width="140%" height="140%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.012 0.05"
                numOctaves="2"
                seed="4"
                result="noise"
              >
                <animate
                  attributeName="baseFrequency"
                  values="0.012 0.05;0.018 0.07;0.012 0.05"
                  dur="7s"
                  repeatCount="indefinite"
                />
              </feTurbulence>
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="14" />
            </filter>
          </defs>
          <g transform={`translate(0, ${2 * LAKE_TOP}) scale(1, -1)`} filter="url(#willow-water-ripple)">
            <use href="#willow-strands" />
          </g>
        </svg>
        <div className="willow-strip__lake-tint" />
        <svg className="willow-strip__lake-surface">
          <defs>
            <filter id="willow-surface-ripple" x="-30%" y="-30%" width="160%" height="160%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.008 0.03"
                numOctaves="2"
                seed="9"
                result="surfaceNoise"
              >
                <animate
                  attributeName="baseFrequency"
                  values="0.008 0.03;0.011 0.045;0.008 0.03"
                  dur="10s"
                  repeatCount="indefinite"
                />
              </feTurbulence>
              <feDisplacementMap in="SourceGraphic" in2="surfaceNoise" scale="22" />
            </filter>
            <radialGradient id="willow-surface-glint" cx="50%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
              <stop offset="60%" stopColor="#ffffff" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect
            width="100%"
            height="100%"
            fill="url(#willow-surface-glint)"
            filter="url(#willow-surface-ripple)"
          />
        </svg>
        {RIPPLE_SPOTS.map((r, ri) => (
          <span
            key={ri}
            className="willow-strip__ripple"
            style={{
              left: `${r.leftPct}%`,
              top: `${r.topPct}%`,
              width: `${r.size}px`,
              height: `${r.size}px`,
              '--willow-ripple-duration': `${r.duration}s`,
              '--willow-ripple-delay': `${r.delay + 0.3}s`,
              '--willow-ripple-squish': r.squish,
            }}
          >
            <i className="willow-strip__ripple-ring" />
            <i className="willow-strip__ripple-ring" />
            <i className="willow-strip__ripple-ring" />
          </span>
        ))}

        {LILYPADS.map((p, pi) => (
          <div
            key={pi}
            className="willow-strip__lilypad"
            style={{
              left: `${p.leftPct}%`,
              top: `${p.topPct}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              '--willow-lilypad-squish': p.squish,
            }}
          >
            <div
              className="willow-strip__lilypad-float"
              style={{
                animationDuration: `${p.bobDuration}s`,
                animationDelay: `${p.bobDelay}s`,
              }}
            >
              <svg viewBox="0 0 40 40" style={{ transform: `rotate(${p.rotation}deg)` }}>
                <path
                  d="M20 20 L36 13 A17 17 0 1 1 20 3 Z"
                  fill="#3f6b45"
                  opacity="0.75"
                />
              </svg>
            </div>
          </div>
        ))}

        {FISH.map((f, fi) => (
          <div
            key={fi}
            className="willow-strip__fish-track"
            style={{
              top: `${f.topPct}%`,
              '--willow-fish-squish': f.squish,
              '--willow-fish-direction': f.direction,
            }}
          >
            <div
              className="willow-strip__fish"
              style={{
                width: `${f.size}px`,
                height: `${f.size * 0.45}px`,
                animationDuration: `${f.duration}s`,
                animationDelay: `${f.delay}s`,
                animationDirection: f.direction === -1 ? 'reverse' : 'normal',
              }}
            >
              <svg viewBox="0 0 40 18">
                <path
                  d="M2 9 Q10 0 26 4 Q34 6 38 2 Q35 9 38 16 Q34 12 26 14 Q10 18 2 9 Z"
                  fill={f.color}
                  opacity="0.7"
                />
              </svg>
            </div>
          </div>
        ))}
      </div>

      <svg className="willow-strip__svg">
        <g id="willow-strands">
          {strands.map((s, i) => (
            <g key={i}>
              <path
                ref={(node) => (pathRefs.current[i] = node)}
                className="willow-strip__branch"
                style={{ strokeWidth: s.strokeWidth }}
              />
              {s.flowers.map((f, fi) => (
                <path
                  key={fi}
                  ref={(node) => {
                    if (!flowerRefs.current[i]) flowerRefs.current[i] = []
                    flowerRefs.current[i][fi] = node
                  }}
                  d={f.shapePath}
                  fill={f.color}
                  className="willow-strip__flower"
                />
              ))}
            </g>
          ))}
        </g>
      </svg>
    </div>
  )
}
