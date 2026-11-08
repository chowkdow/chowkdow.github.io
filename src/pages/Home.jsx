import { Fragment, useState } from 'react'
import { flushSync } from 'react-dom'
import { Link } from 'react-router-dom'
import { folders, projects } from '../data/projects.js'
import ProjectCard from '../components/ProjectCard.jsx'
import HeroScene from '../components/HeroScene.jsx'
import './Home.css'

// small icons beside each view chip: a 2x2 grid for cards, a folder for folders
const CardsIcon = () => (
  <svg viewBox="0 0 24 24" className="view-toggle__icon" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
    <rect x="4" y="4" width="7" height="7" rx="1.8" />
    <rect x="13" y="4" width="7" height="7" rx="1.8" />
    <rect x="4" y="13" width="7" height="7" rx="1.8" />
    <rect x="13" y="13" width="7" height="7" rx="1.8" />
  </svg>
)

const FoldersIcon = () => (
  <svg viewBox="0 0 24 24" className="view-toggle__icon" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
    <path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z" />
  </svg>
)

const VIEWS = [
  { id: 'cards', label: 'Card view', Icon: CardsIcon },
  { id: 'folders', label: 'Folders view', Icon: FoldersIcon },
]

const PEEKS = 3 // most covers shown peeking out of a closed folder

// every project's cover (and title) carries one view-transition-name
// wherever it currently appears - a card, a folder peek, or a row in an
// open folder - so the browser morphs it between them on each change
const coverName = (project) => ({ viewTransitionName: `cover-${project.slug}`, viewTransitionClass: 'cover' })
const titleName = (project) => ({ viewTransitionName: `title-${project.slug}`, viewTransitionClass: 'title' })

// a project's cover media: image, else the first frame of its video
function CoverMedia({ project }) {
  if (project.coverImage) return <img src={project.coverImage} alt="" />
  if (project.coverVideo) {
    // #t=0.1 makes browsers paint a frame without playing the video
    return <video src={`${project.coverVideo}#t=0.1`} muted playsInline preload="metadata" />
  }
  return null
}

const SIDE_CARDS = 2 // tall cards beside each featured one

// an empty slot, until there's a project to fill it
const EmptyCard = () => (
  <div className="project-card" aria-hidden="true">
    <div className="project-card__empty" />
    <div className="project-card__caption" />
  </div>
)

// each row: one big featured card, with two tall cards filling the other half
function ProjectCards() {
  const featured = projects.filter((p) => p.featured)
  const others = projects.filter((p) => !p.featured)

  return (
    <div className="project-cards">
      {featured.map((project, i) => (
        <Fragment key={project.slug}>
          <ProjectCard project={project} />
          {Array.from({ length: SIDE_CARDS }, (_, j) => {
            const side = others[i * SIDE_CARDS + j]
            return side ? <ProjectCard key={side.slug} project={side} /> : <EmptyCard key={j} />
          })}
        </Fragment>
      ))}
    </div>
  )
}

// one row per project, with a square cover thumbnail
function ProjectRows({ items }) {
  return (
    <ul className="project-list">
      {items.map((project) => (
        <li key={project.slug}>
          <Link to={`/work/${project.slug}`} className="project-list__row">
            <span className="project-list__thumb" style={{ background: project.coverColor, ...coverName(project) }} aria-hidden="true">
              <CoverMedia project={project} />
            </span>
            <span className="project-list__year">{project.year}</span>
            <span className="project-list__main">
              <span className="project-list__title" style={titleName(project)}>
                {project.title}
              </span>
              <span className="project-list__summary">{project.summary}</span>
            </span>
            <span className="project-list__tags">{project.tags?.join(' · ')}</span>
            <span className="project-list__arrow" aria-hidden="true">
              →
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

// a folder-shaped tile: back panel with a tab, a few covers peeking out of
// the top, and the front panel carrying the name and count
function FolderTile({ folder, items, open, onToggle }) {
  return (
    <button
      type="button"
      className={`folder${open ? ' is-open' : ''}`}
      style={{
        '--folder': folder.color,
        '--folder-tab': folder.tab,
        // its own transition layer, so opening a folder doesn't flicker the tiles
        viewTransitionName: `folder-${folder.id}`,
        viewTransitionClass: 'folder',
      }}
      aria-expanded={open}
      aria-controls={`folder-panel-${folder.id}`}
      onClick={onToggle}
    >
      <span className="folder__back" aria-hidden="true" />
      <span className="folder__peeks" aria-hidden="true">
        {items.slice(0, PEEKS).map((project, i) => (
          <span
            key={project.slug}
            className="folder__peek"
            // an open folder's covers live in its rows instead
            style={{ '--i': i, background: project.coverColor, ...(open ? {} : coverName(project)) }}
          >
            <CoverMedia project={project} />
          </span>
        ))}
      </span>
      <span className="folder__front">
        <span className="folder__name">{folder.name}</span>
        <span className="folder__count">
          {items.length} {items.length === 1 ? 'project' : 'projects'}
        </span>
      </span>
    </button>
  )
}

function ProjectFolders({ openId, onToggle }) {
  const byFolder = folders.map((folder) => ({
    folder,
    items: projects.filter((p) => p.folder === folder.id),
  }))
  const open = byFolder.find((f) => f.folder.id === openId)

  return (
    <div className="project-folders">
      <div className="folders">
        {byFolder.map(({ folder, items }) => (
          <FolderTile
            key={folder.id}
            folder={folder}
            items={items}
            open={folder.id === openId}
            onToggle={() => onToggle(folder.id)}
          />
        ))}
      </div>
      {open && (
        <div className="folder-panel" id={`folder-panel-${open.folder.id}`}>
          <ProjectRows items={open.items} />
        </div>
      )}
    </div>
  )
}

// runs a state change inside a view transition, so named covers and titles
// morph to their new spots. Without support, or with reduced motion, it
// just applies the change
function transition(update) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || reduce) {
    update()
    return
  }
  document.startViewTransition(() => flushSync(update))
}

export default function Home() {
  const [view, setView] = useState('cards')
  const [openFolder, setOpenFolder] = useState(null)

  function changeView(next) {
    if (next === view) return
    transition(() => {
      setView(next)
      setOpenFolder(null)
    })
  }

  // clicking the open folder closes it; clicking another switches to it
  function toggleFolder(id) {
    transition(() => setOpenFolder((current) => (current === id ? null : id)))
  }

  return (
    <>
      <header className="home-intro">
        <h1 className="home-intro__name">Jennifer Yi</h1>
        <p className="home-intro__cap">
          Designing and building thoughtful digital products, from the first sketch to the final line of code.
        </p>
      </header>
      <HeroScene />
      <section className="home-projects" aria-labelledby="projects-heading">
        <div className="home-projects__head">
          <h2 id="projects-heading">Works</h2>
          <div className="view-toggle" role="group" aria-label="Project view">
            {VIEWS.map((v) => (
              <button
                key={v.id}
                type="button"
                className={`view-toggle__option${view === v.id ? ' is-active' : ''}`}
                aria-pressed={view === v.id}
                onClick={() => changeView(v.id)}
              >
                <v.Icon />
                {v.label}
              </button>
            ))}
          </div>
        </div>
        {view === 'cards' ? <ProjectCards /> : <ProjectFolders openId={openFolder} onToggle={toggleFolder} />}
      </section>
    </>
  )
}
