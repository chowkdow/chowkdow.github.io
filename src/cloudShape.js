// Shared cumulus cloud shape, used by both the hero scene and the
// /preview/clouds tuning page so what you tune there is exactly what the
// hero draws.
//
// A cloud is a wide arc of overlapping lobes, lifted higher in the middle
// and flattened along the bottom, over one solid body ellipse. All the
// randomness comes from a seeded generator, so a given seed always gives
// the same silhouette.

// the hero's clouds: each is an anchor point (x, width, height, all as
// fractions of the canvas) plus a drift speed. Evenly spaced around one
// shared loop, all at the same speed, so the formation keeps its spacing
// forever - some open sky between clouds is fine, it just shouldn't open
// up into one big empty stretch.
const CLOUD_SPACING = 0.45
const CLOUD_SPEED = 0.6
// sink: how far below the ridge (at the cloud's own current x) its base
// sits, as a fraction of height - the base itself tracks the ridge curve
// as the cloud drifts, so it always overlaps the hill, never gaps above it.
// seed: pin a cloud to one exact silhouette (pick one at /preview/clouds);
// leave it out and that cloud gets a fresh random shape on every page load
export const CLOUD_DEFS = [
  { xFrac: 0, sink: 0.12, wFrac: 0.46, hFrac: 0.32, speed: CLOUD_SPEED },
  { xFrac: CLOUD_SPACING, sink: 0.1, wFrac: 0.36, hFrac: 0.22, speed: CLOUD_SPEED },
  { xFrac: CLOUD_SPACING * 2, sink: 0.14, wFrac: 0.4, hFrac: 0.28, speed: CLOUD_SPEED },
]

// reference hero size the clouds are designed at (and the preview page
// draws at). Cloud height follows the hero's height but width follows its
// width, so on screens wider than this the puffs would spread apart and
// open gaps between them - cloudSize caps the width at these proportions
export const CLOUD_REF_W = 1280
export const CLOUD_REF_H = 420

// a cloud's width and height in px for a w x h hero
export function cloudSize(def, w, h) {
  const cloudH = def.hFrac * h
  const maxW = def.wFrac * CLOUD_REF_W * (h / CLOUD_REF_H)
  return [Math.min(def.wFrac * w, maxW), cloudH]
}

export const CLOUD_SHAPE = {
  lobes: 7, // puffs across the top arc
  liftMin: 0.88, // random range for how high each top puff sits
  liftMax: 1.08,
  lobeSize: 0.3, // puff radius at the edges, as a fraction of cloud height
  lobeSizeLift: 0.24, // extra radius added toward the middle
  lobeJitter: 0.15, // +/- random variation in puff radius
  baseLobes: 4, // puffs along the flat bottom edge
  baseSpread: 0.85, // how wide the bottom row spans, as a fraction of cloud width
  baseSize: 0.3, // bottom puff radius, as a fraction of cloud height
  baseJitter: 0.1,
  bodyWidth: 2.3, // body ellipse radius = cloud width / this
  bodyHeight: 0.52, // body ellipse radius, as a fraction of cloud height
}

export const randomSeed = () => 1 + Math.floor(Math.random() * 99999)

// mulberry32: tiny, fast seeded PRNG
function seeded(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// cloudW / cloudH: the cloud's width and height in px. Returns pixel
// offsets relative to the cloud's anchor (bottom-centre), plus `reach`,
// how far the silhouette extends either side of the anchor.
export function buildCloudShape(cloudW, cloudH, seed, p = CLOUD_SHAPE) {
  const r = seeded(seed)
  const rand = (a, b) => a + r() * (b - a)

  const bodyRx = cloudW / p.bodyWidth
  const bodyRy = cloudH * p.bodyHeight
  const bodyCy = -cloudH * 0.42

  const lobes = Array.from({ length: p.lobes }, (_, i) => {
    const tpos = p.lobes > 1 ? i / (p.lobes - 1) : 0.5 // 0..1 across the cloud's width
    const lift = Math.sin(tpos * Math.PI) // 0 at the edges, 1 in the middle
    return {
      lx: (tpos - 0.5) * cloudW,
      ly: -lift * cloudH * rand(p.liftMin, p.liftMax),
      lr: cloudH * (p.lobeSize + p.lobeSizeLift * lift) * rand(1 - p.lobeJitter, 1 + p.lobeJitter),
    }
  })
  // a lower row tucked along the base, so the bottom reads as one
  // flattened edge instead of a row of separate bumps
  const baseLobes = Array.from({ length: p.baseLobes }, (_, i) => {
    const tpos = p.baseLobes > 1 ? i / (p.baseLobes - 1) : 0.5
    return {
      lx: (tpos - 0.5) * cloudW * p.baseSpread,
      ly: -cloudH * 0.1,
      lr: cloudH * p.baseSize * rand(1 - p.baseJitter, 1 + p.baseJitter),
    }
  })
  const allLobes = lobes.concat(baseLobes)
  const reach = Math.max(bodyRx, ...allLobes.map((lb) => Math.abs(lb.lx) + lb.lr * 1.12))

  return { bodyRx, bodyRy, bodyCy, lobes: allLobes, reach }
}

// fills the silhouette with the current fillStyle, anchored at the origin
export function fillCloudShape(ctx, shape) {
  // solid body first, so the middle of the cloud is never see-through
  // between the outlining puffs
  ctx.beginPath()
  ctx.ellipse(0, shape.bodyCy, shape.bodyRx, shape.bodyRy, 0, 0, Math.PI * 2)
  ctx.fill()
  for (const lb of shape.lobes) {
    ctx.beginPath()
    ctx.ellipse(lb.lx, lb.ly, lb.lr * 1.12, lb.lr, 0, 0, Math.PI * 2)
    ctx.fill()
  }
}
