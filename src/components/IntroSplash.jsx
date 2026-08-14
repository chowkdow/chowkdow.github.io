import { useEffect, useState } from 'react'
import Mascot from './Mascot.jsx'
import { ROLL_IN_MS, LOOP_MS, EXIT_MS } from '../introTiming.js'
import './IntroSplash.css'

export default function IntroSplash({ onDone = () => {}, contained = false }) {
  const [exiting, setExiting] = useState(false)

  useEffect(() => {
    const exitTimer = setTimeout(() => setExiting(true), ROLL_IN_MS + LOOP_MS)
    const doneTimer = setTimeout(onDone, ROLL_IN_MS + LOOP_MS + EXIT_MS)
    return () => {
      clearTimeout(exitTimer)
      clearTimeout(doneTimer)
    }
  }, [onDone])

  const splashClassName = [
    'intro-splash',
    contained && 'intro-splash--contained',
  ]
    .filter(Boolean)
    .join(' ')

  const stageClassName = [
    'intro-mascot-stage',
    exiting && 'intro-mascot-stage--exiting',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={splashClassName}>
      <div className={stageClassName}>
        <Mascot size={220} />
      </div>
    </div>
  )
}
