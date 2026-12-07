import { useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import './Header.css'

// ---------- fill these in ----------
const LINKEDIN_URL = 'https://www.linkedin.com/in/YOUR-PROFILE'
const EMAIL = 'you@example.com'
const RESUME_URL = '/resume.pdf' // drop the file into public/ under this name

// one mark for every link in the header, revealed beside it on hover: a
// tiny candy (the logo), rolling in as it appears
const CandyIcon = () => <span className="header__button-icon header__button-icon--candy" aria-hidden="true" />

// LinkedIn, email and resume - the outward-facing links in the header
export function HeaderLinks() {
  return (
    <>
      <a href={LINKEDIN_URL} className="header__link header__button" target="_blank" rel="noopener noreferrer">
        LinkedIn
        <CandyIcon />
      </a>
      <a href={`mailto:${EMAIL}`} className="header__link header__button">
        Email
        <CandyIcon />
      </a>
      <a href={RESUME_URL} className="header__link header__button" target="_blank" rel="noopener noreferrer">
        Resume
        <CandyIcon />
      </a>
    </>
  )
}

// a link to a section of the home page (#work, #playground): glides down to
// it if you're on the home page already, otherwise goes home and then down
function SectionLink({ id, children }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const onClick = (e) => {
    e.preventDefault()
    if (pathname === '/') scrollToSection(id)
    else navigate(`/#${id}`)
  }
  return (
    <a href={`/#${id}`} className="header__link header__button" onClick={onClick}>
      {children}
    </a>
  )
}

function scrollToSection(id) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
}

export default function Header() {
  // arriving on the home page with #work or #playground (from another page,
  // or a shared link): once it's drawn, go down to that section
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (pathname !== '/' || !hash) return
    const timer = setTimeout(() => scrollToSection(hash.slice(1)), 50)
    return () => clearTimeout(timer)
  }, [pathname, hash])

  return (
    <header className="header">
      <nav className="header__nav">
        {/* logo only - the label gives it an accessible name */}
        <Link to="/" className="header__name" aria-label="Jennifer Yi, home">
          <span className="header__logo" aria-hidden="true" />
        </Link>
        {/* the pages, centred in the header */}
        <div className="header__group header__group--center">
          <SectionLink id="work">
            Work
            <CandyIcon />
          </SectionLink>
          <SectionLink id="playground">
            Playground
            <CandyIcon />
          </SectionLink>
          <SectionLink id="about">
            About
            <CandyIcon />
          </SectionLink>
        </div>
        <div className="header__group header__group--end">
          <HeaderLinks />
        </div>
      </nav>
    </header>
  )
}
