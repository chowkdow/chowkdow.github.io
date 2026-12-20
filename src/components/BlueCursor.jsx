import { useEffect, useRef, useState } from 'react'
import './BlueCursor.css'

// the mouse, as a small rounded triangle in the text's black (the shape
// snts.im uses, with a thin white edge so it shows on anything), its tip on
// the pointer. Over anything marked
// data-cursor-label="..." a little black label with those words in it pops
// out beside it - e.g. "Coming soon" over a project that isn't written up yet.
// Only on devices with a real mouse; touch screens keep their own.
export default function BlueCursor() {
  const ref = useRef(null)
  const [label, setLabel] = useState(null)
  const [on, setOn] = useState(false)

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    if (!fine.matches) return
    setOn(true)
    document.documentElement.classList.add('has-blue-cursor')

    let shown = false
    // where the pointer last was, so the label can be checked again when the
    // page scrolls under a still mouse (no mousemove fires then)
    let x = -1
    let y = -1
    const labelAt = (el) => {
      const target = el instanceof Element ? el.closest('[data-cursor-label]') : null
      setLabel(target ? target.getAttribute('data-cursor-label') : null)
    }
    const move = (e) => {
      const el = ref.current
      if (!el) return
      x = e.clientX
      y = e.clientY
      el.style.transform = `translate(${x}px, ${y}px)`
      if (!shown) {
        shown = true
        el.style.opacity = '1'
      }
      labelAt(e.target)
    }
    const scroll = () => {
      if (shown && x >= 0) labelAt(document.elementFromPoint(x, y))
    }
    // hidden while the pointer's off the page
    const leave = () => {
      shown = false
      if (ref.current) ref.current.style.opacity = '0'
    }
    window.addEventListener('mousemove', move)
    // (capture, so scrolling inside any box counts too)
    window.addEventListener('scroll', scroll, { capture: true, passive: true })
    document.documentElement.addEventListener('mouseleave', leave)
    return () => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('scroll', scroll, { capture: true })
      document.documentElement.removeEventListener('mouseleave', leave)
      document.documentElement.classList.remove('has-blue-cursor')
    }
  }, [])

  if (!on) return null
  return (
    <div ref={ref} className={`blue-cursor${label ? ' blue-cursor--label' : ''}`} aria-hidden="true">
      {/* the arrow: a small rounded triangle (as on snts.im), its tip at
          the top left, its back edge curving in - its tip lined up on the
          pointer in the CSS. A thin white edge keeps it from vanishing
          over the hero's blue sky */}
      <svg className="blue-cursor__arrow" viewBox="0 0 18 18" width="18" height="18">
        <path
          d="M2.4 4.4 Q1.5 1.5 4.35 2.6 L13.3 5.9 Q16.3 7 13.15 7.8 Q8.85 8.85 7.3 13.9 Q6.35 16.9 5.4 13.9 Z"
          fill="var(--cursor-color)"
          stroke="#fff"
          strokeWidth="1.25"
          strokeLinejoin="round"
          paintOrder="stroke"
        />
      </svg>
      <span className="blue-cursor__label">{label}</span>
    </div>
  )
}
