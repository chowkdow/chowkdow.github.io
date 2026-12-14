import { useEffect, useLayoutEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { CASE_STUDIES } from '../caseStudies/index.js'
import { starterStudy } from '../caseStudies/starter.js'
import { PLAYGROUND, PROJECTS } from '../components/WorkGrid.jsx'
import './CaseStudy.css'

// a case study page: the
// title, a short summary and the facts (timeline, role...) over a big cover,
// then one section after another - each a small grey label, a heading that
// says what happened, and mostly visuals with a few lines between them -
// with the sections listed down the left, the one you're reading marked

// a picture, video, live drawing (`Scene`, with its `props`) or - until
// it's made - a placeholder saying what goes there
function Visual({ visual }) {
  const { src, video, Scene, props, alt = '', note, caption, aspect = '16 / 10' } = visual
  const made = src || video || Scene
  return (
    <figure className="case__figure">
      <div className={`case__visual${made ? '' : ' case__visual--todo'}`} style={{ aspectRatio: aspect }}>
        {Scene && <Scene {...props} />}
        {src && <img src={src} alt={alt} />}
        {video && <video src={video} autoPlay muted loop playsInline aria-hidden="true" />}
        {!made && (
          <p className="case__todo">
            <span className="case__todo-label">Visual</span>
            {note}
          </p>
        )}
      </div>
      {caption && <figcaption className="case__caption">{caption}</figcaption>}
    </figure>
  )
}

function Block({ block }) {
  switch (block.type) {
    case 'text':
      return (
        <div className={`case__text${block.draft ? ' case__text--draft' : ''}`}>
          {block.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      )
    case 'point':
      // one beat: a full sentence saying what happened, then a few plain
      // sentences of detail. Over it, optionally, a small grey number or a
      // `kicker` naming what kind of beat it is - the story's turns
      // (Problem statement, Challenge, Constraint, Decision, Deliverable)
      // each a small square badge in its own colour
      return (
        <div className={`case__point${block.draft ? ' case__point--draft' : ''}`}>
          {block.number != null && <span className="case__point-number">{String(block.number).padStart(2, '0')}</span>}
          {block.kicker && <Badge kind={block.kicker} />}
          <h3 className="case__point-title">{block.title}</h3>
          {block.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      )
    case 'list':
      return (
        <ul className="case__list">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )
    case 'visual':
      return (
        <div className={block.wide ? 'case__wide' : undefined}>
          <Visual visual={block} />
        </div>
      )
    case 'pair':
      return (
        <div className="case__pair">
          {block.visuals.map((v, i) => (
            <Visual key={i} visual={{ aspect: '4 / 5', ...v }} />
          ))}
        </div>
      )
    case 'stats':
      // each number with what it counts under it - or, with a visual over
      // it (`visual`), the number and what it counts as one line, one size
      return (
        <div className="case__stats">
          {block.items.map((s) => (
            <div key={s.label} className="case__stat">
              {s.visual && <Visual visual={{ aspect: '4 / 3', ...s.visual }} />}
              {s.visual ? (
                <p className="case__stat-line">
                  {s.value} {s.label}
                </p>
              ) : (
                <>
                  <p className="case__stat-value">{s.value}</p>
                  <p className="case__stat-label">{s.label}</p>
                </>
              )}
            </div>
          ))}
        </div>
      )
    case 'columns':
      return (
        <div className="case__columns">
          {block.items.map((c) => (
            <div key={c.title}>
              <h3>{c.title}</h3>
              <p>{c.body}</p>
            </div>
          ))}
        </div>
      )
    case 'steps':
      return (
        <ol className="case__steps">
          {block.items.map((s, i) => (
            <li key={s.title}>
              <span className="case__step-number">{String(i + 1).padStart(2, '0')}</span>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
      )
    default:
      return null
  }
}

// a turn in the story, as a small badge in its kind's colour
function Badge({ kind }) {
  const key = kind.toLowerCase().replace(/\s+/g, '-')
  return <span className={`case__badge case__badge--${key}`}>{kind}</span>
}

// which section is being read: the one crossing a line 40% down the screen
function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
      },
      { rootMargin: '-40% 0px -59% 0px' },
    )
    for (const id of ids) {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    }
    return () => observer.disconnect()
  }, [ids])
  return active
}

export default function CaseStudy() {
  const { slug } = useParams()
  // its own written case study, or a starter one made from its home page box
  const project = [...PROJECTS, ...PLAYGROUND].find((p) => p.slug === slug)
  // (none for the playground's boxes, or any played with right there on the
  // home page)
  const study = CASE_STUDIES[slug] ?? (project && !project.interactive && !project.playground ? starterStudy(project) : null)
  const [ids] = useState(() => study?.sections.map((s) => s.id) ?? [])
  const active = useActiveSection(ids)

  // (arriving from partway down the home page: start at the top)
  // (before it's drawn, so there's no flash of it partway down)
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [slug])

  // back: if you came here from the site, just step back - the home page
  // then lands where you left it. Otherwise (a shared link) the link
  // itself goes to the home page's work
  const navigate = useNavigate()
  const goBack = (e) => {
    if (window.history.state?.idx > 0) {
      e.preventDefault()
      navigate(-1)
    }
  }

  if (!study) return <Navigate to="/" replace />
  const { cover } = study

  return (
    <main className="case page-in">
      {/* the sections, down the left; the one being read marked */}
      <nav className="case__nav" aria-label="Sections">
        <div className="case__nav-inner">
          {/* back to the work: an arrow in a small black square */}
          <Link to="/#work" className="case__back" aria-label="Back to work" onClick={goBack}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M19 12H5M11 6l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
            </svg>
          </Link>
          <ol>
            {study.sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className={s.id === active ? 'is-active' : undefined}>
                  {s.label}
                </a>
              </li>
            ))}
          </ol>
        </div>
      </nav>

      <div className="case__inner">
        <header className="case__head">
          <h1 className="case__title">{study.title}</h1>
          {study.summary && <p className="case__summary">{study.summary}</p>}
          <dl className="case__facts">
            {study.facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                {f.value.map((v) =>
                  typeof v === 'string' ? (
                    <dd key={v}>{v}</dd>
                  ) : (
                    // a link out, in a new tab
                    <dd key={v.text}>
                      <a href={v.href} className="case__fact-link" target="_blank" rel="noopener noreferrer">
                        {v.text} ↗
                      </a>
                    </dd>
                  ),
                )}
              </div>
            ))}
          </dl>
        </header>

        {/* the cover: the project's own box from the home page, bigger */}
        <div className="case__wide">
          <div className={`case__cover${cover.fit === 'contain' ? ' case__cover--contain' : ''}`} style={{ background: cover.background }}>
            {cover.Scene && <cover.Scene />}
            {cover.image && (
              <img
                src={cover.image}
                alt={cover.alt ?? ''}
                style={{
                  transform: cover.zoom ? `scale(${cover.zoom})` : undefined,
                  filter: cover.shadow ? 'drop-shadow(0 10px 24px rgba(0, 0, 0, 0.2))' : undefined,
                }}
              />
            )}
            {cover.video && <video src={cover.video} autoPlay muted loop playsInline aria-hidden="true" />}
          </div>
        </div>

        {study.sections.map((s) => (
          <section key={s.id} id={s.id} className="case__section">
            <p className="case__label">{s.label}</p>
            <h2 className="case__heading">{s.heading}</h2>
            {s.blocks.map((b, i) => (
              <Block key={i} block={b} />
            ))}
          </section>
        ))}
      </div>
    </main>
  )
}
