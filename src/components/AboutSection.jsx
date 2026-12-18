import NameToLogo from './NameToLogo.jsx'
import CandyGame from './CandyGame.jsx'
import { EMAIL, LINKEDIN_URL } from '../contact.js'
import './AboutSection.css'

// About, shown under the home page's line of words when it's picked: a photo
// of me, a few lines about me and where I've worked, across - each a work
// card wide - and my name playing out into the candy logo (over and over, in
// a grey box) under the photo

// where I've worked and helped out, newest first: the place, my role and when.
// A place shows its logo as in the line under my name: `wordmark` (a logo
// that's the name itself, in its place) or `icon` (a small mark before the
// name, with `font` setting the name in the place's own lettering), and
// with `href` it links to the place's site. The rest are just
// their names, until there's a logo
const EXPERIENCE = [
  { org: 'Carta', role: 'Design Technologist Intern', when: '2026', href: 'https://carta.com/', wordmark: { src: '/photos/carta-logo.png', className: 'org__logo--wordmark' } },
  { org: 'Aristotle', role: 'Contract Design Engineer', when: '2026', href: 'https://www.heyaristotle.com/', wordmark: { src: '/photos/aristotle-wordmark.svg', className: 'org__logo--aristotle' } },
  { org: 'UW Blueprint', role: 'Product Designer', when: '2026', href: 'https://uwblueprint.org/', wordmark: { src: '/photos/uw-blueprint-logo.png', className: 'org__logo--blueprint' } },
  { org: 'Hamming', role: 'Design Engineer Intern', when: '2026', href: 'https://hamming.ai/', icon: '/photos/hamming-mark.svg', font: 'hamming' },
  // (both terms with the Ontario government in one: Treasury Board
  // Secretariat in 2024, then the Ontario Public Service in 2025)
  { org: 'Ontario Government', role: 'UX Designer Intern', when: '2025', href: 'https://www.ontario.ca/', wordmark: { src: '/photos/ontario-logo.png', className: 'org__logo--ontario' } },
  { org: 'AUAV Tech', role: 'Design Engineer Intern', when: '2024', href: 'https://auav.ca/', icon: '/photos/auav-mark.png', font: 'auav' },
]

function Experience() {
  return (
    <div className="about-section__experience">
      <ul className="experience" aria-label="Experience">
        {EXPERIENCE.map(({ org, role, when, wordmark, icon, href, font }) => {
          const name = wordmark ? (
            <span
              className={`org__logo ${wordmark.className}`}
              style={{ '--logo': `url(${wordmark.src})` }}
              role="img"
              aria-label={org}
            />
          ) : (
            <>
              {icon && <span className="org__logo" style={{ '--logo': `url(${icon})` }} aria-hidden="true" />}
              {font ? <span className={`experience__name--${font}`}>{org}</span> : org}
            </>
          )
          return (
          <li key={org} className="experience__item">
            {/* the place, then my role after a comma, on the one line */}
            <span className="experience__what">
              <span className="experience__org">
                {href ? (
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    {name}
                  </a>
                ) : (
                  name
                )}
              </span>
              ,{' '}
              <span className="experience__role">{role}</span>
            </span>
            {when && <span className="experience__when">{when}</span>}
          </li>
          )
        })}
      </ul>
    </div>
  )
}

// SHOW_GAME: Goose Crossing (the candy logo, in its square, dodging the
// geese on the way to class), in a box two cards wide under the photo and
// the animation
const SHOW_GAME = true

export default function AboutSection() {
  return (
    <section className="about-section" aria-label="About">
      {/* a photo of me, in a box the size of a card */}
      <div className="about-section__photo">
        <div className="about-section__picture">
          <img src="/photos/about-photo.jpg" alt="Jennifer smiling at the camera in an office" />
        </div>
        <div className="work-grid__caption">
          <div className="work-grid__caption-top">
            <h3 className="work-grid__name">That's me!</h3>
          </div>
          <p className="work-grid__blurb">Nice to meet you</p>
        </div>
      </div>
      {/* the box with a title under it, like a card's */}
      <div className="about-section__card">
        <div className="about-section__stage">
          {/* on a white panel in the grey, as Wall of Love's icons are */}
          <div className="about-section__panel">
            <NameToLogo label="Jennifer Yi" loop={2000} />
          </div>
        </div>
        <div className="work-grid__caption">
          <div className="work-grid__caption-top">
            <h3 className="work-grid__name">Personal Brand</h3>
          </div>
          <p className="work-grid__blurb">My Chinese nickname is 甜甜 meaning sweet</p>
        </div>
      </div>
      <div className="about-section__text">
        <p>
          Hello! I'm Jennifer, a design engineer currently studying Systems Design Engineering at{' '}
          {/* Waterloo's crest before its name, as in the line under my name
              (kept on one line with its full stop) */}
          <a className="org" href="https://uwaterloo.ca/systems-design-engineering/" target="_blank" rel="noopener noreferrer">
            <span className="org__logo" style={{ '--logo': 'url(/photos/waterloo-crest.png)' }} aria-hidden="true" />
            UWaterloo
          </a>
          .
        </p>
        <p>
          I'm passionate about creating beautiful and useful things. Currently experimenting with AI-native design,
          design systems, and motion design.
        </p>
        <p>
          In my free time, I love to dance (hip-hop, jazz funk, K-pop!), as well as indulge in stand-up comedy,
          sketches, YouTube videos, and podcasts.
        </p>
        <p>
          I'm looking for part-time roles and Summer 2027 internships. Reach out on{' '}
          {/* (underlined, so they read as links) */}
          <a className="about-section__contact" href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>{' '}
          or by{' '}
          <a className="about-section__contact" href={`mailto:${EMAIL}`}>
            email
          </a>
          .
        </p>
      </div>
      <Experience />
      {SHOW_GAME && (
        <div className="about-section__game">
          {/* (the playground's box: the game fits itself to it) */}
          <div className="work-grid__tile about-section__game-box">
            <CandyGame />
          </div>
          <div className="work-grid__caption">
            <div className="work-grid__caption-top">
              <h3 className="work-grid__name">Goose Crossing</h3>
              <ul className="work-grid__tags">
                <li className="work-grid__tag work-grid__tag--try">Try it!</li>
              </ul>
            </div>
            <p className="work-grid__blurb">My walk to class every spring at Waterloo</p>
          </div>
        </div>
      )}
    </section>
  )
}
