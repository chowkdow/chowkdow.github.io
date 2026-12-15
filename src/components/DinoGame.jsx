import './GooseGame.css'
import { useEffect, useRef, useState } from 'react'

const GROUND_Y_RATIO = 0.68
const GRAVITY = 0.0028
const JUMP_VELOCITY = -0.75
const RUNNER_SIZE = 48
const RUNNER_VISUAL_PAD = 0
const RUNNER_X = 30
const SPEED = 0.32
const GEESE_COUNT = 5
const GEESE_SPACING = 320
const GEESE_START_OFFSET = 620
const SCHOOL_GAP = 320
const SCHOOL_WIDTH = 70
const SCHOOL_HEIGHT = 85
const GOOSE_WIDTH = 40
const GOOSE_HEIGHT = 36
const CLOUD_COUNT = 4
const CLOUD_WIDTH = 90
const CLOUD_HEIGHT = 43
const GRASS_LIGHT_FRACTION = 0.12
const GRASS_FRACTION = 0.1
const FLOWER_SPACING = 96
const FLOWER_BIG = 12
const FLOWER_SMALL = 12

const FLOWER_FILTERS = [
  'none',
  'hue-rotate(218deg) saturate(1.6)',
]

function buildFlowers(width, groundY, height) {
  const bandHeight = height - groundY
  const bottomBandTop = groundY + bandHeight * (GRASS_LIGHT_FRACTION + GRASS_FRACTION)
  const bottomBandCenter = bottomBandTop + (height - bottomBandTop) * 0.5
  const edgeMargin = 30
  const count = Math.ceil(width / FLOWER_SPACING) + 1
  return Array.from({ length: count }, (_, i) => {
    const big = i % 2 === 0
    const size = big ? FLOWER_BIG : FLOWER_SMALL
    const lineY = big ? bottomBandCenter : bottomBandCenter - 10
    return {
      x: i * FLOWER_SPACING,
      y: lineY - size * 0.5,
      size,
      filter: FLOWER_FILTERS[i % FLOWER_FILTERS.length],
    }
  }).filter((flower) => flower.x > edgeMargin && flower.x < width - edgeMargin)
}

function buildCourse(width, groundY) {
  const geese = Array.from({ length: GEESE_COUNT }, (_, i) => ({
    x: GEESE_START_OFFSET + i * GEESE_SPACING,
    w: GOOSE_WIDTH,
    h: GOOSE_HEIGHT,
    passed: false,
  }))
  const lastGooseX = geese[geese.length - 1].x
  const school = { x: lastGooseX + SCHOOL_GAP, w: SCHOOL_WIDTH, h: SCHOOL_HEIGHT }
  const CLOUD_Y_FRACTIONS = [0.12, 0.32, 0.2]
  const clouds = Array.from({ length: CLOUD_COUNT }, (_, i) => ({
    x: width * 0.45 + i * 260,
    y: 10 + CLOUD_Y_FRACTIONS[i % CLOUD_Y_FRACTIONS.length] * groundY,
    w: CLOUD_WIDTH,
  }))
  return { geese, school, clouds }
}

// autoStart: skip the Start screen and run straight away (when a
// character's just been picked to play). onBack: a Change character link
// on the end screens
// room: the sky's colours, from the playing character's studio (see
// ROOM in characters.js)
const SKY = { wall: '#5b8ff2', mid: '#9cc0ff', pale: '#e2ecff', floor: '#f8fbff' }

export default function DinoGame({ width = 400, height = 160, color = '#379256', runner, autoStart = false, onBack, room = SKY }) {
  const canvasRef = useRef(null)
  const runnerRef = useRef(null)
  const gooseRefs = useRef([])
  const schoolRef = useRef(null)
  const cloudRefs = useRef([])
  const stateRef = useRef(null)
  const jumpRef = useRef(null)
  const [phase, setPhase] = useState('idle')

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const dpr = window.devicePixelRatio || 1
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx.scale(dpr, dpr)

    const groundY = height * GROUND_Y_RATIO

    function resetState() {
      const { geese, school, clouds } = buildCourse(width, groundY)
      stateRef.current = {
        runnerY: groundY - RUNNER_SIZE + RUNNER_VISUAL_PAD,
        velocity: 0,
        onGround: true,
        geese,
        school,
        clouds,
        cleared: 0,
        phase: 'idle',
        ignoreInputUntil: performance.now() + 300,
      }
      setPhase('idle')
    }

    resetState()
    if (autoStart) {
      stateRef.current.phase = 'running'
      setPhase('running')
    }

    function setLivePhase(next) {
      const s = stateRef.current
      if (s.phase !== next) {
        s.phase = next
        setPhase(next)
      }
    }

    function jump() {
      const s = stateRef.current
      if (s.phase === 'won' || s.phase === 'over') return
      if (s.ignoreInputUntil && performance.now() < s.ignoreInputUntil) return
      setLivePhase('running')
      if (s.onGround) {
        s.velocity = JUMP_VELOCITY
        s.onGround = false
      }
    }

    jumpRef.current = jump

    // the keys only jump once a game is under way (started with a click), so
    // the rest of the time the space bar still scrolls the page
    function handleKeyDown(e) {
      if (stateRef.current.phase !== 'running') return
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault()
        jump()
      }
    }

    function handleClick() {
      jump()
    }

    window.addEventListener('keydown', handleKeyDown)
    canvas.addEventListener('mousedown', handleClick)

    const cornerRadius = 0

    function drawScene() {
      ctx.save()
      ctx.beginPath()
      ctx.roundRect(0, 0, width, height, cornerRadius)
      ctx.clip()

      // the sky: the character's studio wall, deep up high and paling
      // down to the horizon
      const skyGradient = ctx.createLinearGradient(0, 0, 0, groundY)
      skyGradient.addColorStop(0, room.wall)
      skyGradient.addColorStop(0.45, room.mid)
      skyGradient.addColorStop(0.85, room.pale)
      skyGradient.addColorStop(1, room.floor)
      ctx.fillStyle = skyGradient
      ctx.fillRect(0, 0, width, groundY)

      // the grass: soft greens blending from a sunlit top edge down to
      // deep green, not hard stripes
      const grass = ctx.createLinearGradient(0, groundY, 0, height)
      grass.addColorStop(0, '#e2f2b8')
      grass.addColorStop(0.18, '#b4dfa0')
      grass.addColorStop(0.55, '#7cc08e')
      grass.addColorStop(1, '#4a9a6e')
      ctx.fillStyle = grass
      ctx.fillRect(0, groundY, width, height - groundY)

      // a band of light along the horizon, where the sky meets the grass
      const glow = ctx.createLinearGradient(0, groundY - height * 0.12, 0, groundY + height * 0.1)
      glow.addColorStop(0, 'rgba(255, 255, 255, 0)')
      glow.addColorStop(0.55, 'rgba(255, 255, 255, 0.55)')
      glow.addColorStop(1, 'rgba(255, 255, 255, 0)')
      ctx.fillStyle = glow
      ctx.fillRect(0, groundY - height * 0.12, width, height * 0.22)

      // the corners falling into shade, as in the studio
      const shade = ctx.createRadialGradient(width / 2, height * 0.55, Math.min(width, height) * 0.35, width / 2, height * 0.55, Math.max(width, height) * 0.75)
      shade.addColorStop(0, 'rgba(0, 0, 0, 0)')
      shade.addColorStop(1, 'rgba(20, 20, 40, 0.18)')
      ctx.fillStyle = shade
      ctx.fillRect(0, 0, width, height)

      ctx.restore()
    }

    let raf
    let lastTime = performance.now()

    function draw(now) {
      const dt = now - lastTime
      lastTime = now
      const s = stateRef.current

      if (s.phase === 'running') {
        s.velocity += GRAVITY * dt
        s.runnerY += s.velocity * dt

        if (s.runnerY >= groundY - RUNNER_SIZE + RUNNER_VISUAL_PAD) {
          s.runnerY = groundY - RUNNER_SIZE + RUNNER_VISUAL_PAD
          s.velocity = 0
          s.onGround = true
        }

        s.geese.forEach((g) => {
          g.x -= SPEED * dt
          if (!g.passed && g.x + g.w < RUNNER_X) {
            g.passed = true
            s.cleared += 1
          }
        })
        s.school.x -= SPEED * dt
        s.clouds.forEach((cloud) => {
          cloud.x -= SPEED * 0.3 * dt
        })

        const runnerInset = RUNNER_SIZE * 0.22
        const runnerBox = {
          x: RUNNER_X + runnerInset,
          y: s.runnerY + runnerInset,
          w: RUNNER_SIZE - runnerInset * 2,
          h: RUNNER_SIZE - runnerInset * 2,
        }
        for (const g of s.geese) {
          const gInsetX = g.w * 0.2
          const gInsetY = g.h * 0.2
          const gBox = {
            x: g.x + gInsetX,
            y: groundY - g.h + gInsetY,
            w: g.w - gInsetX * 2,
            h: g.h - gInsetY * 2,
          }
          if (
            runnerBox.x < gBox.x + gBox.w &&
            runnerBox.x + runnerBox.w > gBox.x &&
            runnerBox.y < gBox.y + gBox.h &&
            runnerBox.y + runnerBox.h > gBox.y
          ) {
            setLivePhase('over')
          }
        }

        if (s.school.x <= RUNNER_X + RUNNER_SIZE) {
          setLivePhase('won')
        }
      }

      const isIdle = s.phase === 'idle'

      if (runnerRef.current) {
        runnerRef.current.style.transform = `translateY(${s.runnerY}px)`
        runnerRef.current.style.visibility = isIdle ? 'hidden' : 'visible'
      }

      s.geese.forEach((g, i) => {
        const el = gooseRefs.current[i]
        if (!el) return
        el.style.transform = `translate(${g.x}px, ${groundY - g.h}px)`
        el.style.visibility = !isIdle && g.x + g.w > 0 && g.x < width ? 'visible' : 'hidden'
      })

      if (schoolRef.current) {
        schoolRef.current.style.transform = `translate(${s.school.x}px, ${groundY - s.school.h}px)`
        schoolRef.current.style.visibility =
          !isIdle && s.school.x + s.school.w > 0 && s.school.x < width ? 'visible' : 'hidden'
      }

      s.clouds.forEach((cloud, i) => {
        const el = cloudRefs.current[i]
        if (!el) return
        el.style.transform = `translate(${cloud.x}px, ${cloud.y}px)`
        el.style.visibility =
          !isIdle && cloud.x + cloud.w > 0 && cloud.x < width ? 'visible' : 'hidden'
      })

      ctx.clearRect(0, 0, width, height)

      drawScene()

      if (!isIdle) {
        const scoreText = `${Math.min(s.cleared, GEESE_COUNT)}/${GEESE_COUNT}`
        ctx.font = '700 14px Figtree, sans-serif'
        const textWidth = ctx.measureText(scoreText).width
        const badgeW = textWidth + 24
        const badgeH = 32
        const badgeX = width - badgeW - 14
        const badgeY = 12

        ctx.fillStyle = '#fff'
        ctx.beginPath()
        ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 10)
        ctx.fill()

        ctx.fillStyle = color
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(scoreText, badgeX + badgeW / 2, badgeY + badgeH / 2)
        ctx.textAlign = 'left'
        ctx.textBaseline = 'alphabetic'
      }

      raf = requestAnimationFrame(draw)
    }

    raf = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', handleKeyDown)
      canvas.removeEventListener('mousedown', handleClick)
    }
  }, [width, height, color, autoStart, room])

  const flowers = buildFlowers(width, height * GROUND_Y_RATIO, height)

  function handleReplay() {
    const groundY = height * GROUND_Y_RATIO
    const { geese, school, clouds } = buildCourse(width, groundY)
    stateRef.current = {
      runnerY: groundY - RUNNER_SIZE + RUNNER_VISUAL_PAD,
      velocity: 0,
      onGround: true,
      geese,
      school,
      clouds,
      cleared: 0,
      phase: 'running',
    }
    setPhase('running')
  }

  return (
    <div
      style={{
        position: 'relative',
        width: `${width}px`,
        height: `${height}px`,
        overflow: 'hidden',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{ width: `${width}px`, height: `${height}px`, cursor: 'inherit' }}
      />
      {/* fine grain over the sky and grass, as in the studio */}
      <div className="grain" style={{ zIndex: 1, opacity: 0.3 }} aria-hidden="true" />
      {flowers.map((flower, i) => (
        <img
          key={i}
          src="/photos/flower.svg"
          alt=""
          style={{
            position: 'absolute',
            left: `${flower.x}px`,
            top: `${flower.y}px`,
            width: `${flower.size}px`,
            height: `${flower.size}px`,
            filter: flower.filter,
            zIndex: 1,
            pointerEvents: 'none',
          }}
        />
      ))}
      {Array.from({ length: CLOUD_COUNT }, (_, i) => (
        <img
          key={i}
          ref={(el) => {
            cloudRefs.current[i] = el
          }}
          src="/photos/cloud.svg"
          alt=""
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: `${CLOUD_WIDTH}px`,
            height: `${CLOUD_HEIGHT}px`,
            opacity: 0.85,
            zIndex: 1,
            pointerEvents: 'none',
          }}
        />
      ))}
      {Array.from({ length: GEESE_COUNT }, (_, i) => (
        <img
          key={i}
          ref={(el) => {
            gooseRefs.current[i] = el
          }}
          src="/photos/goose.svg"
          alt=""
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: `${GOOSE_WIDTH}px`,
            height: `${GOOSE_HEIGHT}px`,
            zIndex: 2,
            pointerEvents: 'none',
          }}
        />
      ))}
      <img
        ref={schoolRef}
        src="/photos/school.svg"
        alt=""
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          zIndex: 2,
          width: `${SCHOOL_WIDTH}px`,
          height: `${SCHOOL_HEIGHT}px`,
          pointerEvents: 'none',
        }}
      />
      <div
        ref={runnerRef}
        style={{
          position: 'absolute',
          left: `${RUNNER_X}px`,
          top: 0,
          width: `${RUNNER_SIZE}px`,
          height: `${RUNNER_SIZE}px`,
          zIndex: 3,
          pointerEvents: 'none',
        }}
      >
        {runner}
      </div>
      {phase === 'idle' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.3rem',
            zIndex: 4,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              background: '#fff',
              boxShadow: '0 1px 2px rgba(15, 23, 42, 0.06), 0 14px 30px -10px rgba(15, 23, 42, 0.3)',
              borderRadius: '20px',
              padding: '1rem 1.8rem',
              maxWidth: '85%',
            }}
          >
            <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: '#000', textAlign: 'center' }}>
              Goose Crossing
            </h3>
            <p
              style={{
                margin: 0,
                fontSize: '0.8rem',
                fontWeight: 400,
                textAlign: 'center',
                color: '#888',
              }}
            >
              Geese are everywhere on campus.
              <br />
              Dodge your way to class!
            </p>
            <button
              type="button"
              className="goose-game__button"
              onClick={() => jumpRef.current && jumpRef.current()}
              style={{
                display: 'block',
                margin: '0.6rem auto 0',
                padding: '0.45rem 1.5rem',
                borderRadius: '10px',
                border: 'none',
                background: color,
                color: '#fff',
                fontSize: '0.95rem',
                fontWeight: 700,
                cursor: 'inherit',
                pointerEvents: 'auto',
              }}
            >
              Start
            </button>
          </div>
        </div>
      )}
      {phase === 'won' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 4,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              background: '#fff',
              boxShadow: '0 1px 2px rgba(15, 23, 42, 0.06), 0 14px 30px -10px rgba(15, 23, 42, 0.3)',
              borderRadius: '20px',
              padding: '1rem 1.8rem',
              maxWidth: '85%',
            }}
          >
            <h3
              style={{
                margin: 0,
                fontSize: '1.15rem',
                fontWeight: 700,
                color: '#000',
                textAlign: 'center',
              }}
            >
              Made it to school! 🎉
            </h3>
            <p
              style={{
                margin: 0,
                fontSize: '0.8rem',
                fontWeight: 400,
                textAlign: 'center',
                color: '#888',
              }}
            >
              You dodged every goose.
            </p>
            <button
              type="button"
              className="goose-game__button"
              onClick={handleReplay}
              style={{
                display: 'block',
                margin: '0.6rem auto 0',
                padding: '0.45rem 1.5rem',
                borderRadius: '10px',
                border: 'none',
                background: color,
                color: '#fff',
                fontSize: '0.95rem',
                fontWeight: 700,
                cursor: 'inherit',
                pointerEvents: 'auto',
              }}
            >
              Play Again
            </button>
            {onBack && (
              <button type="button" className="goose-game__back" onClick={onBack}>
                Change character
              </button>
            )}
          </div>
        </div>
      )}
      {phase === 'over' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 4,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              background: '#fff',
              boxShadow: '0 1px 2px rgba(15, 23, 42, 0.06), 0 14px 30px -10px rgba(15, 23, 42, 0.3)',
              borderRadius: '20px',
              padding: '1rem 1.8rem',
              maxWidth: '85%',
            }}
          >
            <h3
              style={{
                margin: 0,
                fontSize: '1.15rem',
                fontWeight: 700,
                color: '#000',
                textAlign: 'center',
              }}
            >
              Caught by a goose!
            </h3>
            <p
              style={{
                margin: 0,
                fontSize: '0.8rem',
                fontWeight: 400,
                textAlign: 'center',
                color: '#888',
              }}
            >
              Try again?
            </p>
            <button
              type="button"
              className="goose-game__button"
              onClick={handleReplay}
              style={{
                display: 'block',
                margin: '0.6rem auto 0',
                padding: '0.45rem 1.5rem',
                borderRadius: '10px',
                border: 'none',
                background: color,
                color: '#fff',
                fontSize: '0.95rem',
                fontWeight: 700,
                cursor: 'inherit',
                pointerEvents: 'auto',
              }}
            >
              Retry
            </button>
            {onBack && (
              <button type="button" className="goose-game__back" onClick={onBack}>
                Change character
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
