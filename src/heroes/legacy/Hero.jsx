import { useEffect, useRef, useState } from 'react'
import Mascot from './Mascot.jsx'
import DinoGame from './DinoGame.jsx'
import { PenTrinket, ArrowTrinket, NoteTrinket, TicketTrinket } from './MascotTrinkets.jsx'
import { INTRO_TOTAL_MS } from './introTiming.js'
import { MASCOT_VARIANTS } from './mascotVariants.js'
import { useMascotColor } from './mascotColorContext.jsx'
import './Hero.css'

const TRINKETS = {
  blue: PenTrinket,
  green: ArrowTrinket,
  yellow: NoteTrinket,
  purple: TicketTrinket,
}

const BLINK_TIMING = {
  blue: { delay: -0.4, duration: 3.6 },
  green: { delay: -2.7, duration: 4.1 },
  yellow: { delay: -1.3, duration: 3.3 },
  purple: { delay: -3.5, duration: 4.4 },
}

const ROLE_LABELS = {
  blue: 'Designing delightful experiences for ambiguous problems.',
  green: 'Studying Systems Design Engineering at the University of Waterloo.',
  yellow: 'Dancing in my free time (hip-hop, jazz funk, and K-pop)!',
  purple: 'Watching comedy shows, skits, movies, and stand-up.',
}

const SWATCH_COLORS = {
  blue: '#2f7ee0',
  green: '#379256',
  yellow: '#d9a824',
  purple: '#b74fd6',
}

const DANCE_SONG = {
  url: 'https://open.spotify.com/track/6rcn967QN5JtkPOBDwYIuT',
  cover: 'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e0209610687bcd1b3dc95d5d436',
}

const LEVELS = [
  {
    logo: null,
    href: null,
    title: 'Thief of Joy',
    subtitle: 'Gianmarco Soresi',
    watchHref: 'https://youtu.be/sB9eWtzTOq0?si=XVJRvMw29EZwkv7j',
  },
  {
    logo: null,
    href: null,
    title: 'Modern Family',
    subtitle: 'Sitcom',
    watchHref: 'https://youtu.be/ELutIbHk2UA?si=_2qmbZ0kBq2Zgu_w',
  },
  {
    logo: null,
    href: null,
    title: '喜人奇妙夜',
    subtitle: 'Amazing Night',
    watchHref: 'https://youtu.be/66NdWCTlsWg?si=fOHv9m56H2izp2rA',
  },
  {
    logo: null,
    href: null,
    title: 'Fresh Off the Boat',
    subtitle: 'Sitcom',
    watchHref: 'https://youtu.be/1KhRKkLS_4I?si=cNzStLD4uqF-q0Lw',
  },
  {
    logo: null,
    href: null,
    title: 'Hair Plugs & Heartache',
    subtitle: 'Matteo Lane',
    watchHref: 'https://youtu.be/K2rxborNVsc?si=hPSLSwglvFYje_ee',
  },
]

const PHOTO_SCATTER = [
  { src: '/heroes/legacy/photo-1.png', width: 190, rotate: -7, caption: '@HammingAI', href: 'https://hamming.ai/', squareCorner: 'top', squareColor: '#ffffff', squareShadow: '#c9c9c9', logo: '/photos/hamming-logo.png', squareOffsetX: -34, squareOffsetY: -20 },
  { src: '/heroes/legacy/photo-2.png', width: 190, rotate: 5, caption: '@Aristotle', href: 'https://www.heyaristotle.com/', squareCorner: 'bottom', logo: '/heroes/legacy/aristotle-logo.png', squareColor: '#FEFEF7', squareShadow: '#d9d9cd' },
  { src: '/heroes/legacy/photo-3.png', width: 190, rotate: 8, caption: '@Government of Ontario', bottomFlush: true, href: 'https://www.ontario.ca/page/government-ontario', squareCorner: 'top', squareColor: '#000000', squareShadow: '#a8a8a8', logo: '/heroes/legacy/ontario-logo.png', squareOffsetX: -100, squareOffsetY: -18 },
  { src: '/heroes/legacy/photo-4.png', width: 190, rotate: -4, caption: '@UW Blueprint', href: 'https://uwblueprint.org/', squareCorner: 'right', squareColor: '#0078E8', squareShadow: '#094f9c', logo: '/heroes/legacy/uwblueprint-logo.png' },
]

export default function Hero() {
  const [activeVariant, setActiveVariant] = useState('blue')
  const [gameWidth, setGameWidth] = useState(0)
  const [cursorLabel, setCursorLabel] = useState(null)
  const dinoZoneRef = useRef(null)
  const cursorLabelRef = useRef(null)
  const { setColor } = useMascotColor()

  useEffect(() => {
    setColor(SWATCH_COLORS[activeVariant])
  }, [activeVariant, setColor])

  useEffect(() => {
    document.body.style.cursor = 'none'
    return () => {
      document.body.style.cursor = ''
    }
  }, [])

  useEffect(() => {
    function handleMove(e) {
      const el = cursorLabelRef.current
      if (el) el.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`
    }
    window.addEventListener('mousemove', handleMove)
    return () => window.removeEventListener('mousemove', handleMove)
  }, [])

  useEffect(() => {
    const el = dinoZoneRef.current
    if (!el) return undefined

    const observer = new ResizeObserver((entries) => {
      const zoneWidth = entries[0].contentRect.width
      setGameWidth(Math.max(0, Math.floor(zoneWidth) - 24))
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [activeVariant])

  const variant = MASCOT_VARIANTS.find((item) => item.name === activeVariant)
  const Trinket = TRINKETS[activeVariant]
  const blink = BLINK_TIMING[activeVariant]

  return (
    <div className="hero">
      <div
        ref={cursorLabelRef}
        className={`hero__cursor${cursorLabel ? ' hero__cursor--label' : ''}`}
        style={{ '--cursor-color': SWATCH_COLORS[activeVariant] }}
      >
        <span className="hero__cursor-text">
          {cursorLabel}
          {cursorLabel && (
            <svg
              className="hero__cursor-arrow"
              width="11"
              height="11"
              viewBox="0 0 11 11"
              fill="none"
            >
              <path
                d="M2 9L9 2M9 2H3.5M9 2V7.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </span>
      </div>
      <h1 className="hero__name">Jennifer Yi</h1>
      <p className="hero__subtitle">{ROLE_LABELS[activeVariant]}</p>
      <div className={`hero__mascot-frame hero__mascot-frame--${activeVariant}`}>
        <div className="hero__mascot-column">
          <div className="hero__mascot-stage">
            <div
              className="hero__mascot-entrance"
              style={{ animationDelay: `${INTRO_TOTAL_MS}ms` }}
            >
              <div className="mascot-with-trinket">
                <Mascot
                  size={140}
                  motionPaused
                  bobDisabled
                  blinkDelay={blink.delay}
                  blinkDuration={blink.duration}
                  {...variant}
                />
                <Trinket className={`mascot-trinket mascot-trinket--${activeVariant}`} />
              </div>
            </div>
          </div>
          <div className="hero__swatches">
            {MASCOT_VARIANTS.map((item) => (
              <button
                key={item.name}
                type="button"
                className="hero__swatch"
                style={{ background: SWATCH_COLORS[item.name] }}
                onClick={() => setActiveVariant(item.name)}
                aria-pressed={activeVariant === item.name}
                aria-label={`Show ${item.name} character`}
              >
                {activeVariant === item.name && (
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path
                      d="M2.5 7.5L5.5 10.5L11.5 3.5"
                      stroke="white"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>
        {activeVariant === 'green' && (
          <div className="hero__dino-zone" ref={dinoZoneRef}>
            <div className="hero__dino-card">
              <a
                href="https://uwaterloo.ca/systems-design-engineering/"
                target="_blank"
                rel="noopener noreferrer"
                className="hero__photo-card-square hero__photo-card-square--top-left"
                style={{ background: '#ffffff', borderColor: '#c9c9c9', left: '62px' }}
                onMouseEnter={() => setCursorLabel('View')}
                onMouseLeave={() => setCursorLabel(null)}
              >
                <img src="/heroes/legacy/uw-shield.png" alt="" />
              </a>
              {gameWidth > 0 && (
                <DinoGame
                  width={gameWidth}
                  height={230}
                  color="#379256"
                  runner={
                    <Mascot
                      size={48}
                      motionPaused
                      bobDisabled
                      blinkDelay={blink.delay}
                      blinkDuration={blink.duration}
                      {...variant}
                    />
                  }
                />
              )}
              <p className="hero__dino-caption">Goose Crossing @Uwaterloo</p>
            </div>
          </div>
        )}
        {activeVariant === 'yellow' && (
          <div className="hero__yellow-zone">
            <div className="hero__photo-card hero__photo-card--big" style={{ '--tilt': '-6deg' }}>
              <div className="hero__photo-card-media hero__photo-card-media--plain">
                <img src="/heroes/legacy/captiv8-poster.png" alt="" className="hero__photo-card-img" />
              </div>
              <p className="hero__photo-card-caption">Graphics @captiv8</p>
            </div>
            <a
              href="https://www.youtube.com/watch?v=Z7X0ffVc9RI"
              target="_blank"
              rel="noopener noreferrer"
              className="hero__photo-card hero__photo-card--big"
              style={{ '--tilt': '5deg' }}
              onMouseEnter={() => setCursorLabel('View')}
              onMouseLeave={() => setCursorLabel(null)}
            >
              <div className="hero__photo-card-media hero__photo-card-media--video hero__photo-card-media--yellow">
                <span className="hero__play-button">
                  <svg width="28" height="28" viewBox="0 0 20 20" fill="none">
                    <path
                      d="M6 3.5C6 2.6 6.98 2.05 7.74 2.5L16 7.5C16.72 7.93 16.72 8.97 16 9.4L7.74 14.4C6.98 14.85 6 14.3 6 13.4V3.5Z"
                      fill="#fff"
                    />
                  </svg>
                </span>
              </div>
              <p className="hero__photo-card-caption">A choreo I like</p>
            </a>
            <div className="hero__photo-card hero__photo-card--wide" style={{ '--tilt': '3deg' }}>
              <a
                href={DANCE_SONG.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hero__vinyl-badge"
                onMouseEnter={() => setCursorLabel('Listen')}
                onMouseLeave={() => setCursorLabel(null)}
              >
                <div className="hero__vinyl">
                  <div className="hero__vinyl-label">
                    <img src={DANCE_SONG.cover} alt="" />
                  </div>
                </div>
              </a>
              <div className="hero__photo-card-stack">
                <div className="hero__photo-card-media hero__photo-card-media--plain">
                  <video
                    src="/heroes/legacy/boom.mp4"
                    className="hero__photo-card-img"
                    autoPlay
                    loop
                    muted
                    playsInline
                  />
                </div>
                <div className="hero__photo-card-media hero__photo-card-media--plain">
                  <img src="/heroes/legacy/dance-2.jpg" alt="" className="hero__photo-card-img" />
                </div>
              </div>
              <p className="hero__photo-card-caption">Dancing @uwhiphop</p>
            </div>
          </div>
        )}
        {activeVariant === 'purple' && (
          <div className="hero__level-zone">
            <svg
              className="hero__level-path"
              viewBox="0 0 1000 300"
              preserveAspectRatio="none"
            >
              <path
                d="M 60 195 C 150 195, 150 105, 290 105 C 430 105, 430 195, 500 195 C 570 195, 570 105, 710 105 C 850 105, 850 195, 940 195"
                fill="none"
                stroke="#f0e4f7"
                strokeWidth="88"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d="M 60 195 C 150 195, 150 105, 290 105 C 430 105, 430 195, 500 195 C 570 195, 570 105, 710 105 C 850 105, 850 195, 940 195"
                fill="none"
                stroke="#d9bfe8"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray="18 34"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            {LEVELS.map((level, i) => {
              const LevelTag = level.href ? 'a' : 'div'
              const linkProps = level.href
                ? { href: level.href, target: '_blank', rel: 'noopener noreferrer' }
                : {}
              const points = [
                { x: '6%', y: '65%' },
                { x: '29%', y: '35%' },
                { x: '50%', y: '65%' },
                { x: '71%', y: '35%' },
                { x: '94%', y: '65%' },
              ]
              return (
                <LevelTag
                  key={i}
                  className="hero__level"
                  style={{ left: points[i].x, top: points[i].y }}
                  {...linkProps}
                >
                  <div
                    className={`hero__level-tooltip${i === 1 || i === 3 ? ' hero__level-tooltip--below' : ''}`}
                  >
                    <p className="hero__level-tooltip-title">{level.title}</p>
                    <p className="hero__level-tooltip-subtitle">{level.subtitle}</p>
                    {level.watchHref && (
                      <a
                        href={level.watchHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hero__level-tooltip-button"
                        onClick={(e) => e.stopPropagation()}
                      >
                        Watch
                      </a>
                    )}
                  </div>
                  <span className="hero__level-clip">
                  {level.logo ? (
                    <img src={level.logo} alt="" />
                  ) : i === 0 ? (
                    <svg width="36" height="36" viewBox="0 0 714 713" fill="none">
                      <path
                        d="M356.507 0C554.515 -9.36361e-06 570.461 165.138 570.461 165.138C570.461 165.138 666 165.138 702.692 273.518C750.85 415.765 616.146 470.362 616.146 470.362C616.146 470.362 702.692 603 570.461 680.482C451.506 750.185 356.507 659 356.507 659C356.507 659 280.006 764 142.553 680.482C14.6318 602.756 96.8689 470.362 96.8689 470.362C96.8689 470.362 -37.5966 421 10.3227 273.518C58.2421 126.036 158.5 165.138 158.5 165.138C158.5 165.138 158.5 9.36361e-06 356.507 0Z"
                        fill="#fff"
                      />
                      <circle cx="357" cy="380" r="90" fill="#cd6ee7" />
                    </svg>
                  ) : i === 4 ? (
                    <svg width="36" height="32" viewBox="0 0 628 550" fill="none">
                      <path
                        d="M55.036 330C36.0355 312.321 22.1127 291.369 13.2676 267.143C4.42253 242.917 0 218.036 0 192.5C0 139.464 18.1815 94.122 54.5446 56.4732C90.9077 18.8244 135.297 0 187.712 0C211.299 0 233.903 4.25595 255.524 12.7679C277.146 21.2798 296.474 33.7202 313.509 50.0893C330.544 33.7202 349.872 21.2798 371.493 12.7679C393.114 4.25595 415.718 0 439.305 0C492.376 0 537.092 18.9881 573.455 56.9643C609.818 94.9405 628 140.446 628 193.482C628 219.018 623.25 243.408 613.75 266.652C604.249 289.896 590.654 310.685 572.964 329.018L367.562 528.393C360.355 535.595 352.165 540.997 342.992 544.598C333.819 548.199 323.992 550 313.509 550C303.026 550 293.198 548.199 284.025 544.598C274.852 540.997 266.663 535.595 259.455 528.393L55.036 330Z"
                        fill="#fff"
                      />
                    </svg>
                  ) : i === 1 ? (
                    <svg width="34" height="32" viewBox="0 0 445 420" fill="none">
                      <path
                        d="M206.5 51.5L62 200.5V390.532C62 401.591 70.9559 410.486 82.0146 410.47C101.109 410.444 132.21 410.406 168 410.38V260C168 254.477 172.477 250 178 250H248C253.523 250 258 254.477 258 260V410.354C288.331 410.361 317.99 410.387 343.435 410.445C354.507 410.47 363.5 401.505 363.5 390.434V200.5L206.5 51.5Z"
                        fill="#fff"
                      />
                      <path
                        d="M178 250C172.477 250 168 254.477 168 260V410.38C196.276 410.359 227.478 410.347 258 410.354V260C258 254.477 253.523 250 248 250H178Z"
                        fill="#8a1fa8"
                      />
                      <path
                        d="M399.822 232.206L335.5 167.884M24.9988 232.206L205.339 51.8655C209.244 47.9603 215.576 47.9603 219.481 51.8655L317.413 149.797M317.413 149.797L317.413 83.2969C317.413 80.5354 319.651 78.2969 322.413 78.2969H330.5C333.261 78.2969 335.5 80.5354 335.5 83.2969L335.5 167.884M317.413 149.797L335.5 167.884"
                        stroke="#8a1fa8"
                        strokeWidth="50"
                        strokeLinecap="round"
                      />
                    </svg>
                  ) : i === 2 ? (
                    <svg width="34" height="35" viewBox="0 0 590 601" fill="none">
                      <path
                        d="M279.053 42.6044C284.49 29.1948 305.51 29.1948 310.947 42.6044C328.915 86.9194 360.709 155.177 399.298 194.257C438.052 233.504 506.485 266.438 549.971 284.8C563.062 290.328 563.062 310.672 549.971 316.2C506.485 334.562 438.052 367.496 399.298 406.743C360.709 445.823 328.915 514.081 310.947 558.396C305.51 571.805 284.49 571.805 279.053 558.396C261.085 514.081 229.291 445.823 190.702 406.743C151.948 367.496 83.5154 334.562 40.029 316.2C26.9381 310.672 26.9381 290.328 40.029 284.8C83.5154 266.438 151.948 233.504 190.702 194.257C229.291 155.177 261.085 86.9194 279.053 42.6044Z"
                        fill="#fff"
                      />
                    </svg>
                  ) : i === 3 ? (
                    <svg width="30" height="29" viewBox="0 0 491 473" fill="none">
                      <path
                        d="M361.242 325.5C393.943 327.421 443.14 339.554 463.691 344.935C467.662 345.975 471.166 342.132 469.653 338.317C458.92 311.256 425.79 230.613 393.242 181C352.928 119.55 269.742 39 269.742 39V334C269.742 334 323.816 323.301 361.242 325.5Z"
                        fill="#fff"
                      />
                      <path
                        d="M41.2579 337.785C39.6133 341.672 43.2901 345.648 47.3479 344.489C69.6608 338.117 124.542 323.972 167.242 325.5C193.407 326.436 233.742 334 233.742 334V86C233.742 86 160.179 147.5 112.242 208.5C80.2119 249.259 51.5286 313.515 41.2579 337.785Z"
                        fill="#fff"
                      />
                      <path
                        d="M269.742 18C269.742 8.05887 261.683 0 251.742 0C241.801 0 233.742 8.05887 233.742 18V86V334V382.5H269.742V334V39V18Z"
                        fill="#e3b3f0"
                      />
                      <path
                        d="M16.0676 382.5C1.6954 382.5 -5.4204 399.95 4.8533 410H490.742V382.5H269.742H233.742H16.0676Z"
                        fill="#e3b3f0"
                      />
                      <path
                        d="M39.5919 443.983C58.2784 462.264 83.3802 472.5 109.521 472.5H428.242C462.76 472.5 490.742 444.518 490.742 410H4.8533L39.5919 443.983Z"
                        fill="#8a1fa8"
                      />
                    </svg>
                  ) : (
                    <span className="hero__level-number">{i + 1}</span>
                  )}
                  </span>
                </LevelTag>
              )
            })}
          </div>
        )}
        {activeVariant === 'blue' && (
          <div className="hero__photo-scatter">
            {PHOTO_SCATTER.map((photo) => {
              const CardTag = photo.href ? 'a' : 'div'
              const linkProps = photo.href
                ? {
                    href: photo.href,
                    target: '_blank',
                    rel: 'noopener noreferrer',
                    onMouseEnter: () => setCursorLabel('View'),
                    onMouseLeave: () => setCursorLabel(null),
                  }
                : {}

              return (
                <CardTag
                  key={photo.src}
                  className="hero__photo-card"
                  style={{
                    width: `${photo.width}px`,
                    '--tilt': `${photo.rotate}deg`,
                  }}
                  {...linkProps}
                >
                  <span
                    className={`hero__photo-card-square hero__photo-card-square--${photo.squareCorner}`}
                    style={{
                      background: photo.squareColor || undefined,
                      borderColor: photo.squareShadow,
                      transform:
                        photo.squareOffsetX || photo.squareOffsetY
                          ? `translate(${photo.squareOffsetX || 0}px, ${photo.squareOffsetY || 0}px)`
                          : undefined,
                    }}
                  >
                    {photo.logo && <img src={photo.logo} alt="" />}
                  </span>
                  <div
                    className={`hero__photo-card-media hero__photo-card-media--blue${photo.bottomFlush ? ' hero__photo-card-media--bottom-flush' : ''}`}
                  >
                    <img src={photo.src} alt="" className="hero__photo-card-img" />
                  </div>
                  <p className="hero__photo-card-caption">{photo.caption}</p>
                </CardTag>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
