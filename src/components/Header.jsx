import { Link } from 'react-router-dom'
import './Header.css'

// ---------- fill these in ----------
const LINKEDIN_URL = 'https://www.linkedin.com/in/YOUR-PROFILE'
const EMAIL = 'you@example.com'
const RESUME_URL = '/resume.pdf' // drop the file into public/ under this name

// a small document icon, revealed beside "Resume" on hover
const ResumeIcon = () => (
  <svg viewBox="0 0 24 24" className="header__button-icon" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
    <path d="M6.5 3h7.5l4.5 4.5V19a2 2 0 0 1-2 2h-10a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
    <path d="M13.5 3v4.5H18M8.5 12h7M8.5 15.5h7" />
  </svg>
)

// LinkedIn, email and resume - the outward-facing links in the header pill
export function HeaderLinks() {
  return (
    <>
      <a href={LINKEDIN_URL} className="header__link" target="_blank" rel="noopener noreferrer">
        LinkedIn
      </a>
      <a href={`mailto:${EMAIL}`} className="header__link">
        Email
      </a>
      {/* the one button in the bar - the resume is what recruiters grab */}
      <a href={RESUME_URL} className="header__link header__button" target="_blank" rel="noopener noreferrer">
        Resume
        <ResumeIcon />
      </a>
    </>
  )
}

export default function Header() {
  return (
    <header className="header">
      <nav className="header__nav">
        {/* logo only - the label gives it an accessible name */}
        <Link to="/" className="header__name" aria-label="Jennifer Yi, home">
          <span className="header__logo" aria-hidden="true" />
        </Link>
        <Link to="/work" className="header__link">
          Work
        </Link>
        <Link to="/about" className="header__link">
          About Me
        </Link>
        <span className="header__divider" aria-hidden="true" />
        <HeaderLinks />
      </nav>
    </header>
  )
}
