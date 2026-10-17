import { Link } from 'react-router-dom'
import './Header.css'

// ---------- fill these in ----------
const LINKEDIN_URL = 'https://www.linkedin.com/in/YOUR-PROFILE'
const EMAIL = 'you@example.com'
const RESUME_URL = '/resume.pdf' // drop the file into public/ under this name

// LinkedIn, email and resume, grouped in the header's right corner
export function HeaderLinks() {
  return (
    <div className="header__extras">
      <a href={LINKEDIN_URL} className="header__link" target="_blank" rel="noopener noreferrer">
        LinkedIn
      </a>
      <a href={`mailto:${EMAIL}`} className="header__link">
        Email
      </a>
      <a href={RESUME_URL} className="header__link" target="_blank" rel="noopener noreferrer">
        Resume
      </a>
    </div>
  )
}

export default function Header() {
  return (
    <header className="header">
      <Link to="/" className="header__name">
        <img src="/photos/logo.png" alt="" className="header__logo" width="25" height="25" />
        Jennifer Yi
      </Link>
      <nav className="header__nav">
        <Link to="/work" className="header__link">
          Work
        </Link>
        <Link to="/about" className="header__link">
          About Me
        </Link>
      </nav>
      <HeaderLinks />
    </header>
  )
}
