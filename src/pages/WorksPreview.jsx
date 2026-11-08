import { useState } from 'react'
import { Link } from 'react-router-dom'
import { projects } from '../data/projects.js'
import './WorksPreview.css'

// trying out layouts for the Works section: at most two big tiles, with the
// less highlighted projects as small squares. Nothing here touches the home
// page until a layout is picked.

const LAYOUTS = [
  { id: 'pair', label: 'Pair + row', note: 'Two big side by side, with every small project in one row underneath.' },
  { id: 'stagger', label: 'Staggered', note: 'Each big tile has two small ones stacked beside it, swapping sides on each row.' },
  { id: 'bento', label: 'Bento', note: 'One big next to a block of four small, then the second big across the full width.' },
  { id: 'lead', label: 'One lead', note: 'A single full-width project, with everything else as small squares.' },
]

// which projects get the big tiles, and the rest as small ones. The extras
// only pad this page out to a realistic count for comparing layouts
const FEATURED = ['project-one', 'project-two']
const EXTRAS = [
  { slug: 'extra-one', title: 'Small project', summary: 'A short description.', coverColor: '#e7e7e4' },
  { slug: 'extra-two', title: 'Small project', summary: 'A short description.', coverColor: '#e0e0dc' },
]
const big = FEATURED.map((slug) => projects.find((p) => p.slug === slug))
const small = projects.filter((p) => !FEATURED.includes(p.slug)).concat(EXTRAS)

function Tile({ project, size }) {
  return (
    <Link to={`/work/${project.slug}`} className={`works-tile works-tile--${size}`}>
      <span className="works-tile__cover" style={{ background: project.coverColor }}>
        {project.coverVideo && <video src={project.coverVideo} autoPlay loop muted playsInline />}
        {!project.coverVideo && project.coverImage && <img src={project.coverImage} alt="" />}
      </span>
      <span className="works-tile__title">{project.title}</span>
      <span className="works-tile__summary">{project.summary}</span>
    </Link>
  )
}

const bigTile = (i) => <Tile key={big[i].slug} project={big[i]} size="big" />
const smallTile = (i) => <Tile key={small[i].slug} project={small[i]} size="small" />

// tiles in reading order for each layout; the grid placement is in the CSS
function layoutTiles(id) {
  if (id === 'stagger') return [bigTile(0), smallTile(0), smallTile(1), smallTile(2), smallTile(3), bigTile(1)]
  if (id === 'bento') return [bigTile(0), smallTile(0), smallTile(1), smallTile(2), smallTile(3), bigTile(1)]
  if (id === 'lead') return [bigTile(0), <Tile key={big[1].slug} project={big[1]} size="small" />, ...small.map((_, i) => smallTile(i))]
  return [bigTile(0), bigTile(1), ...small.map((_, i) => smallTile(i))]
}

export default function WorksPreview() {
  // ?layout=bento opens straight on one layout
  const [layout, setLayout] = useState(() => new URLSearchParams(window.location.search).get('layout') ?? 'pair')
  const current = LAYOUTS.find((l) => l.id === layout)

  return (
    <main className="works-preview">
      <header className="works-preview__head">
        <h1>Works layouts</h1>
        <div className="view-toggle" role="group" aria-label="Layout">
          {LAYOUTS.map((l) => (
            <button
              key={l.id}
              type="button"
              className={`view-toggle__option${layout === l.id ? ' is-active' : ''}`}
              aria-pressed={layout === l.id}
              onClick={() => setLayout(l.id)}
            >
              {l.label}
            </button>
          ))}
        </div>
        <p>{current.note}</p>
      </header>
      <div className={`works-grid works-grid--${layout}`}>{layoutTiles(layout)}</div>
    </main>
  )
}
