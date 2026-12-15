import './Wink.css'

// a yellow ball that draws on a face and winks, on repeat - drawn as shapes
// (not a video) so its edges stay clean at any size. Lit from the top left
// so it reads as a sphere, sitting over a soft shadow. The eyes pop on, the
// smile draws across, then the face tips (turning on the ball, which stays
// lit the same way) as its right eye closes into a happy curve, opens
// again, and the face fades for the next go round (Wink.css has the timings)
export default function Wink() {
  return (
    <div className="wink" aria-hidden="true">
      <svg className="wink__svg" viewBox="0 0 200 200">
        <defs>
          {/* the light: a soft highlight up to the left, deepening a touch
              to the lower right edge */}
          <radialGradient id="wink-light" cx="0.36" cy="0.3" r="0.78">
            <stop offset="0" stopColor="#ffe57d" />
            <stop offset="0.5" stopColor="#ffd23f" />
            <stop offset="0.85" stopColor="#f7c232" />
            <stop offset="1" stopColor="#eeb12a" />
          </radialGradient>
          {/* the shadow's softness */}
          <filter id="wink-blur-wide" x="-50%" y="-200%" width="200%" height="500%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
          <filter id="wink-blur-near" x="-50%" y="-200%" width="200%" height="500%">
            <feGaussianBlur stdDeviation="2.5" />
          </filter>
        </defs>

        {/* its shadow on the ground: a wide soft one, and a darker one
            close under it where it nearly touches */}
        <g className="wink__shadow">
          <ellipse cx="100" cy="170" rx="50" ry="8" fill="rgba(90, 70, 20, 0.12)" filter="url(#wink-blur-wide)" />
          <ellipse cx="100" cy="167" rx="30" ry="4" fill="rgba(90, 70, 20, 0.16)" filter="url(#wink-blur-near)" />
        </g>

        <g className="wink__ball">
          <circle cx="100" cy="100" r="62" fill="url(#wink-light)" />
          <g className="wink__face">
            <ellipse className="wink__eye wink__eye--left" cx="80" cy="88" rx="6.5" ry="9" />
            <ellipse className="wink__eye wink__eye--right" cx="120" cy="88" rx="6.5" ry="9" />
            {/* the right eye closed: a little upturned curve */}
            <path className="wink__closed" d="M110 90 Q120 98 130 90" pathLength="1" />
            <path className="wink__smile" d="M76 112 Q100 134 124 112" pathLength="1" />
          </g>
        </g>
      </svg>
    </div>
  )
}
