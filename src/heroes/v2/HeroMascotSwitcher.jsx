import { useEffect, useState } from 'react'
import Mascot from './Mascot.jsx'
import { PenTrinket, ArrowTrinket, NoteTrinket, TicketTrinket } from './MascotTrinkets.jsx'

const ORDER = ['blue', 'green', 'yellow', 'purple']

const VARIANTS = {
  blue: {
    fill: '#91BEFF',
    eyeColor: '#1E4890',
    mouthColor: '#0064FA',
    bg: '#E4F0FF',
    Trinket: PenTrinket,
    trinketClass: 'hero2-box__mascot-trinket--blue',
  },
  green: {
    fill: '#7FBE96',
    eyeColor: '#0F4C2D',
    mouthColor: '#00804D',
    bg: '#E7F5EB',
    Trinket: ArrowTrinket,
    trinketClass: 'hero2-box__mascot-trinket--green',
  },
  yellow: {
    fill: '#FFCA52',
    eyeColor: '#554C24',
    mouthColor: '#9D8107',
    bg: '#FFF4DE',
    Trinket: NoteTrinket,
    trinketClass: 'hero2-box__mascot-trinket--yellow',
  },
  purple: {
    fill: '#E29AF0',
    eyeColor: '#5B0472',
    mouthColor: '#C748E9',
    bg: '#F8E9FB',
    Trinket: TicketTrinket,
    trinketClass: 'hero2-box__mascot-trinket--purple',
  },
}

const CYCLE_INTERVAL = 2800
const ROLL_OFF_DURATION = 350
const ROLL_ON_DURATION = 450

export default function HeroMascotSwitcher({ isActive, onVariantChange }) {
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState('idle')

  useEffect(() => {
    onVariantChange?.(ORDER[index])
  }, [index, onVariantChange])

  useEffect(() => {
    if (!isActive) {
      setIndex(0)
      setPhase('idle')
      return
    }

    const intervalId = setInterval(() => {
      setPhase('rolling-off')
    }, CYCLE_INTERVAL)

    return () => clearInterval(intervalId)
  }, [isActive])

  useEffect(() => {
    if (phase === 'rolling-off') {
      const t = setTimeout(() => {
        setIndex((i) => (i + 1) % ORDER.length)
        setPhase('rolling-on')
      }, ROLL_OFF_DURATION)
      return () => clearTimeout(t)
    }
    if (phase === 'rolling-on') {
      const t = setTimeout(() => setPhase('idle'), ROLL_ON_DURATION)
      return () => clearTimeout(t)
    }
  }, [phase])

  const { fill, eyeColor, mouthColor, Trinket, trinketClass } = VARIANTS[ORDER[index]]

  return (
    <div className="hero2-box__mascots">
      <div
        className={`hero2-box__mascot${
          phase === 'rolling-off' ? ' hero2-box__mascot--roll-off' : phase === 'rolling-on' ? ' hero2-box__mascot--roll-on' : ''
        }`}
      >
        <Mascot
          fill={fill}
          eyeColor={eyeColor}
          mouthColor={mouthColor}
          bobDisabled={!isActive}
          motionPaused={!isActive}
        />
        {phase === 'idle' && (
          <Trinket
            className={`hero2-box__mascot-trinket ${trinketClass}${isActive ? ' hero2-box__mascot-trinket--bob' : ''}`}
          />
        )}
      </div>
    </div>
  )
}
