import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useMascotColor } from '../mascotColorContext.jsx'

const NAV_LINKS = [
  { to: '/', end: true, label: 'Work' },
  { to: '/about', end: false, label: 'About' },
  { to: '/contact', end: false, label: 'Contact' },
]

const SCROLL_ENTER = 56
const SCROLL_EXIT = 24

function FlowerIcon({ size = 16, color = '#2F7EE0' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 714 713" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M356.507 0C554.515 -9.36361e-06 570.461 165.138 570.461 165.138C570.461 165.138 666 165.138 702.692 273.518C750.85 415.765 616.146 470.362 616.146 470.362C616.146 470.362 702.692 603 570.461 680.482C451.506 750.185 356.507 659 356.507 659C356.507 659 280.006 764 142.553 680.482C14.6318 602.756 96.8689 470.362 96.8689 470.362C96.8689 470.362 -37.5966 421 10.3227 273.518C58.2421 126.036 158.5 165.138 158.5 165.138C158.5 165.138 158.5 9.36361e-06 356.507 0Z"
        fill={color}
        style={{ transition: 'fill 0.2s ease' }}
      />
    </svg>
  )
}

export default function Nav() {
  const outerRef = useRef(null)
  const innerRef = useRef(null)
  const logoTextRef = useRef(null)
  const linkRefs = useRef([])
  const location = useLocation()
  const { color } = useMascotColor()
  const [scrolled, setScrolled] = useState(false)
  const [flowerPos, setFlowerPos] = useState(null)

  useEffect(() => {
    const el = outerRef.current
    if (!el) return undefined

    const setNavHeight = () => {
      document.documentElement.style.setProperty('--nav-height', `${el.offsetHeight}px`)
    }

    setNavHeight()
    const observer = new ResizeObserver(setNavHeight)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const onScroll = () => {
      setScrolled((prev) => {
        if (prev) return window.scrollY > SCROLL_EXIT
        return window.scrollY > SCROLL_ENTER
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const activeIndex = NAV_LINKS.findIndex((link) =>
    link.end ? location.pathname === link.to : location.pathname.startsWith(link.to)
  )

  useEffect(() => {
    const updateFlowerPos = () => {
      const containerEl = innerRef.current
      const anchorEl = scrolled ? linkRefs.current[activeIndex] : logoTextRef.current
      if (!containerEl || !anchorEl) return
      const anchorRect = anchorEl.getBoundingClientRect()
      const containerRect = containerEl.getBoundingClientRect()
      setFlowerPos({
        left: anchorRect.right - containerRect.left + 8,
        top: anchorRect.top - containerRect.top + anchorRect.height / 2 + 2,
      })
    }

    updateFlowerPos()
    window.addEventListener('resize', updateFlowerPos)
    return () => window.removeEventListener('resize', updateFlowerPos)
  }, [location.pathname, scrolled])

  return (
    <header
      ref={outerRef}
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        background: '#fff',
        boxShadow: scrolled ? '0 1px 0 #ececec' : 'none',
        transition: 'box-shadow 0.2s ease, padding 0.2s ease',
        padding: scrolled ? '0.85rem 0' : '2rem 0',
      }}
    >
      <div
        ref={innerRef}
        className="container"
        style={{
          position: 'relative',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        {flowerPos && (
          <div
            key={scrolled ? `nav-link-${activeIndex}` : 'logo'}
            className="nav__flower-pop"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              transform: `translate(${flowerPos.left}px, ${flowerPos.top}px) translateY(-50%)`,
              pointerEvents: 'none',
            }}
          >
            <FlowerIcon size={16} color={color} />
          </div>
        )}
        <NavLink to="/" className="nav__logo-link" style={{ display: 'flex', alignItems: 'center' }}>
          <span ref={logoTextRef} style={{ fontWeight: scrolled ? 400 : 700, lineHeight: 1 }}>
            Jennifer Yi
          </span>
        </NavLink>
        {NAV_LINKS.map((link, i) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className="nav__link"
            ref={(node) => {
              linkRefs.current[i] = node
            }}
            style={({ isActive }) => ({ fontWeight: isActive && scrolled ? 600 : 400 })}
          >
            {link.label}
          </NavLink>
        ))}
      </div>
    </header>
  )
}
