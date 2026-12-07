import { useEffect, useRef, useState } from 'react'
import { AristotleAnimated } from '../components/aristotle/AristotleAnimated.tsx'
import './SessionPreview.css'

// Version 2 of the Aristotle session animation: no camera moves. It holds on
// the bottom-left of the session (the tab rail, the apple and its captions,
// the board beside it and the edge of the composer) close enough that the
// apple reads clearly, and plays one exchange where every pose has a cause,
// the way the real app picks them (see tutor's resolveTutorMascotPose.ts):
// the student types an answer -> it thinks -> it writes the working on the
// board (drawing) while it talks -> the student solves it -> it celebrates.
// Everything runs off one clock, `t` ms into the loop. ?t=6000 freezes it.

const W = 1600
const H = 900
const LOOP = 17000

// the one fixed shot: centre (in the session's own px) and zoom
const SHOT = { x: 600, y: 580, zoom: 1.8 }

const POSES = [
  [0, 'default'],
  [5800, 'thinking'],
  [7600, 'drawing'],
  [10200, 'default'],
  [12600, 'celebrating'],
  [15800, 'default'],
]

// where it looks while its eyes are free (dx, dy from its face, in
// apple-widths): at the board's working, then down at what the student types
const LOOKS = [
  [0, [3.2, -1.6]],
  [3600, [3.4, 0.5]],
  [10200, [3.4, 0.5]],
  [15800, [3.2, -1.6]],
]

const CAPTIONS = [
  [300, 3500, 'What could we do first to get x on its own?'],
  [8000, 11000, 'Exactly! Taking 5 from both sides leaves 3x = 15.'],
  [12800, 15400, 'You got it, x = 5!'],
]

// what the student types into the composer: [from, sent at, text]
const TYPING = [
  [3600, 5600, 'subtract 5 from both sides?'],
  [11000, 12200, 'so x = 5'],
]

// the working the apple writes on the board, each at its time
const WORK = [
  [7700, '3x + 5 − 5 = 20 − 5'],
  [8900, '3x = 15'],
  [12500, 'x = 5'],
]

const at = (list, t) => {
  let v = list[0][1]
  for (const [from, value] of list) if (t >= from) v = value
  return v
}

const PARAMS = new URLSearchParams(window.location.search)
const FROZEN = PARAMS.has('t') ? Number(PARAMS.get('t')) : null
// (for recording: when the loop started, as a wall-clock time)
window.__sessionLoopStart = null

export default function SessionPreview2() {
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

  const pose = at(POSES, t)
  const caption = CAPTIONS.find(([from, to]) => t >= from && t < to)
  const shownCaption = caption ?? [...CAPTIONS].reverse().find(([, to]) => t >= to && t < to + 400)
  // the board's working fades away at the very end, ready for the loop
  const reset = t > LOOP - 600

  // the composer: what's typed so far, until it's sent
  const typing = TYPING.find(([from, sent]) => t >= from && t < sent)
  const typed = typing ? typing[2].slice(0, Math.floor((t - typing[0]) / 55)) : ''

  return (
    <div className="session-pv">
      <div className="session-pv__frame" style={{ width: W * fit, height: H * fit }}>
        <div
          className="session-pv__stage"
          style={{
            width: W,
            height: H,
            transform: `scale(${fit}) translate(${W / 2}px, ${H / 2}px) scale(${SHOT.zoom}) translate(${-SHOT.x}px, ${-SHOT.y}px)`,
          }}
        >
          <div className="session-pv__window">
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
                  {/* the problem, and the apple's working beside it */}
                  <div className="session-pv2__problem">
                    <p className="session-pv__problem">Solve for <i>x</i>:</p>
                    <p className="session-pv__math session-pv__math--given">3x + 5 = 20</p>
                  </div>
                  <div className="session-pv2__work">
                    {WORK.map(([from, text]) => {
                      const k = reset ? 0 : Math.max(0, Math.min(1, (t - from) / 800))
                      return (
                        <p
                          key={text}
                          className="session-pv__math session-pv__math--ink"
                          style={{ clipPath: `inset(-10px ${100 - k * 100}% -10px -10px)`, opacity: reset ? 0 : 1 }}
                        >
                          {text}
                        </p>
                      )
                    })}
                  </div>
                </main>

                <div className="session-pv__dock">
                  <span className="session-pv__mic" aria-hidden="true" />
                  <span className={`session-pv__input${typed ? ' is-typing' : ''}`}>
                    {typed || 'Type a message…'}
                    {typing && <span className="session-pv2__caret" />}
                  </span>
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
