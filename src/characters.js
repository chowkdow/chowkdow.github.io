// the four characters from the old home page, by colour: what each is
// called, its swatch colour (also the game's buttons and score when it's
// playing) and how its blink is timed, so they don't all blink at once
export const NAME = { blue: 'Soda', green: 'Pea', yellow: 'Toast', purple: 'Plum' }
export const SWATCH = { blue: '#2f7ee0', green: '#379256', yellow: '#d9a824', purple: '#b74fd6' }
export const BLINK = {
  blue: { delay: -0.4, duration: 3.6 },
  green: { delay: -2.7, duration: 4.1 },
  yellow: { delay: -1.3, duration: 3.3 },
  purple: { delay: -3.5, duration: 4.4 },
}

// each one's room: the studio's wall (deepest, up high), its middle, the
// pale where it meets the floor and the floor's lit white - the picker's
// backdrop, and the game's sky when it's playing
export const ROOM = {
  blue: { wall: '#3f74e0', mid: '#7fa9f7', pale: '#e0ebff', floor: '#f8fbff' },
  green: { wall: '#3f9060', mid: '#86c48c', pale: '#e4f3da', floor: '#fbfdf7' },
  yellow: { wall: '#f58a12', mid: '#ffb53d', pale: '#fff0c8', floor: '#fffbef' },
  purple: { wall: '#a243cc', mid: '#d389ee', pale: '#f6e2fc', floor: '#fefaff' },
}

// or a little studio for each one: a seamless backdrop, its colour
// richest high up the wall and washing out to a pale floor round the
// character's feet, a pool of light on the floor where it stands and the
// corners falling off darker - so it reads as a room it's standing in.
// The character's head is its palest part, so the wall stays deep behind
// it (no glow there) and only pales below its middle
// (x: how far across the character stands, for the light round its feet)
export const studio = ({ wall, mid, pale, floor }, x = '50%') =>
  [
    // the pool of light on the floor, round its feet
    `radial-gradient(48% 16% at ${x} 70%, rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0) 100%)`,
    // the corners falling into shade
    `radial-gradient(130% 95% at ${x} 62%, transparent 55%, ${wall}66 100%)`,
    // the wall curving down into the floor
    `linear-gradient(to bottom, ${wall} 0%, ${wall} 26%, ${mid} 48%, ${pale} 64%, ${floor} 76%, ${pale} 100%)`,
  ].join(', ')
export const STUDIO = Object.fromEntries(Object.entries(ROOM).map(([n, room]) => [n, studio(room)]))
// the word's colour: a pale tint of the character's own
export const WORD = { blue: '#eaf2ff', green: '#eef8e2', yellow: '#fff4cc', purple: '#fbeaff' }
// the shadow under its feet, in its own deep shade
export const SHADOW = { blue: '#1c3f8a', green: '#1d5634', yellow: '#8f5200', purple: '#5e1a7c' }
