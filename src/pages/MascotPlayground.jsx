import { useEffect, useRef, useState } from 'react'
import { AristotleAnimated } from '../components/aristotle/AristotleAnimated.tsx'
import './MascotPlayground.css'

// a playground for the Aristotle apple: pick a pose, size and background,
// then press H to hide the controls and screen-record the stage
const STATES = ['default', 'thinking', 'drawing', 'reading', 'writing', 'sleeping', 'celebrating']
const BACKGROUNDS = ['#ffffff', '#f9f1e8', '#f4f4f4', '#1a1a1a', '#6ba8e8']

// the recorded animation, looped: it looks around, has a think, then
// reads. Each step starts `at` ms into the loop; `look` steers the
// pupils toward a point (dx, dy) away from the face, in apple-widths
const SEQUENCE = [
  { at: 0, state: 'default', look: [-1, 0.1] },
  { at: 1100, look: [1, 0.15] },
  { at: 2200, look: [0.15, 1] },
  { at: 3000, state: 'thinking' },
  { at: 7600, state: 'reading' },
]
const SEQUENCE_MS = 12500

// ?bg=ececea&size=320&play in the URL sets the background and size and
// starts the sequence straight away (for recording it)
const PARAMS = new URLSearchParams(window.location.search)

export default function MascotPlayground() {
  const [state, setState] = useState('default')
  const [size, setSize] = useState(Number(PARAMS.get('size')) || 320)
  const [bg, setBg] = useState(PARAMS.get('bg') ? `#${PARAMS.get('bg')}` : BACKGROUNDS[0])
  const [wobble, setWobble] = useState(false)
  const [trackCursor, setTrackCursor] = useState(true)
  const [autoBlink, setAutoBlink] = useState(true)
  const [breathe, setBreathe] = useState(true)
  const [shadow, setShadow] = useState(true)
  const [hidden, setHidden] = useState(PARAMS.has('play'))
  const [playing, setPlaying] = useState(PARAMS.has('play'))
  const stageRef = useRef(null)

  // the sequence: the pupils follow the mouse, so it steers them with
  // made-up mouse moves (keep the real mouse still while it plays)
  useEffect(() => {
    if (!playing) return
    const timers = []
    const look = ([dx, dy]) => {
      const r = stageRef.current?.getBoundingClientRect()
      if (!r) return
      const x = r.left + r.width / 2 + dx * r.width
      const y = r.top + r.height / 2 + dy * r.width
      window.dispatchEvent(new MouseEvent('mousemove', { clientX: x, clientY: y }))
    }
    const run = () => {
      for (const step of SEQUENCE) {
        timers.push(setTimeout(() => {
          if (step.state) setState(step.state)
          if (step.look) look(step.look)
          if (step.wobble) setWobble(true)
        }, step.at))
      }
      timers.push(setTimeout(run, SEQUENCE_MS))
    }
    setTrackCursor(true)
    setWobble(false)
    run()
    return () => timers.forEach(clearTimeout)
  }, [playing])

  const togglePlay = () => {
    setPlaying((p) => !p)
    setHidden(!playing) // starting hides the panel, ready to record
  }

  const togglePlayRef = useRef(togglePlay)
  togglePlayRef.current = togglePlay

  // H hides / shows the controls (for recording); P plays / stops the
  // sequence; 1-7 pick a pose
  useEffect(() => {
    const onKey = (e) => {
      if (e.target instanceof HTMLInputElement) return
      if (e.key === 'h' || e.key === 'H') setHidden((h) => !h)
      if (e.key === 'p' || e.key === 'P') togglePlayRef.current()
      const i = Number(e.key) - 1
      if (i >= 0 && i < STATES.length) setState(STATES[i])
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="mascot-pg" style={{ background: bg }}>
      <div className="mascot-pg__stage" ref={stageRef}>
        <AristotleAnimated
          width={size}
          state={state}
          wobble={wobble}
          onWobbleEnd={() => setWobble(false)}
          trackCursor={trackCursor}
          autoBlink={autoBlink}
          breathe={breathe}
          showShadow={shadow}
          priority
        />
      </div>

      {!hidden && (
        <aside className="mascot-pg__panel">
          <div className="mascot-pg__row">
            {STATES.map((s, i) => (
              <button key={s} className={s === state ? 'is-on' : ''} onClick={() => setState(s)}>
                <kbd>{i + 1}</kbd> {s}
              </button>
            ))}
          </div>
          <div className="mascot-pg__row">
            <button className={playing ? 'is-on' : ''} onClick={togglePlay}><kbd>P</kbd> {playing ? 'stop' : 'play sequence'}</button>
            <button onClick={() => setWobble(true)}>wobble</button>
            <label><input type="checkbox" checked={trackCursor} onChange={(e) => setTrackCursor(e.target.checked)} /> follow cursor</label>
            <label><input type="checkbox" checked={autoBlink} onChange={(e) => setAutoBlink(e.target.checked)} /> blink</label>
            <label><input type="checkbox" checked={breathe} onChange={(e) => setBreathe(e.target.checked)} /> breathe</label>
            <label><input type="checkbox" checked={shadow} onChange={(e) => setShadow(e.target.checked)} /> shadow</label>
          </div>
          <div className="mascot-pg__row">
            <label>size <input type="range" min="120" max="640" value={size} onChange={(e) => setSize(Number(e.target.value))} /> {size}px</label>
            {BACKGROUNDS.map((c) => (
              <button key={c} className={`mascot-pg__swatch${c === bg ? ' is-on' : ''}`} style={{ background: c }} onClick={() => setBg(c)} aria-label={`background ${c}`} />
            ))}
            <input type="color" value={bg} onChange={(e) => setBg(e.target.value)} />
          </div>
          <p className="mascot-pg__hint">Click the apple to blink + wobble · <kbd>P</kbd> plays the look around → think → read loop and hides this panel · <kbd>H</kbd> hides / shows it</p>
        </aside>
      )}
    </div>
  )
}
