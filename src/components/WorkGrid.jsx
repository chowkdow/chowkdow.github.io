import AristotleRoll from './AristotleRoll.jsx'
import MascotPicker from './MascotPicker.jsx'
import ImageRow from './ImageRow.jsx'
import PetalGradient from './PetalGradient.jsx'
import SoftBlocks from './SoftBlocks.jsx'
import GreenStripes from './GreenStripes.jsx'
import { Fragment } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AboutSection from './AboutSection.jsx'
import bdc from '../caseStudies/bdc.js'
import gp from '../caseStudies/gp.js'
import './WorkGrid.css'

// every project has a case study at /work/<slug>: its own file in
// src/caseStudies when it has one (BDC, GP), a starter one otherwise
//
// the home page's work, then the playground under it: each one even grid,
// four boxes across, every box the same square - the playground opening
// with the landscape scene. A project goes in the playground with
// `playground: true`. No words under the boxes: the mouse says what each
// one is
export const PROJECTS = [
  {
    slug: 'carta-wrapped',
    // its short name and one line about it, under its box
    name: 'The Annual Return',
    blurb: 'From first idea to launch',
    title: 'Taking The Annual Return from first idea to launch',
    tags: ['Product launch'],
    // plays on repeat, filling its box: just the phone, on a transparent
    // background (so whatever's behind it shows round it). The video's
    // wide, but the phone's in the middle, so it comes out big
    video: '/videos/annual-return-loop.webm',
    // a little smaller than the box, so the phone has room round it, and
    // nudged down a touch to sit in the middle (it's a little high in the
    // video itself)
    zoom: 0.82,
    shift: '2.5%',
    // behind the phone, a soft glow: pale pink-white at the top deepening
    // to peach, with a warm orange bloom low down and a pale butter yellow
    // at the bottom right
    background: [
      'radial-gradient(55% 42% at 42% 90%, #ff7a2e, rgba(255, 122, 46, 0) 100%)',
      'radial-gradient(38% 30% at 100% 88%, #fbe6b8, rgba(251, 230, 184, 0) 100%)',
      'linear-gradient(to bottom, #f6eeeb 0%, #f6dbd2 40%, #f8c1a4 72%, #f9c9a6 100%)',
    ].join(', '),
  },
  {
    // (the same title as its case study's)
    slug: bdc.slug,
    // its short name and one line about it, under its box
    name: 'BDC Dashboard',
    blurb: 'A redesign that grew adoption 4x',
    title: bdc.title,
    tags: ['User research', 'Redesign'],
    // the dashboard's screen on its own (rounded corners, transparent round
    // them), big, starting a little in from the box's left and running off
    // its right edge, with a soft shadow, over the box's background
    // (a smaller copy of the full screenshot, made for the box: the full one
    // is 2880px wide, and shrunk ten times over it came out soft)
    image: '/photos/bdc-screen-card.png',
    alt: 'The BDC initiatives dashboard: filters down the side, totals, a table of initiatives and two bar charts',
    bleed: 'right',
    shadow: true,
    // behind it: soft out-of-focus yellow petals (PetalGradient.jsx)
    Scene: PetalGradient,
    background: '#cdd5d3',
  },
  {
    slug: 'hamming',
    // its short name and one line about it, under its box
    name: 'Hamming',
    blurb: 'Brand animations seen 100k+ times',
    title: "Animating Hamming's brand to 100k+ views",
    tags: ['Animation'],
    // plays on repeat, filling its box
    video: '/videos/hamming-loop-2.mp4',
    // it's 16:9 with the logo in the middle half: set in a strip 82% of
    // the box's height, so less of its sides is cropped and the logo has
    // more room round it, the strips left above and below filled in its own
    // edge colours - near-black on top, pale blue at the bottom
    band: 0.82,
    background: 'linear-gradient(to bottom, #010304 50%, #ecf4fe 50%)',
  },
]

// and everything else, after them
export const PLAYGROUND = [
  {
    slug: 'carta-home',
    // its short name and one line about it, under its box
    name: 'Carta Home',
    blurb: 'Redesigning the skills directory',
    title: 'Redesigning the Carta Home skills directory',
    tags: ['MCP app'],
    video: '/videos/carta-home-loop.mp4',
    // its chat box (the only thing in it, about 58% of its width) shown big:
    // the video zoomed in so the box nearly spans the square, only empty
    // off-white cut off its sides, the box filled out above and below in
    // the same off-white
    fit: 'contain',
    zoom: 1.5,
    background: '#f2f3ec',
  },
  {
    // the piano (and its flowers) on lavender, on repeat
    slug: 'presto',
    // its short name and one line about it, under its box
    name: 'Presto',
    blurb: 'Find and book piano lessons',
    title: 'Presto, a discovery and booking app for piano lessons',
    tags: ['Mobile'],
    // two of its screens on phones, both whole, side by side and
    // staggered: the splash a little higher on the left, the sign up lower
    // on the right, each casting a shadow down to the right
    image: '/photos/presto-screens.png',
    alt: "Two Presto screens on phones: the splash with the app's calendar icon, and the sign up with a grand piano on a keyboard path",
    // on a soft, blurred room of light: boxy blocks of slate blue, plum
    // and mauve-pink standing on a pale lilac floor, a bright glow between
    // them (SoftBlocks.jsx)
    Scene: SoftBlocks,
    background: '#e6def3',
  },
  {
    // (the same title as its case study's)
    slug: gp.slug,
    // its short name and one line about it, under its box
    name: 'GP Member Experience',
    blurb: 'Making the member dashboard more useful',
    title: gp.title,
    tags: ['Frontend'],
    // the dashboard's window on a transparent background, a little in from
    // the box's left and sitting on its bottom edge, running off the bottom
    // and right - made small for the box (the full image is 3840px wide, and
    // shrunk that far it came out soft)
    image: '/photos/gp-dashboard-card.png',
    alt: 'The GP member dashboard: total value, a chart of value by quarter, and valuation changes, carry drivers and recent documents',
    shadow: true,
    // behind it: deep green stripes with a slant of light through them
    // (GreenStripes.jsx)
    Scene: GreenStripes,
    background: '#3a6850',
  },
  {
    slug: 'wall-of-love',
    // its short name and one line about it, under its box
    name: 'Wall of Love',
    blurb: 'Custom icons for testimonials',
    title: "Custom icons for Aristotle's wall of love",
    tags: ['Iconography'],
    // the live page - the box goes straight there (in a new tab), not to a
    // case study
    url: 'https://www.heyaristotle.com/testimonials',
    external: true,
    // a grid of the icons, shown whole in the middle of the box, shrunk
    // to leave a margin of grey round it
    image: '/photos/wall-of-love.png',
    alt: 'A grid of twenty-five hand-drawn face icons in bright colours, in five styles: curly hair, a wave of hair, a cap, a curl on top and a big open smile',
    fit: 'contain',
    zoom: 0.54,
    // behind them: a white panel framing the grid, on light grey
    background: 'linear-gradient(#fff, #fff) center / 64% 60% no-repeat, #ebebeb',
  },
  {
    // the characters from the old home page, each with its trinket,
    // standing in a little studio with its name (Soda, Pea, Toast, Plum) big
    // on the wall behind it - pick one with the swatches under it and it
    // pops in with a bounce, its name softly fading over (MascotPicker.jsx)
    slug: 'characters',
    name: 'Characters',
    blurb: 'A little family',
    playground: true,
    title: 'A little family of characters for my old portfolio',
    tags: ['Interaction'],
    Scene: MascotPicker,
    sceneProps: { look: 'studio', showName: 'blur', pop: true, nameMotion: false },
    tryIt: true,
    // played with in its box - so the box isn't a link (see Small)
    interactive: true,
  },
  {
    slug: 'aristotle-mascot',
    // its short name and one line about it, under its box
    name: 'Aristotle Mascot',
    blurb: 'Bringing the apple to life',
    title: 'Bringing the Aristotle mascot to life',
    tags: ['Motion', 'Illustration'],
    // its case study's facts, until it has a file of its own
    timeline: 'July 2026',
    role: 'Design Engineer Intern',
    team: ['Founding Design Engineer', 'Cofounder', 'Design Engineer Intern'],
    comingSoon: true,
    // the apple rolling in, thinking, reading, writing and rolling out,
    // over and over, over a green valley with cloud pouring in at its far
    // end (a square from the photo by Joseph Liu on Unsplash)
    Scene: AristotleRoll,
    background: "#7fa64a url('/photos/mascot-clouds.jpg') center / cover",
  },
  {
    // empty until there's a still or recording of it
    slug: 'grandmajohng',
    // its short name and one line about it, under its box
    name: 'Grand-Mahjong',
    blurb: 'Inspired when playing with my grandparents',
    // (in the playground, under the work)
    playground: true,
    title: 'Grand-Mahjong',
    tags: ['Game design'],
    // the game's twelve pixel tiles (the east, west, north and south winds
    // among them) in the middle of a white board
    image: '/photos/grand-mahjong-tiles.png',
    alt: 'Twelve pixel mahjong tiles in two rows on white, among them the east, west, north and south winds',
    // on hover, in its place: the game's table on its own, a pixel mahjong
    // table turned on its corner, straight on the grey (on a square of its
    // own, so it can be as tall as the box allows)
    hoverImage: '/photos/grand-mahjong-table.png',
    fit: 'contain',
    zoom: 0.8,
    // behind it: the Geese box's light grey
    background: '#ebebeb',
  },
  {
    // the show's logo, in white blackletter
    slug: 'fashion-for-change',
    // its short name, under its box
    name: 'Fashion for Change',
    blurb: 'A logo for a fashion show',
    // (in the playground, under the work)
    playground: true,
    title: 'Fashion for Change',
    tags: ['Logo'],
    image: '/photos/fashion-for-change-logo.png',
    alt: 'The Fashion for Change logo in white blackletter',
    fit: 'contain',
    // (white on transparent: on a blurred photo of a city at night)
    background: "#222 url('/photos/fashion-for-change-bg.jpg') center / cover",
  },
  {
    // my name animated, on repeat: a blue gradient sky, a white flower
    // blooming, then "Jennifer Yi" in a blue gradient on white. Shown whole,
    // as a small screen in the middle of the box (80% of its width), the
    // grey all round it
    slug: 'name-animation',
    name: 'Name Animation',
    blurb: 'An animation for my old portfolio',
    playground: true,
    tags: ['Motion'],
    video: '/videos/name-animation.mp4',
    fit: 'contain',
    zoom: 0.8,
    background: '#ebebeb',
    // just to look at: no case study
    interactive: true,
  },
  {
    // a set of little faces in three rows: coloured circles from cross to
    // happy, faces from frozen to on fire, and water drops filling up from
    // empty to full - shown whole on a white panel
    slug: 'status-faces',
    name: 'How Are You Feeling?',
    blurb: 'Survey reactions',
    playground: true,
    tags: ['Iconography'],
    image: '/photos/status-faces.png',
    alt: 'Fifteen little faces in three rows: coloured circles from cross to happy, faces from frozen to on fire, and water drops filling up from empty to full',
    fit: 'contain',
    zoom: 0.46,
    // on a white panel with a margin round the grid (7% of the box on every
    // side, a little more than Wall of Love's 5%), on the grey: the grid's
    // 46% of the box wide and, at its shape, 32% tall
    background: 'linear-gradient(#fff, #fff) center / 60% 46% no-repeat, #ebebeb',
    // just to look at: no case study
    interactive: true,
  },
  {
    // three of the pets in a line across the middle of the box: the tomato,
    // the pink blob with its sparkle and the black cat - the same size to
    // the eye (the blob's sparkle sticks out past its body, so it's a little
    // wider), close together (ImageRow.jsx)
    slug: 'mimo-pets',
    // its short name and one line about it, under its box
    name: 'Mimo Pets',
    blurb: 'Making browser extensions cute',
    // (in the playground, under the work)
    playground: true,
    title: 'Mimo Pets',
    tags: ['Designathon'],
    Scene: ImageRow,
    sceneProps: {
      // (the row's the box's full width, so these are shares of the box:
      // bodies a fifth of it each, close together)
      side: '0%',
      gap: '0.4%',
      // (in the middle of the box, up and down)
      center: true,
      items: [
        { src: '/photos/mimo-tomato.png', alt: 'A tomato, awake, with big eyes', width: '20%' },
        { src: '/photos/mimo-blob.png', alt: 'A pink blob with big eyes and a yellow sparkle', width: '21.9%' },
        { src: '/photos/mimo-cat.png', alt: 'A little black cat with round white eyes', width: '20%' },
      ],
    },
    // behind them: a soft, warm haze of mimosa puffs, a few in focus in
    // the middle and the rest blurred to buttery yellow (photo by Tsuyoshi
    // Kozu on Unsplash, its colour softened to 70%), filling the box. (Tried before: mimo-bg-5.jpg, a
    // few puffs on a stem; mimo-bg-4.jpg, the fuller branch; mimo-bg-2.jpg,
    // the blurred petals)
    background: "#e6d6a8 url('/photos/mimo-bg-6.jpg') center / cover",
    // just to look at: no case study
    interactive: true,
  },
  {
    // an illustration: a little blue car on a curving road between clouds
    // of pink cherry blossom - square, like its box, so it fills it
    slug: 'blossom-road',
    name: 'Blossom Road',
    blurb: 'A drive through cherry blossoms',
    // (in the playground, under the work)
    playground: true,
    tags: ['Illustration'],
    image: '/photos/blossom-road.jpg',
    alt: 'A little blue car on a curving road between clouds of pink cherry blossom, a crossing in the corner',
    background: '#ebebeb',
    // just to look at: no case study
    interactive: true,
  },
  {
    // an illustration: two geese seen from under the pond, swimming among
    // bubbles and lily pads
    slug: 'geese-underwater',
    name: 'Under the Pond',
    blurb: 'Geese seen from below',
    // (in the playground, under the work)
    playground: true,
    tags: ['Illustration'],
    image: '/photos/geese-pond.jpg',
    alt: 'Two white geese seen from under the water, paddling among bubbles, lily pads and waterweed',
    // (square, like its box, so it fills it)
    background: '#ebebeb',
    // just to look at: no case study
    interactive: true,
  },
]

// what's in a project's box: its live scene, image or looping video
function Tile({ project }) {
  return (
    <div
      className={`work-grid__tile${project.fit === 'contain' ? ' work-grid__tile--contain' : ''}${project.fade ? ' work-grid__tile--fade' : ''}`}
      style={project.background ? { background: project.background } : undefined}
    >
      {project.Scene && <project.Scene {...project.sceneProps} />}
      {/* (grain: fine film grain over the box's colour, under its picture) */}
      {project.grain && <div className="grain" style={{ opacity: project.grain }} aria-hidden="true" />}
      {/* (corner: a little number or word in the box's bottom right) */}
      {project.corner && (
        <span className="work-grid__corner" aria-hidden="true">
          {project.corner}
        </span>
      )}
      {project.image && (
        <img
          className={`work-grid__image${project.bleed ? ` work-grid__image--bleed-${project.bleed}` : ''}${project.hoverImage ? ' work-grid__image--base' : ''}`}
          src={project.image}
          alt={project.alt ?? ''}
          style={{
            objectPosition: project.position,
            // (nudge: moved across, as a share of the box, before zooming)
            transform:
              [project.nudge && `translateX(${project.nudge})`, project.zoom && `scale(${project.zoom})`]
                .filter(Boolean)
                .join(' ') || undefined,
            filter: project.shadow ? 'drop-shadow(0 6px 14px rgba(0, 0, 0, 0.18))' : undefined,
          }}
        />
      )}
      {/* (hoverImage: another picture laid exactly over it, the same size
          and place, that shows in its place while the mouse is over the box -
          the first fading out, so only the second shows) */}
      {project.hoverImage && (
        <img
          className="work-grid__image work-grid__image--hover"
          src={project.hoverImage}
          alt=""
          style={{
            objectPosition: project.position,
            transform: project.zoom ? `scale(${project.zoom})` : undefined,
            filter: project.shadow ? 'drop-shadow(0 6px 14px rgba(0, 0, 0, 0.18))' : undefined,
          }}
        />
      )}
      {project.video && (
        <video
          className="work-grid__image"
          src={project.video}
          style={
            project.band
              ? // (band: a wide video set in a strip across the middle, that
                // share of the box's height, still filling its width)
                { top: `${(1 - project.band) * 50}%`, height: `${project.band * 100}%`, transform: 'none' }
              : project.zoom
                ? { transform: `translateY(${project.shift ?? 0}) scale(${project.zoom})` }
                : undefined
          }
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
        />
      )}
    </div>
  )
}

// under each box: its short name with its labels across from it, then a
// line about it in grey
function Caption({ name, blurb, tags, external, tryIt }) {
  return (
    <div className="work-grid__caption">
      <div className="work-grid__caption-top">
        <h3 className="work-grid__name">{name}</h3>
        {(tags?.length > 0 || tryIt) && (
          <ul className="work-grid__tags">
            {tags?.map((tag) => (
              <li key={tag} className="work-grid__tag">
                {tag}
              </li>
            ))}
            {/* (tryIt: a coloured "Try it!" after the others, on the ones
                you can play with right there) */}
            {tryIt && <li className="work-grid__tag work-grid__tag--try">Try it!</li>}
          </ul>
        )}
      </div>
      {blurb && (
        <p className="work-grid__blurb">
          {blurb}
          {/* (a box that goes off to another site: an arrow out, up and
              to the right, at the right end of its line) */}
          {external && (
            <svg className="work-grid__external" viewBox="0 0 16 16" width="18" height="18" aria-hidden="true">
              <path d="M5 11l6-6M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </p>
      )}
    </div>
  )
}

// one project: its box with its caption under it, the whole thing a link to
// its case study (the mouse saying so). One that's played with in its box
// (`interactive`: the game, the characters) keeps its box playable
// instead, with a small black square arrow in the box's corner - and its
// title - going to the case study
function Small({ project }) {
  const to = `/work/${project.slug}`
  // (its name and tags, then its line about it)
  const title = (
    <Caption name={project.name ?? project.title} blurb={project.blurb} tags={project.tags} external={project.external} tryIt={project.tryIt} />
  )
  // (an empty box: just the grey, nothing under it)
  if (project.empty) {
    return (
      <article className="work-grid__small" aria-hidden="true">
        <div className="work-grid__tile" />
      </article>
    )
  }
  // (one that goes off to its live page instead of a case study)
  if (project.external) {
    return (
      <article className={`work-grid__small${project.wide ? ' work-grid__small--wide' : ''}`} data-cursor-label="Visit site">
        <a href={project.url} className="work-grid__link" target="_blank" rel="noopener noreferrer">
          <Tile project={project} />
          {title}
        </a>
      </article>
    )
  }
  // (one that's played with right there in its box, or anything in the
  // playground: no case study, so nothing about it is a link)
  if (project.interactive || project.playground) {
    return (
      <article className={`work-grid__small${project.wide ? ' work-grid__small--wide' : ''}`}>
        <Tile project={project} />
        {title}
      </article>
    )
  }
  return (
    <article className={`work-grid__small${project.wide ? ' work-grid__small--wide' : ''}`} data-cursor-label="Read case study">
      <Link to={to} className="work-grid__link">
        <Tile project={project} />
        {title}
      </Link>
    </article>
  )
}

// the home page's three parts, picked from one line of words over them
// (the one showing dark, the rest a light grey). Which is showing lives in
// the address (#playground, #about; none for work), so the header's links
// can pick one too, and a shared link opens on it
export const SECTIONS = [
  { id: 'work', label: 'Work' },
  { id: 'playground', label: 'Playground' },
  { id: 'about', label: 'About' },
]

export default function WorkGrid({ projects = PROJECTS, playground = PLAYGROUND }) {
  const all = [...projects, ...playground]
  const { hash } = useLocation()
  const navigate = useNavigate()
  const tab = SECTIONS.some((s) => s.id === hash.slice(1)) ? hash.slice(1) : 'work'
  // (swapping in place: the page stays where it is - `stay` tells the
  // header not to scroll)
  const pick = (id) => navigate({ hash: id === 'work' ? '' : id }, { replace: true, state: { stay: true } })

  return (
    <section id="work" className="work-grid">
      <nav className="work-grid__tabs" aria-label="Sections">
        {SECTIONS.map(({ id, label }, i) => (
          <Fragment key={id}>
            <button type="button" className="work-grid__tab" aria-pressed={tab === id} onClick={() => pick(id)}>
              {/* (a comma after each but the last) */}
              {label}
              {i < SECTIONS.length - 1 && ','}
            </button>{' '}
          </Fragment>
        ))}
      </nav>

      {tab === 'work' && (
        <div className="work-grid__boxes">
          {all
            .filter((p) => !p.playground)
            .map((project) => (
              <Small key={project.slug} project={project} />
            ))}
        </div>
      )}

      {tab === 'playground' && (
        <div className="work-grid__boxes">
          {all
            .filter((p) => p.playground)
            .map((project) => (
              <Small key={project.slug} project={project} />
            ))}
        </div>
      )}

      {tab === 'about' && <AboutSection />}
    </section>
  )
}
