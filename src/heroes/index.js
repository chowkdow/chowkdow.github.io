import { lazy } from 'react'

// Other heroes from earlier branches. They're kept here but switched off.
// The home page shows the name and the line about me unless one is picked.
//
// To try one put ?hero=grid (or v2 or legacy) on the home page's address.
// To turn one on for good set ACTIVE_HERO below to its key.
//
//   grid    the design3 branch: boxes on a 4-column grid beside the title
//   v2      the hero-v2 version from design3 (the step before the grid)
//   legacy  the hero from the first commit on main (with the dino game)
export const ACTIVE_HERO = null

export const HEROES = {
  grid: lazy(() => import('./grid/Hero.jsx')),
  v2: lazy(() => import('./v2/Hero.jsx')),
  legacy: lazy(() => import('./legacy/Hero.jsx')),
}

// The hero to show: the address's ?hero= first and then ACTIVE_HERO
export function pickHero() {
  const fromUrl = new URLSearchParams(window.location.search).get('hero')
  const key = fromUrl ?? ACTIVE_HERO
  return HEROES[key] ?? null
}
