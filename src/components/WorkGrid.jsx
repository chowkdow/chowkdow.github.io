import AristotleRoll from './AristotleRoll.jsx'
import MascotPicker from './MascotPicker.jsx'
import GooseGame from './GooseGame.jsx'
import HillSketch from './HillSketch.jsx'
import './WorkGrid.css'

// the work on the home page, in rows of a wide and a narrow tile (each
// one's place is set in WorkGrid.css by its number): one line saying what
// it was, labels across from it (tags), and an image, a looping video or a
// live scene for its box. Carta Wrapped and the Aristotle mascot, then the
// Hamming work and the BDC initiative dashboard
export const PROJECTS = [
  {
    title: 'Taking Carta Wrapped from first idea to launch',
    tags: ['Product launch'],
    // what the mouse says over it (BlueCursor.jsx)
    cursorLabel: 'Coming soon',
    // plays on repeat, the whole video shown (so the phone isn't cut off),
    // with the box filled out in the video's own peach either side
    video: '/videos/carta-wrapped-loop.mp4',
    fit: 'contain',
    background: '#f8e4dd',
  },
  {
    title: 'Bringing the Aristotle mascot to life',
    tags: ['Motion', 'Illustration'],
    // the apple rolling in, thinking, reading, writing and rolling out,
    // over and over
    Scene: AristotleRoll,
    // a pale cream, like Aristotle's own warm off-white
    background: '#f9f1e8',
  },
  {
    title: "Animating Hamming's brand to 100k+ views",
    tags: ['Animation'],
    // plays on repeat, filling its box
    video: '/videos/hamming-loop.mp4',
  },
  {
    title: 'Redesigning the BDC initiative dashboard',
    tags: ['User research', 'Redesign'],
    // the dashboard on a laptop (cut out, with its shadow) over pencil-
    // drawn hills on the forest green
    Scene: HillSketch,
    image: '/photos/bdc-laptop.png',
    alt: 'The BDC initiatives dashboard on a laptop: filters down the side, totals, a table of initiatives and two bar charts',
    position: 'center',
    background: '#2f5a45',
  },
]

// the playground, in its own section under the work: smaller things, side
// by side
export const PLAYGROUND = [
  {
    // an empty box until there's a recording or still of the flow
    title: 'Designing session scheduling in Aristotle',
    tags: ['New flow'],
    shape: 'tall',
  },
  {
    title: 'Redesigning the Carta Home skills directory',
    tags: ['MCP app'],
    shape: 'wide', // a wide box, to suit the video
    // plays on repeat, filling its box at the box's own size
    video: '/videos/carta-home-loop.mp4',
  },
  {
    title: 'Making the GP member experience more useful',
    tags: ['Frontend'],
    shape: 'landscape', // a long, low box, to suit the dashboard's shape
    // fills its box at the box's own size, trimmed off the bottom
    image: '/photos/gp-dashboard.png',
    alt: 'The GP member dashboard: total value, a chart of value by quarter, and valuation changes, carry drivers and recent documents',
  },
  {
    // the coloured characters from the old home page, each with its
    // trinket - pick one with the swatches
    title: 'A little family of characters for my old portfolio',
    tags: ['Illustration'],
    Scene: MascotPicker,
  },
  {
    // a little game from the old home page, playable in its box
    title: 'Goose Crossing, a tiny game about getting to class',
    tags: ['Game'],
    Scene: GooseGame,
  },
  {
    // the piano (and its flowers) on lavender, on repeat
    title: 'Presto, a discovery and booking app for piano lessons',
    tags: ['Mobile'],
    video: '/videos/presto-loop.mp4',
    shape: 'wide',
  },
  {
    // empty until there's a still or recording of it
    title: 'Mimo Pets',
    shape: 'tall',
  },
  {
    // empty until there's a still or recording of it
    title: 'GrandmaJohng',
  },
]

function WorkItem({ project, i }) {
  return (
    <article
      data-cursor-label={project.cursorLabel}
      className={`work-grid__item work-grid__item--${i + 1}${project.shape ? ` work-grid__item--${project.shape}` : ''}`}
    >
      <div
        className={`work-grid__tile${project.fit === 'contain' ? ' work-grid__tile--contain' : ''}`}
        style={project.background ? { background: project.background } : undefined}
      >
        {project.Scene && <project.Scene />}
        {project.image && (
          <img
            className="work-grid__image"
            src={project.image}
            alt={project.alt ?? ''}
            style={project.position ? { objectPosition: project.position } : undefined}
          />
        )}
        {project.video && (
          <video className="work-grid__image" src={project.video} autoPlay muted loop playsInline aria-hidden="true" />
        )}
      </div>
      <div className="work-grid__head">
        {/* one line saying what it was */}
        <h3 className="work-grid__title">{project.title}</h3>
        {/* small grey labels on the right: what kind of work */}
        {project.tags && (
          <ul className="work-grid__tags">
            {project.tags.map((tag) => (
              <li key={tag} className="work-grid__tag">
                {tag}
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  )
}

// a grid of projects (`label` names it for screen readers); `variant`
// picks its layout in WorkGrid.css
export default function WorkGrid({ projects = PROJECTS, label = 'Work', variant }) {
  return (
    <section
      id={label.toLowerCase()}
      className={`work-grid${variant ? ` work-grid--${variant}` : ''}`}
      aria-label={label}
    >
      {projects.map((project, i) => (
        <WorkItem key={i} project={project} i={i} />
      ))}
    </section>
  )
}
