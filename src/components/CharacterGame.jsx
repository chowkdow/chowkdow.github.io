import { useState } from 'react'
import MascotPicker from './MascotPicker.jsx'
import GooseGame from './GooseGame.jsx'

// the characters and Goose Crossing in one box: first pick who to play as
// (the studio, with their name on the wall), then Play runs the game
// straight away as them. Change character on the end screens comes back
// here, with the last one still picked
// layout: how the picking screen's laid out (see MascotPicker)
export default function CharacterGame({ layout = 'stack' }) {
  const [character, setCharacter] = useState('blue')
  const [playing, setPlaying] = useState(false)

  if (playing) {
    return <GooseGame character={character} autoStart onBack={() => setPlaying(false)} />
  }
  return (
    <MascotPicker
      look="studio"
      showName="blur"
      initial={character}
      layout={layout}
      onPlay={(picked) => {
        setCharacter(picked)
        setPlaying(true)
      }}
    />
  )
}
