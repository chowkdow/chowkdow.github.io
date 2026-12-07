import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CLOUD_DEFS,
  CLOUD_REF_H as REF_H,
  CLOUD_REF_W as REF_W,
  CLOUD_SHAPE,
  buildCloudShape,
  cloudSize,
  fillCloudShape,
  randomSeed,
} from '../cloudShape.js'
import './CloudPreview.css'

// tuning page for the hero's cloud silhouettes. Every tile is drawn with
// the same buildCloudShape the hero uses, at the hero's own proportions,
// with the hill covering the part of the cloud the hero hides.

const TILE_W = 280
const TILE_H = 120
const TILE_SCALE = TILE_W / 820 // same scale for every row, so sizes compare honestly
const TILE_RIDGE = 0.78 // where the hill line sits in each tile, from the top
const PER_ROW = 8
const SKY_TOP = '#2a7fd8' // matches the hero's day sky gradient
const SKY_LOW = '#b4e4f2'
const HILL_TOP = '#adcb67' // and its ground
const HILL_LOW = '#5f9b42'

// slider ranges for each CLOUD_SHAPE setting
const CONTROLS = [
  { key: 'lobes', label: 'Top puffs', min: 3, max: 12, step: 1 },
  { key: 'liftMin', label: 'Puff height (min)', min: 0.4, max: 1.4, step: 0.01 },
  { key: 'liftMax', label: 'Puff height (max)', min: 0.4, max: 1.6, step: 0.01 },
  { key: 'lobeSize', label: 'Puff size at edges', min: 0.1, max: 0.6, step: 0.01 },
  { key: 'lobeSizeLift', label: 'Extra puff size in middle', min: 0, max: 0.6, step: 0.01 },
  { key: 'lobeJitter', label: 'Puff size randomness', min: 0, max: 0.5, step: 0.01 },
  { key: 'baseLobes', label: 'Bottom puffs', min: 0, max: 8, step: 1 },
  { key: 'baseSpread', label: 'Bottom row width', min: 0.3, max: 1.2, step: 0.01 },
  { key: 'baseSize', label: 'Bottom puff size', min: 0.1, max: 0.6, step: 0.01 },
  { key: 'baseJitter', label: 'Bottom puff randomness', min: 0, max: 0.5, step: 0.01 },
  { key: 'bodyWidth', label: 'Body narrowness', min: 1.5, max: 4, step: 0.05 },
  { key: 'bodyHeight', label: 'Body height', min: 0.2, max: 0.9, step: 0.01 },
]

const freshSeeds = () => CLOUD_DEFS.map(() => Array.from({ length: PER_ROW }, randomSeed))

function CloudTile({ def, seed, params, picked, onPick }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = TILE_W * dpr
    canvas.height = TILE_H * dpr
    const ctx = canvas.getContext('2d')
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const sky = ctx.createLinearGradient(0, 0, 0, TILE_H * TILE_RIDGE)
    sky.addColorStop(0, SKY_TOP)
    sky.addColorStop(1, SKY_LOW)
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, TILE_W, TILE_H)

    const ridgeY = TILE_H * TILE_RIDGE
    const shape = buildCloudShape(...cloudSize(def, REF_W, REF_H), seed, params)
    ctx.save()
    ctx.translate(TILE_W / 2, ridgeY + def.sink * REF_H * TILE_SCALE)
    ctx.scale(TILE_SCALE, TILE_SCALE)
    ctx.fillStyle = '#ffffff'
    fillCloudShape(ctx, shape)
    ctx.restore()

    const hill = ctx.createLinearGradient(0, ridgeY, 0, TILE_H)
    hill.addColorStop(0, HILL_TOP)
    hill.addColorStop(1, HILL_LOW)
    ctx.fillStyle = hill
    ctx.fillRect(0, ridgeY, TILE_W, TILE_H - ridgeY)
  }, [def, seed, params])

  return (
    <button
      type="button"
      className={`cloud-tile${picked ? ' is-picked' : ''}`}
      onClick={onPick}
      aria-pressed={picked}
    >
      <canvas ref={ref} className="cloud-tile__canvas" aria-hidden="true" />
      <span className="cloud-tile__seed">
        {picked ? 'Pinned · ' : ''}#{seed}
      </span>
    </button>
  )
}

export default function CloudPreview() {
  const [params, setParams] = useState(CLOUD_SHAPE)
  const [seeds, setSeeds] = useState(freshSeeds)
  const [picked, setPicked] = useState(() => CLOUD_DEFS.map((d) => d.seed ?? null))
  const [copied, setCopied] = useState(false)

  // a pinned seed always stays visible in its row, even after a shuffle
  const rows = seeds.map((row, i) => (picked[i] && !row.includes(picked[i]) ? [picked[i], ...row.slice(1)] : row))

  const setParam = (key, value) => setParams((p) => ({ ...p, [key]: value }))
  const togglePick = (row, seed) => setPicked((p) => p.map((s, i) => (i === row ? (s === seed ? null : seed) : s)))

  const summary = useMemo(() => {
    const seedLines = picked.map((s, i) => `  cloud ${i + 1}: ${s ?? 'random each load'}`).join('\n')
    const shapeLines = Object.entries(params)
      .map(([k, v]) => `  ${k}: ${v},${v !== CLOUD_SHAPE[k] ? ' // changed' : ''}`)
      .join('\n')
    return `Seeds\n${seedLines}\n\nCLOUD_SHAPE = {\n${shapeLines}\n}`
  }, [params, picked])

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(summary)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <main className="cloud-preview">
      <header className="cloud-preview__intro">
        <h1>Cloud shapes</h1>
        <p>
          Each tile is one random cloud, drawn the same way the hero draws it. The hill covers the part the hero
          hides. Drag the sliders to change every cloud at once, and click a tile to pin that exact shape for
          that cloud.
        </p>
      </header>

      <div className="cloud-preview__layout">
        <aside className="cloud-preview__controls">
          {CONTROLS.map((c) => (
            <label key={c.key} className="cloud-control">
              <span className="cloud-control__row">
                <span>{c.label}</span>
                <output>{params[c.key]}</output>
              </span>
              <input
                type="range"
                min={c.min}
                max={c.max}
                step={c.step}
                value={params[c.key]}
                onChange={(e) => setParam(c.key, Number(e.target.value))}
              />
            </label>
          ))}
          <div className="cloud-preview__buttons">
            <button type="button" onClick={() => setSeeds(freshSeeds())}>
              Shuffle shapes
            </button>
            <button type="button" onClick={() => setParams(CLOUD_SHAPE)}>
              Reset sliders
            </button>
          </div>
        </aside>

        <div className="cloud-preview__rows">
          {CLOUD_DEFS.map((def, i) => (
            <section key={i} className="cloud-row">
              <h2>
                Cloud {i + 1} <span>{i === 0 ? 'largest' : i === 1 ? 'smallest' : 'medium'}</span>
              </h2>
              <div className="cloud-row__grid">
                {rows[i].map((seed) => (
                  <CloudTile
                    key={seed}
                    def={def}
                    seed={seed}
                    params={params}
                    picked={picked[i] === seed}
                    onPick={() => togglePick(i, seed)}
                  />
                ))}
              </div>
            </section>
          ))}

          <section className="cloud-summary">
            <div className="cloud-summary__head">
              <h2>Your picks</h2>
              <button type="button" onClick={copySummary}>
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre>{summary}</pre>
          </section>
        </div>
      </div>
    </main>
  )
}
