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
// (where the first goose starts: about 1.1s of running before it reaches you)
const GEESE_START_OFFSET = 380
const SCHOOL_GAP = 320
const SCHOOL_WIDTH = 70
const SCHOOL_HEIGHT = 85
const GOOSE_WIDTH = 40
const GOOSE_HEIGHT = 36
const CLOUD_COUNT = 4
const CLOUD_WIDTH = 90
const CLOUD_HEIGHT = 43
const CLOUD_GAP = 260 // between the clouds, across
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
    x: width * 0.45 + i * CLOUD_GAP,
    y: 10 + CLOUD_Y_FRACTIONS[i % CLOUD_Y_FRACTIONS.length] * groundY,
    w: CLOUD_WIDTH,
  }))
  return { geese, school, clouds }
}

// Goose Crossing: dodge the geese on the way to class, in the old home
// page's flat scene (a pale blue sky, the grass in three stripes), its
// cards square like the site's. color: the buttons' and the score's.
// gravity and jump: the pull down (px per ms, each ms) and the push up at
// the start of a jump (px per ms) - less pull floats it longer. fallGravity:
// the pull on the way back down (the same unless given). spin: how many
// times the runner turns round in each jump (0 for none)
// runnerSize: the runner's square, in px. runnerInset: how much of each
// side of it doesn't count when touching a goose (a character's square has
// room around it; a solid shape needs less)
export default function DinoGame({
  width = 400,
  height = 160,
  color = '#379256',
  runner,
  runnerSize = RUNNER_SIZE,
  runnerInset: insetShare = 0.22,
  gravity = GRAVITY,
  jump: jumpVelocity = JUMP_VELOCITY,
  fallGravity = gravity,
  spin = 0,
}) {
  const canvasRef = useRef(null)
  const runnerRef = useRef(null)
  const gooseRefs = useRef([])
  const schoolRef = useRef(null)
  const cloudRefs = useRef([])
  const stateRef = useRef(null)
  const jumpRef = useRef(null)
  const startRef = useRef(null)
  const homeRef = useRef(null)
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
      const { geese, school, clouds: fresh } = buildCourse(width, groundY)
      // (the clouds carry on from where they are)
      const clouds = stateRef.current ? stateRef.current.clouds : fresh
      stateRef.current = {
        runnerY: groundY - runnerSize + RUNNER_VISUAL_PAD,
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
        s.velocity = jumpVelocity
        s.onGround = false
        s.jumpedAt = performance.now()
      }
    }

    jumpRef.current = jump
    // how long a jump lasts: up until it stops rising, then the fall back
    // down from that height
    const peak = (jumpVelocity * jumpVelocity) / (2 * gravity)
    const airTime = -jumpVelocity / gravity + Math.sqrt((2 * peak) / fallGravity)
    // Start: the run begins with the runner standing on the grass (a jump
    // only comes with the next click or key)
    startRef.current = () => setLivePhase('running')
    // home: back to the Start screen, the course set up afresh
    homeRef.current = resetState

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

    // a pale blue sky, and the grass in three flat stripes, lightest at
    // the top
    function drawScene() {
      const sky = ctx.createLinearGradient(0, 0, 0, groundY)
      sky.addColorStop(0, '#8ab8f7')
      sky.addColorStop(1, '#b8ecfc')
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, width, groundY)
      const bandHeight = height - groundY
      const grassLightH = bandHeight * GRASS_LIGHT_FRACTION
      const grassH = bandHeight * GRASS_FRACTION
      ctx.fillStyle = '#D6EEA3'
      ctx.fillRect(0, groundY, width, grassLightH)
      ctx.fillStyle = '#96D89B'
      ctx.fillRect(0, groundY + grassLightH, width, grassH)
      ctx.fillStyle = '#4FAF7D'
      ctx.fillRect(0, groundY + grassLightH + grassH, width, bandHeight - grassLightH - grassH)
    }

    let raf
    let lastTime = performance.now()

    function draw(now) {
      const dt = now - lastTime
      lastTime = now
      const s = stateRef.current

      if (s.phase === 'running') {
        s.velocity += (s.velocity > 0 ? fallGravity : gravity) * dt
        s.runnerY += s.velocity * dt

        if (s.runnerY >= groundY - runnerSize + RUNNER_VISUAL_PAD) {
          s.runnerY = groundY - runnerSize + RUNNER_VISUAL_PAD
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

        const runnerInset = runnerSize * insetShare
        const runnerBox = {
          x: RUNNER_X + runnerInset,
          y: s.runnerY + runnerInset,
          w: runnerSize - runnerInset * 2,
          h: runnerSize - runnerInset * 2,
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

        if (s.school.x <= RUNNER_X + runnerSize) {
          setLivePhase('won')
        }
      }

      const isIdle = s.phase === 'idle'

      // the clouds drift left all the time - slowly behind the Start, won
      // and lost cards, faster while running - each coming back round from
      // the other side once it's gone off one
      const cloudSpeed = s.phase === 'running' ? -SPEED * 0.3 : -SPEED * 0.08
      const loop = Math.max(width + CLOUD_WIDTH, s.clouds.length * CLOUD_GAP)
      s.clouds.forEach((cloud) => {
        cloud.x += cloudSpeed * dt
        if (cloud.x + cloud.w < 0) cloud.x += loop
        else if (cloud.x > loop - cloud.w) cloud.x -= loop
      })

      if (runnerRef.current) {
        // (spin: the turns while in the air, fast off the ground and
        // easing into the landing - square again as it touches down)
        let turn = 0
        if (spin && !s.onGround && s.jumpedAt) {
          const t = Math.min(1, (now - s.jumpedAt) / airTime)
          turn = 360 * spin * (1 - Math.pow(1 - t, 2))
        }
        runnerRef.current.style.transform = `translateY(${s.runnerY}px)${turn ? ` rotate(${turn}deg)` : ''}`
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
          cloud.x + cloud.w > 0 && cloud.x < width ? 'visible' : 'hidden'
      })

      ctx.clearRect(0, 0, width, height)

      drawScene()

      if (!isIdle) {
        const scoreText = `${Math.min(s.cleared, GEESE_COUNT)}/${GEESE_COUNT}`
        ctx.font = '500 14px Figtree, sans-serif'
        const textWidth = ctx.measureText(scoreText).width
        const badgeW = textWidth + 24
        const badgeH = 32
        const badgeX = width - badgeW - 14
        const badgeY = 12

        ctx.fillStyle = '#fff'
        ctx.beginPath()
        // (square, like the cards)
        ctx.rect(badgeX, badgeY, badgeW, badgeH)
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
  }, [width, height, color, runnerSize, insetShare, gravity, jumpVelocity, fallGravity, spin])

  // the Start, won and lost cards: square, the site's card title and
  // subtitle for their words (the light theme's colours, as the cards stay
  // white)
  const cardRadius = 0
  const buttonRadius = 0
  const titleType = { fontSize: '1.05rem', fontWeight: 500, lineHeight: 1.3, color: '#111111' }
  const blurbType = { fontSize: '0.9rem', fontWeight: 400, lineHeight: 1.4, color: '#666666' }
  // a key drawn as a little grey square-cornered box, for the how-to-play line
  const keyType = { display: 'inline-block', padding: '0.05rem 0.4rem', fontFamily: 'inherit', fontSize: 'inherit', lineHeight: 1.4, color: '#111111', background: '#eeeeee' }
  const cardPadding = '1.35rem 2.2rem'
  const buttonGap = '1.1rem'
  const flowers = buildFlowers(width, height * GROUND_Y_RATIO, height)

  function handleReplay() {
    const groundY = height * GROUND_Y_RATIO
    const { geese, school } = buildCourse(width, groundY)
    stateRef.current = {
      runnerY: groundY - runnerSize + RUNNER_VISUAL_PAD,
      velocity: 0,
      onGround: true,
      geese,
      school,
      // (the clouds carry on from where they are)
      clouds: stateRef.current.clouds,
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
          width: `${runnerSize}px`,
          height: `${runnerSize}px`,
          zIndex: 3,
          pointerEvents: 'none',
        }}
      >
        {runner}
      </div>
      {/* a home button in the top left corner while playing (the score's
          in the right): back to the Start screen */}
      {phase !== 'idle' && (
        <button
          type="button"
          className="goose-game__home"
          aria-label="Back to the start screen"
          onClick={() => homeRef.current && homeRef.current()}
        >
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
            {/* a filled house: the roof and walls in one, a door cut out */}
            <path d="M8 1.8L1.5 7.3l1 1.15 0.9-0.76V14h3.6V10.2h2V14h3.6V7.69l0.9 0.76 1-1.15L8 1.8Z" fill="currentColor" />
          </svg>
        </button>
      )}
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
              borderRadius: cardRadius,
              padding: cardPadding,
              maxWidth: '85%',
            }}
          >
            <h3 style={{ margin: 0, ...titleType, textAlign: 'center' }}>
              Goose Crossing
            </h3>
            <p
              style={{
                margin: 0,
                ...blurbType,
                textAlign: 'center',
                
              }}
            >
              Dodge the geese on your way to class!
            </p>
            {/* (how to play: the same size as the story, a little apart from it) */}
            <p style={{ margin: '0.9rem 0 0', ...blurbType, textAlign: 'center' }}>
              Press <kbd style={keyType}>space</kbd> or <kbd style={keyType}>↑</kbd> to jump
            </p>
            <button
              type="button"
              className="goose-game__button"
              onClick={() => startRef.current && startRef.current()}
              style={{
                display: 'block',
                margin: `${buttonGap} auto 0`,
                padding: '0.45rem 1.5rem',
                borderRadius: buttonRadius,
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
              borderRadius: cardRadius,
              padding: cardPadding,
              maxWidth: '85%',
            }}
          >
            <h3
              style={{
                margin: 0,
                ...titleType,
                textAlign: 'center',
              }}
            >
              Made it to school!
            </h3>
            <p
              style={{
                margin: 0,
                ...blurbType,
                textAlign: 'center',
                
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
                margin: `${buttonGap} auto 0`,
                padding: '0.45rem 1.5rem',
                borderRadius: buttonRadius,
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
              borderRadius: cardRadius,
              padding: cardPadding,
              maxWidth: '85%',
            }}
          >
            <h3
              style={{
                margin: 0,
                ...titleType,
                textAlign: 'center',
              }}
            >
              Caught by a goose!
            </h3>
            <p
              style={{
                margin: 0,
                ...blurbType,
                textAlign: 'center',
                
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
                margin: `${buttonGap} auto 0`,
                padding: '0.45rem 1.5rem',
                borderRadius: buttonRadius,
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
          </div>
        </div>
      )}
    </div>
  )
}
