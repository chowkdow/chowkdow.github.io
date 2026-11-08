import { HeaderLinks } from '../components/Header.jsx'
import '../components/Header.css'
import './LogoPreview.css'

// comparison page for header logo ideas. Each option is shown large, and
// again at real size inside a copy of the actual header bar (same classes
// as Header.jsx), since that's where it has to work.

// five round petals around a centre, like the meadow flowers in the hero
function Flower({ petal, center, outline }) {
  const petals = Array.from({ length: 5 }, (_, i) => {
    const a = ((-90 + i * 72) * Math.PI) / 180
    return { cx: 12 + Math.cos(a) * 5.4, cy: 12 + Math.sin(a) * 5.4 }
  })
  return (
    <g>
      {petals.map((p, i) => (
        <circle key={i} cx={p.cx} cy={p.cy} r={5} fill={petal} stroke={outline} strokeWidth={outline ? 1 : 0} />
      ))}
      <circle cx={12} cy={12} r={3.4} fill={center} />
    </g>
  )
}

const FlowerFlat = ({ petal, center, outline }) => (
  <svg viewBox="0 0 24 24" className="logo-svg" aria-hidden="true">
    <Flower petal={petal} center={center} outline={outline} />
  </svg>
)

const FlowerTile = ({ tile }) => (
  <svg viewBox="0 0 24 24" className="logo-svg" aria-hidden="true">
    <rect width="24" height="24" rx="6.3" fill={tile} />
    <g transform="translate(12 12) scale(0.68) translate(-12 -12)">
      <Flower petal="#ffffff" center="#ffffff" />
    </g>
  </svg>
)

const Monogram = () => (
  <svg viewBox="0 0 24 24" className="logo-svg" aria-hidden="true">
    <text x="11.6" y="18.4" textAnchor="middle" fontFamily="Manrope, sans-serif" fontWeight="800" fontSize="15.5" fill="#111111" letterSpacing="-0.8">
      JY
    </text>
    {/* the flower sits where the Y's arms meet, like a dot */}
    <g transform="translate(19.6 4.6) scale(0.27) translate(-12 -12)">
      <Flower petal="#e6a4b4" center="#f6dd7a" />
    </g>
  </svg>
)

// the hero's house as a one-colour silhouette, via a CSS mask of house.svg
const House = ({ color }) => <span className="logo-house" style={{ background: color }} aria-hidden="true" />

const OPTIONS = [
  { id: 'current', name: 'Current', note: 'For comparison: glossy gradient app-icon tile.', logo: <img src="/photos/logo.png" alt="" className="logo-img" /> },
  {
    id: '1a',
    name: '1a · Flat flower, yellow',
    note: 'The meadow flower on its own, in the grass flowers’ soft yellow.',
    logo: <FlowerFlat petal="#f6dd7a" center="#d9a441" />,
  },
  {
    id: '1b',
    name: '1b · Flat flower, pink',
    note: 'Same shape in the grass flowers’ pink, with a yellow centre.',
    logo: <FlowerFlat petal="#e6a4b4" center="#f6dd7a" />,
  },
  {
    id: '1c',
    name: '1c · Flat flower, white',
    note: 'White petals with a sage outline, closest to the current flower.',
    logo: <FlowerFlat petal="#ffffff" center="#f6dd7a" outline="#517d47" />,
  },
  {
    id: '2a',
    name: '2a · Flower on sage tile',
    note: 'Keeps the rounded tile, flat sage green from the grass.',
    logo: <FlowerTile tile="#729955" />,
  },
  {
    id: '2b',
    name: '2b · Flower on sky tile',
    note: 'Rounded tile in the hero’s daytime sky blue.',
    logo: <FlowerTile tile="#6ec2e0" />,
  },
  {
    id: '3',
    name: '3 · JY monogram',
    note: 'Your initials, with a tiny flower dotting the Y.',
    logo: <Monogram />,
  },
  {
    id: '4a',
    name: '4a · House, near-black',
    note: 'The hero’s house as a silhouette, matching the header text.',
    logo: <House color="#111111" />,
  },
  {
    id: '4b',
    name: '4b · House, sage',
    note: 'Same silhouette in sage green, softer next to the name.',
    logo: <House color="#517d47" />,
  },
]

export default function LogoPreview() {
  return (
    <main className="logo-preview">
      <header className="logo-preview__intro">
        <h1>Logo options</h1>
        <p>Each option large, then at real size in a copy of the header bar.</p>
      </header>

      <div className="logo-preview__grid">
        {OPTIONS.map((o) => (
          <section key={o.id} className="logo-card">
            <div className="logo-card__big">{o.logo}</div>
            <div className="logo-card__text">
              <h2>{o.name}</h2>
              <p>{o.note}</p>
            </div>
            <div className="logo-card__bar">
              <div className="header">
                <nav className="header__nav">
                  <span className="header__name">
                    <span className="logo-card__small">{o.logo}</span>
                  </span>
                  <span className="header__link">Work</span>
                  <span className="header__link">About Me</span>
                  <span className="header__divider" />
                  <HeaderLinks />
                </nav>
              </div>
            </div>
          </section>
        ))}
      </div>
    </main>
  )
}
