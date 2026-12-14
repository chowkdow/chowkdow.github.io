import { useId } from 'react'
import './Mascot.css'

export default function Mascot({
  size = 220,
  className = '',
  gradientFrom = '#E1F5FE',
  gradientTo = '#91BEFF',
  eyeColor = '#1E4890',
  mouthColor = '#0064FA',
  motionPaused = false,
  bobDisabled = false,
  blinkDelay = 0,
  blinkDuration = 3.6,
}) {
  const gradientId = `mascotGradient-${useId()}`

  return (
    <div
      className={[
        'mascot-bob',
        motionPaused && 'mascot-bob--paused',
        bobDisabled && 'mascot-bob--no-bob',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        '--mascot-size': `${size}px`,
        '--mascot-blink-delay': `${blinkDelay}s`,
        '--mascot-blink-duration': `${blinkDuration}s`,
      }}
    >
      <div className="mascot">
        <svg
          className="mascot__body"
          viewBox="0 0 714 713"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M356.507 0C554.515 -9.36361e-06 570.461 165.138 570.461 165.138C570.461 165.138 666 165.138 702.692 273.518C750.85 415.765 616.146 470.362 616.146 470.362C616.146 470.362 702.692 603 570.461 680.482C451.506 750.185 356.507 659 356.507 659C356.507 659 280.006 764 142.553 680.482C14.6318 602.756 96.8689 470.362 96.8689 470.362C96.8689 470.362 -37.5966 421 10.3227 273.518C58.2421 126.036 158.5 165.138 158.5 165.138C158.5 165.138 158.5 9.36361e-06 356.507 0Z"
            fill={`url(#${gradientId})`}
          />
          <defs>
            <linearGradient
              id={gradientId}
              x1="356.546"
              y1="0"
              x2="356.546"
              y2="712.748"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor={gradientFrom} />
              <stop offset="1" stopColor={gradientTo} />
            </linearGradient>
          </defs>
        </svg>

        <div className="mascot__face">
          <svg
            className="mascot__eyes"
            viewBox="0 0 192 43"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle
              className="mascot__eye mascot__eye--left"
              cx="21.5"
              cy="21.5"
              r="21.5"
              fill={eyeColor}
            />
            <circle
              className="mascot__eye mascot__eye--right"
              cx="170.5"
              cy="21.5"
              r="21.5"
              fill={eyeColor}
            />
          </svg>

          <svg
            className="mascot__mouth"
            viewBox="0 0 94 41"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M7.50195 7.50391C7.50195 7.50391 19.002 33.0039 48.002 33.0039C77.002 33.0039 86.002 7.50391 86.002 7.50391"
              stroke={mouthColor}
              strokeWidth="15"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
    </div>
  )
}
