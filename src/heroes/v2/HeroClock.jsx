import { useEffect, useState } from 'react'
import './HeroClock.css'

// Update this when you relocate.
const TIMEZONE = 'America/Toronto'

function getTimeParts() {
  const now = new Date()
  const hour24 = Number(
    new Intl.DateTimeFormat('en-US', { timeZone: TIMEZONE, hour: 'numeric', hourCycle: 'h23' }).format(now)
  )
  const label = new Intl.DateTimeFormat('en-US', {
    timeZone: TIMEZONE,
    hour: 'numeric',
    minute: '2-digit',
  }).format(now)
  const isDay = hour24 >= 6 && hour24 < 18
  return { label, isDay }
}

function SunIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="10" cy="10" r="4" fill="currentColor" />
      <g stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
        <line x1="10" y1="0.5" x2="10" y2="3" />
        <line x1="10" y1="17" x2="10" y2="19.5" />
        <line x1="0.5" y1="10" x2="3" y2="10" />
        <line x1="17" y1="10" x2="19.5" y2="10" />
        <line x1="3.5" y1="3.5" x2="5.3" y2="5.3" />
        <line x1="14.7" y1="14.7" x2="16.5" y2="16.5" />
        <line x1="16.5" y1="3.5" x2="14.7" y2="5.3" />
        <line x1="5.3" y1="14.7" x2="3.5" y2="16.5" />
      </g>
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M12 3a9 9 0 0 0 0 18 9 9 0 0 0 9-9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z"
        fill="currentColor"
      />
    </svg>
  )
}

export default function HeroClock({ className }) {
  const [{ label, isDay }, setTime] = useState(getTimeParts)

  useEffect(() => {
    const id = setInterval(() => setTime(getTimeParts()), 15000)
    return () => clearInterval(id)
  }, [])

  return (
    <div className={`hero2-clock${className ? ` ${className}` : ''}`}>
      {isDay ? <SunIcon /> : <MoonIcon />}
      <span>{label}</span>
    </div>
  )
}
