import { useLayoutEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { Link, useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import { RESUME_URL } from '../contact.js'
import './Header.css'

// the mark beside a header link, revealed on hover: an arrow out, up and to
// the right (the cards' one for a link to another site), sliding in
const ArrowIcon = () => (
  <svg className="header__button-icon" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M5 11l6-6M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

// the outward-facing link in the header: the resume. (LinkedIn and email
// are in the About section's words, and the footer)
export function HeaderLinks() {
  return (
    <>
      <a href={RESUME_URL} className="header__link header__button" target="_blank" rel="noopener noreferrer">
        Resume
        <ArrowIcon />
      </a>
    </>
  )
}

// the dark mode switch: a moon in the light, a sun in the dark. It flips
// the whole site (data-theme on <html>, which index.html sets from last
// visit before the page draws) and remembers the choice for next time
function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark')
  const flip = () => {
    const next = !dark
    const root = document.documentElement
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light')
    } catch {
      // (private browsing etc - it just won't be remembered)
    }
    // the whole page changes at once: each part's own colour fades are off
    // for the switch (they run at different speeds), and where the browser
    // can, the old look crossfades into the new one in one go. Elsewhere
    // it just switches
    const apply = () => {
      root.classList.add('theme-switching')
      flushSync(() => setDark(next))
      root.dataset.theme = next ? 'dark' : 'light'
    }
    const done = () => root.classList.remove('theme-switching')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (document.startViewTransition && !reduce) {
      document.startViewTransition(apply).finished.finally(done)
    } else {
      apply()
      // (after the new colours are drawn, so nothing fades)
      requestAnimationFrame(() => requestAnimationFrame(done))
    }
  }
  return (
    <button
      type="button"
      className="header__link header__theme"
      onClick={flip}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={dark}
    >
      {dark ? (
        // a sun
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4.5" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        // a crescent moon
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
          <path d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1Z" />
        </svg>
      )}
    </button>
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
        {/* (no Work, Playground and About here - the line of words over
            the grid picks those) */}
        <div className="header__group header__group--end">
          <HeaderLinks />
          {/* dark mode, after Resume */}
          <ThemeToggle />
        </div>
      </nav>
    </header>
  )
}
