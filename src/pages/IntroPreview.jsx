import { useState } from 'react'
import IntroSplash from '../components/IntroSplash.jsx'

export default function IntroPreview() {
  const [playKey, setPlayKey] = useState(0)

  return (
    <div style={{ padding: '2rem 0' }}>
      <h1>Intro animation preview</h1>
      <p style={{ color: 'var(--muted)' }}>
        Dev-only page for iterating on the intro. Click replay to run it again
        without reloading the site.
      </p>
      <button
        type="button"
        onClick={() => setPlayKey((k) => k + 1)}
        style={{
          padding: '0.6rem 1.2rem',
          border: '1px solid var(--border)',
          borderRadius: '4px',
          background: 'transparent',
          cursor: 'pointer',
          fontSize: '1rem',
        }}
      >
        ▶ Replay
      </button>

      <div
        style={{
          position: 'relative',
          marginTop: '2rem',
          height: '400px',
          border: '1px solid var(--border)',
          borderRadius: '8px',
          overflow: 'hidden',
        }}
      >
        <IntroSplash key={playKey} contained />
      </div>
    </div>
  )
}
