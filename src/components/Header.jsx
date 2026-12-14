import { useLayoutEffect } from 'react'
import { Link, useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import { EMAIL, LINKEDIN_URL, RESUME_URL } from '../contact.js'
import './Header.css'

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

// a link to a section of the home page (#work, #about): glides down to
// it if you're on the home page already, otherwise goes home and then down
// (the footer uses it too, with its own className)
export function SectionLink({ id, className = 'header__link header__button', children }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  // (setting the address picks that part of the grid; the header then
  // glides down to it - straight there if coming from another page)
  const onClick = (e) => {
    e.preventDefault()
    navigate(`/#${id}`, { replace: pathname === '/', state: { smooth: pathname === '/' } })
  }
  return (
    <a href={`/#${id}`} className={className} onClick={onClick}>
      {children}
    </a>
  )
}

// (gliding when already on the page; straight there, `instant`, when
// arriving from another one - no long glide down from the top)
// (work, playground and about all live in the one grid, under its line of
// words, so they all go to it)
function scrollToSection(id, instant = false) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (['work', 'playground', 'about'].includes(id)) id = 'work'
  document.getElementById(id)?.scrollIntoView({ behavior: reduce || instant ? 'auto' : 'smooth', block: 'start' })
}

export default function Header() {
  // arriving on the home page with #work or #about (from another page,
  // or a shared link): once it's drawn, go straight to that section -
  // unless it's a step back, when the home page puts you back where you
  // were itself (HomeScrollMemory in App.jsx)
  const { pathname, hash, state, key } = useLocation()
  const navigationType = useNavigationType()
  // (before it's drawn, so it never shows the top of the page first)
  useLayoutEffect(() => {
    // (not when the line of words swapped what's showing in place)
    if (pathname !== '/' || !hash || navigationType === 'POP' || state?.stay) return
    scrollToSection(hash.slice(1), !state?.smooth)
    // (`key`: a fresh click on the same link glides there again)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, hash, navigationType, key])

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
