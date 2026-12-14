import { useEffect, useRef, useState } from 'react'
import { AristotleAnimated } from './aristotle/AristotleAnimated.tsx'
import './AristotleRoll.css'

// the Aristotle apple, on a loop: it rolls in from the left to the middle,
// has a think, reads, writes, then rolls off to the right - and round
// again. Each step starts `at` ms into the loop
const STEPS = [
  { at: 0, state: 'default' }, // rolling in
  { at: 1700, state: 'thinking' },
  { at: 4300, state: 'reading' },
  { at: 7300, state: 'writing' },
  { at: 10200, state: 'default' }, // and rolling out
]
const ROLL_IN = [0, 1400] // when it rolls in, ms into the loop
const ROLL_OUT = [10400, 11800] // and out
const LOOP_MS = 12400 // a short empty beat at the end, then it starts again

// the apple's size, against the box's height (and never too wide for it)
const SIZE_OF_HEIGHT = 0.5
const SIZE_OF_WIDTH = 0.32

const easeOut = (t) => 1 - (1 - t) ** 3
const easeIn = (t) => t ** 3
const clamp01 = (t) => Math.min(1, Math.max(0, t))

export default function AristotleRoll() {
  const boxRef = useRef(null)
  const rollerRef = useRef(null) // moves it across
  const spinRef = useRef(null) // turns it as it goes
  const [size, setSize] = useState(0)
  const [state, setState] = useState('default')

  // the apple's size follows the box's
  useEffect(() => {
    const box = boxRef.current
    const measure = () => {
      const { width, height } = box.getBoundingClientRect()
      setSize(Math.round(Math.min(height * SIZE_OF_HEIGHT, width * SIZE_OF_WIDTH)))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!size) return
    const box = boxRef.current
    // anyone who'd rather not have motion just gets it sitting there
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let raf = 0
    let start = performance.now()
    let shown = true
    let stepIndex = -1

    const frame = (now) => {
      raf = requestAnimationFrame(frame)
      // (React lets go of the elements before this effect's cleanup runs,
      // so a last frame can land after they've gone - skip it)
      if (!shown || !rollerRef.current || !spinRef.current) return
      const t = (now - start) % LOOP_MS

      // which pose it's in
      let i = 0
      while (i + 1 < STEPS.length && t >= STEPS[i + 1].at) i++
      if (i !== stepIndex) {
        stepIndex = i
        setState(STEPS[i].state)
      }

      // where it is: off the left edge, rolling in to the middle, sitting
      // there, then rolling on off the right edge
      const offstage = box.clientWidth / 2 + size
      let x = 0
      if (t < ROLL_IN[1]) x = -offstage * (1 - easeOut(clamp01((t - ROLL_IN[0]) / (ROLL_IN[1] - ROLL_IN[0]))))
      else if (t >= ROLL_OUT[0]) x = offstage * easeIn(clamp01((t - ROLL_OUT[0]) / (ROLL_OUT[1] - ROLL_OUT[0])))

      // turning as far as a wheel its width would, over that distance
      const turn = (x / (Math.PI * size)) * 360
      rollerRef.current.style.transform = `translateX(${x}px)`
      spinRef.current.style.transform = `rotate(${turn}deg)`
    }

    // only runs while the box is on screen; starts from the top when it comes back
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !shown) start = performance.now()
      shown = entry.isIntersecting
    })
    observer.observe(box)
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [size])

  return (
    <div className="aristotle-roll" ref={boxRef} aria-hidden="true">
      {size > 0 && (
        <div className="aristotle-roll__roller" ref={rollerRef}>
          {/* its own ground shadow, which slides along but doesn't turn */}
          <div className="aristotle-roll__shadow" />
          <div className="aristotle-roll__spin" ref={spinRef}>
            <AristotleAnimated width={size} state={state} trackCursor autoBlink breathe showShadow={false} />
          </div>
        </div>
      )}
    </div>
  )
}
