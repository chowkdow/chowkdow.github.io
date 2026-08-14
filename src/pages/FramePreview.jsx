import Mascot from '../components/Mascot.jsx'
import { PenTrinket } from '../components/MascotTrinkets.jsx'
import { MASCOT_VARIANTS } from '../mascotVariants.js'
import '../components/Hero.css'

const blueVariant = MASCOT_VARIANTS.find((item) => item.name === 'blue')

const CANDIDATES = [
  { label: 'Current: cream', background: '#f6f3ee' },
  { label: 'Light blue (original)', background: '#eaf4ff' },
  { label: 'Warm white', background: '#faf8f5' },
  { label: 'Soft grey', background: '#f0f1f3' },
  { label: 'Pale sand', background: '#f2ead9' },
  { label: 'Pale mint', background: '#eaf3ee' },
  { label: 'Pale lavender', background: '#f1eef7' },
  { label: 'Soft pink-beige', background: '#f5ece6' },
]

function FrameSample({ label, background }) {
  return (
    <div style={{ marginBottom: '2.5rem' }}>
      <p style={{ margin: '0 0 0.5rem', fontWeight: 600 }}>
        {label} <span style={{ fontWeight: 400, color: '#888' }}>({background})</span>
      </p>
      <div
        className="hero__mascot-frame"
        style={{
          background,
          backgroundImage: 'none',
          marginTop: 0,
        }}
      >
        <div className="hero__mascot-column">
          <div className="hero__mascot-stage">
            <div className="mascot-with-trinket">
              <Mascot size={140} motionPaused bobDisabled {...blueVariant} />
              <PenTrinket className="mascot-trinket mascot-trinket--blue" />
            </div>
          </div>
          <div className="hero__swatches">
            <button type="button" className="hero__swatch" style={{ background: '#2f7ee0' }} aria-pressed="true">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M2.5 7.5L5.5 10.5L11.5 3.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button type="button" className="hero__swatch" style={{ background: '#379256' }} />
            <button type="button" className="hero__swatch" style={{ background: '#d9a824' }} />
            <button type="button" className="hero__swatch" style={{ background: '#b74fd6' }} />
          </div>
        </div>
        <div className="hero__photo-scatter">
          <div className="hero__photo-card-wrap">
            <span className="hero__photo-card-square-shadow hero__photo-card-square--top" style={{ background: '#c9c9c9' }} />
            <span className="hero__photo-card-square hero__photo-card-square--top" style={{ background: '#ffffff' }} />
            <div className="hero__photo-card" style={{ width: '190px', '--tilt': '-7deg' }}>
              <div className="hero__photo-card-media">
                <img src="/photos/photo-1.png" alt="" className="hero__photo-card-img" />
              </div>
              <p className="hero__photo-card-caption">@HammingAI</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function FramePreview() {
  return (
    <div style={{ padding: '2rem 0' }}>
      <h1>Frame background color preview</h1>
      <p style={{ color: 'var(--muted)' }}>
        Dev-only page for comparing candidate backgrounds for the blue mascot frame.
      </p>
      {CANDIDATES.map((candidate) => (
        <FrameSample key={candidate.label} label={candidate.label} background={candidate.background} />
      ))}
    </div>
  )
}
