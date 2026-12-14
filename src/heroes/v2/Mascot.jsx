import './Mascot.css'

export default function Mascot({
  size = 220,
  className = '',
  fill = '#2f7ee0',
  eyeColor = '#1E4890',
  mouthColor = '#0064FA',
  motionPaused = false,
  bobDisabled = false,
  blinkDelay = 0,
  blinkDuration = 3.6,
  bobDuration = 1.6,
  bobDelay = 0,
  bounceDuration = 3.6,
  bounceDelay = 0,
}) {
  return (
    <div
      className={[
        'mascot2-bob',
        motionPaused && 'mascot2-bob--paused',
        bobDisabled && 'mascot2-bob--no-bob',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        '--mascot2-size': `${size}px`,
        '--mascot2-blink-delay': `${blinkDelay}s`,
        '--mascot2-blink-duration': `${blinkDuration}s`,
        '--mascot2-bob-duration': `${bobDuration}s`,
        '--mascot2-bob-delay': `${bobDelay}s`,
        '--mascot2-bounce-duration': `${bounceDuration}s`,
        '--mascot2-bounce-delay': `${bounceDelay}s`,
      }}
    >
      <div className="mascot2">
        <svg
          className="mascot2__body"
          viewBox="0 0 714 713"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M356.507 0C554.515 -9.36361e-06 570.461 165.138 570.461 165.138C570.461 165.138 666 165.138 702.692 273.518C750.85 415.765 616.146 470.362 616.146 470.362C616.146 470.362 702.692 603 570.461 680.482C451.506 750.185 356.507 659 356.507 659C356.507 659 280.006 764 142.553 680.482C14.6318 602.756 96.8689 470.362 96.8689 470.362C96.8689 470.362 -37.5966 421 10.3227 273.518C58.2421 126.036 158.5 165.138 158.5 165.138C158.5 165.138 158.5 9.36361e-06 356.507 0Z"
            fill={fill}
          />
        </svg>

        <div className="mascot2__face">
          <svg
            className="mascot2__eyes"
            viewBox="0 0 192 43"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle
              className="mascot2__eye mascot2__eye--left"
              cx="21.5"
              cy="21.5"
              r="21.5"
              fill={eyeColor}
            />
            <circle
              className="mascot2__eye mascot2__eye--right"
              cx="170.5"
              cy="21.5"
              r="21.5"
              fill={eyeColor}
            />
          </svg>

          <svg
            className="mascot2__mouth"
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
