import { useEffect, useRef, useState } from 'react'
import { AristotleAnimated } from '../components/aristotle/AristotleAnimated.tsx'
import './SessionPreview.css'

// A mock of an Aristotle tutoring session, as a window floating on the
// portfolio's grey (laid out like the real surface in
// tutor/apps/web/v2/products/tutor-session: the tab rail down the left - the
// boards up top, the calculator, uploads and end-session tabs at the bottom -
// the board, the composer dock floating at the bottom, the apple bottom-left
// with its captions over it), with a scripted camera: it starts on the whole screen,
// pushes in on the apple while it talks, thinks and reads, then pulls back
// out. Everything runs off one clock, `t` ms into the loop, so the
// recording's the same every time. ?t=6000 freezes it at that moment.

// the stage is drawn at this size and scaled to fit the window
const W = 1600
const H = 900
const LOOP = 18000

// where the camera looks: [time, centre x, centre y, zoom]. Between two
// keys it eases from one to the next
// (only a quick look at the whole screen, for context: it's small in the
// work card, so most of the loop is up close on the apple)
const CAMERA = [
  [0, W / 2, H / 2, 1],
  [1500, W / 2, H / 2, 1],
  [3300, 420, 676, 3.2],
  [15400, 420, 676, 3.2],
  [17400, W / 2, H / 2, 1],
]

// the apple's pose over time
const POSES = [
  [0, 'default'],
  [7600, 'thinking'],
  [11400, 'reading'],
  [15600, 'default'],
]

// where it looks (dx, dy from its face, in apple-widths), while it's not
// thinking or reading (those move its eyes themselves)
const LOOKS = [
  [0, [4, -3]], // at the board
  [2600, [3, -1.6]],
  [5600, [1, 0.4]], // at the student
  [6600, [-1, 0.2]],
  [15600, [4, -3]],
]

// what it says: [from, to, words]. The words come in one at a time
const CAPTIONS = [
  [400, 7400, "Nice, that's right! Now we've got 3x = 15. What do you think we should do next?"],
  [11800, 15000, 'Let me check the notes from your last session…'],
]

// the board's working, each written in at its time
const WORK = [
  [600, '3x + 5 − 5 = 20 − 5'],
  [1800, '3x = 15'],
]

const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2)

function camera(t) {
  let i = CAMERA.length - 1
  while (i > 0 && CAMERA[i][0] > t) i--
  const a = CAMERA[i]
  const b = CAMERA[Math.min(i + 1, CAMERA.length - 1)]
  const k = b[0] === a[0] ? 0 : ease(Math.min(1, (t - a[0]) / (b[0] - a[0])))
  const zoom = Math.exp(Math.log(a[3]) + (Math.log(b[3]) - Math.log(a[3])) * k)
  return { x: a[1] + (b[1] - a[1]) * k, y: a[2] + (b[2] - a[2]) * k, zoom }
}

const at = (list, t) => {
  let v = list[0][1]
  for (const [from, value] of list) if (t >= from) v = value
  return v
}

const PARAMS = new URLSearchParams(window.location.search)
const FROZEN = PARAMS.has('t') ? Number(PARAMS.get('t')) : null
// (for recording: when the loop started, as a wall-clock time)
window.__sessionLoopStart = null

export default function SessionPreview() {
  const [t, setT] = useState(FROZEN ?? 0)
  const [fit, setFit] = useState(1)
  const faceRef = useRef(null)
  const lookRef = useRef(null)

  // the clock
  useEffect(() => {
    if (FROZEN !== null) return
    const start = performance.now()
    window.__sessionLoopStart = performance.timeOrigin + start
    let raf = requestAnimationFrame(function tick(now) {
      setT((now - start) % LOOP)
      raf = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(raf)
  }, [])

  // scale the stage to the window
  useEffect(() => {
    const onResize = () => setFit(Math.min(window.innerWidth / W, window.innerHeight / H))
    onResize()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // steer its eyes (they follow the mouse, so: made-up mouse moves)
  const look = at(LOOKS, t)
  useEffect(() => {
    if (lookRef.current === look) return
    lookRef.current = look
    const r = faceRef.current?.getBoundingClientRect()
    if (!r) return
    window.dispatchEvent(new MouseEvent('mousemove', {
      clientX: r.left + r.width / 2 + look[0] * r.width,
      clientY: r.top + r.height / 2 + look[1] * r.width,
    }))
  })

  const cam = camera(t)
  const pose = at(POSES, t)
  const caption = CAPTIONS.find(([from, to]) => t >= from && t < to)
  // (one that's just finished keeps its words while it shrinks away)
  const shownCaption = caption ?? [...CAPTIONS].reverse().find(([, to]) => t >= to && t < to + 400)
  // board writing fades away at the very end, ready for the loop
  const reset = t > LOOP - 500

  return (
    <div className="session-pv">
      <div className="session-pv__frame" style={{ width: W * fit, height: H * fit }}>
        <div
          className="session-pv__stage"
          style={{
            width: W,
            height: H,
            transform: `scale(${fit}) translate(${W / 2}px, ${H / 2}px) scale(${cam.zoom}) translate(${-cam.x}px, ${-cam.y}px)`,
          }}
        >
          <div className="session-pv__window">
            {/* the tabs down the left */}
            <aside className="session-pv__rail">
              <div className="session-pv__tabs">
                <span className="session-pv__tab is-active">1</span>
                <span className="session-pv__tab session-pv__tab--board">2</span>
              </div>
              <div className="session-pv__tabs">
                <span className="session-pv__tab"><Icon name="calculator" /></span>
                <span className="session-pv__tab"><Icon name="whiteboard" /></span>
                <span className="session-pv__tab"><Icon name="open-door" /></span>
              </div>
            </aside>

            <div className="session-pv__main">
              <header className="session-pv__bar">
                <span className="session-pv__wordmark" aria-label="Aristotle" />
                <span className="session-pv__sep" aria-hidden="true" />
                <span className="session-pv__subject">Algebra</span>
                <span className="session-pv__timing">30 min session · until 4:30</span>
              </header>

              <div className="session-pv__stage-body">
                <main className="session-pv__board">
                  <p className="session-pv__problem">Solve for <i>x</i>:</p>
                  <p className="session-pv__math session-pv__math--given">3x + 5 = 20</p>
                  {WORK.map(([from, text]) => {
                    const k = reset ? 0 : Math.max(0, Math.min(1, (t - from) / 900))
                    return (
                      <p
                        key={text}
                        className="session-pv__math session-pv__math--ink"
                        style={{ clipPath: `inset(0 ${100 - k * 100}% 0 0)`, opacity: reset ? 0 : 1 }}
                      >
                        {text}
                      </p>
                    )
                  })}
                </main>

                <div className="session-pv__dock">
                  <span className="session-pv__mic" aria-hidden="true" />
                  <span className="session-pv__input">Type a message…</span>
                </div>

          <div className="session-pv__presence">
            <div className="session-pv__caption" data-on={caption ? 'true' : 'false'}>
              {shownCaption && <Words text={shownCaption[2]} since={t - shownCaption[0]} />}
            </div>
            <div ref={faceRef} className="session-pv__mascot">
              <AristotleAnimated width={96} state={pose} trackCursor autoBlink priority />
            </div>
          </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// one of Aristotle's icons (its own SVGs, copied over), drawn in the
// current text colour like the real ones
function Icon({ name }) {
  return <span className="session-pv__icon" style={{ '--icon': `url(/brand/aristotle-session/${name}.svg)` }} />
}

// the caption's words, coming in one at a time like speech
function Words({ text, since }) {
  const words = text.split(' ')
  const shown = Math.min(words.length, Math.floor(since / 170) + 1)
  return (
    <p>
      {words.map((w, i) => (
        <span key={i} style={{ opacity: i < shown ? 1 : 0 }}>{w} </span>
      ))}
    </p>
  )
}
