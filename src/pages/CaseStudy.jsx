import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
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
// words a study explains (its `terms`: { word: { tip, href } }): the first
// time one shows up in a line it gets a dashed underline, and hovering or
// focusing it shows what it is, with a link to it
const Terms = createContext({})

function Rich({ text }) {
  const terms = useContext(Terms)
  const words = Object.keys(terms)
  if (!words.length || typeof text !== 'string') return text
  const re = new RegExp(`\\b(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`)
  const m = text.match(re)
  if (!m) return text
  const t = terms[m[1]]
  return (
    <>
      {text.slice(0, m.index)}
      <span className="case__term" tabIndex={0}>
        {m[1]}
        <span className="case__term-tip" role="tooltip">
          {t.tip}
          {t.href && (
            <a href={t.href} target="_blank" rel="noopener noreferrer">
              Visit {m[1]} ↗
            </a>
          )}
        </span>
      </span>
      {text.slice(m.index + m[1].length)}
    </>
  )
}

// clips in a row you scroll sideways (`layout: 'strip'`), with arrows under
// it, or all at once in a grid (`columns` across, 3 by default), on one grey
// panel with a caption under it. With `views` (each a `label`, `aspect`,
// `videos` and optional item `width`) a switch under it swaps between sets,
// e.g. the phone and desktop versions of the same screens
// A looping clip that only loads once it's near the screen, and only plays
// while it can be seen (`live` false keeps it from loading at all, for a
// set nobody has opened yet)
function LazyVideo({ src, title, style, live = true, active = true }) {
  const ref = useRef(null)
  const [near, setNear] = useState(false)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || !live) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setNear(true)
        setSeen(e.intersectionRatio > 0.05)
      },
      { rootMargin: '400px 400px', threshold: [0, 0.05] },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [live])
  useEffect(() => {
    const el = ref.current
    if (!el || !near) return
    if (seen && active) el.play().catch(() => {})
    else el.pause()
  }, [near, seen, active])
  return <video ref={ref} src={near ? src : undefined} title={title} muted loop playsInline preload="auto" style={style} />
}

function Cards({ block }) {
  const rows = useRef([])
  // (sets other than the first load only once they've been opened)
  const [opened, setOpened] = useState([0])
  const views = block.views ?? [{ videos: block.videos, aspect: block.aspect }]
  const [at, setAt] = useState(0)
  const strip = block.layout === 'strip'
  const go = (dir) => {
    const el = rows.current[at]
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.66, behavior: 'smooth' })
  }
  const pick = (i) => {
    if (rows.current[i]) rows.current[i].scrollLeft = 0
    setOpened((o) => (o.includes(i) ? o : [...o, i]))
    setAt(i)
  }
  return (
    <figure className={`case__cards${strip ? ' case__cards--strip' : ''}`}>
      <div className="case__cards-panel" style={{ background: block.background }}>
        {/* (the switch between sets, in the panel's top right corner) */}
        {views.length > 1 && (
          <div className="case__cards-views" role="group" aria-label="Screens">
            {views.map((v, i) => (
              <button key={v.label} type="button" aria-pressed={i === at} onClick={() => pick(i)}>
                {v.label}
              </button>
            ))}
          </div>
        )}
        {/* every set stacked in one spot, the picked one faded in over the
            rest, so switching crossfades instead of jumping */}
        <div className="case__cards-stack">
          {views.map((view, vi) => (
            <div
              key={view.label ?? vi}
              ref={(el) => (rows.current[vi] = el)}
              className={`case__cards-grid${vi === at ? ' is-on' : ''}`}
              style={{ '--cols': block.columns ?? 3 }}
              aria-hidden={vi !== at}
            >
              {view.videos.map((v) => (
                <LazyVideo key={v.src} src={v.src} title={v.alt} live={opened.includes(vi)} active={vi === at} style={{ aspectRatio: view.aspect }} />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="case__cards-foot">
        {block.caption && <figcaption className="case__caption">{block.caption}</figcaption>}
        <div className="case__cards-controls">
          {strip && (
            <div className="case__cards-arrows">
              <button type="button" aria-label="Scroll back" onClick={() => go(-1)}>←</button>
              <button type="button" aria-label="Scroll on" onClick={() => go(1)}>→</button>
            </div>
          )}
        </div>
      </div>
    </figure>
  )
}

function Visual({ visual }) {
  const { src, video, Scene, props, alt = '', note, caption, aspect = '16 / 10', position, inset, border, frame, speed, link, light } = visual
  // (`position`: which part to keep when the box crops it, e.g. 'top'.
  // `inset`: shown whole inside the grey box with room round it - for white
  // screens that would otherwise run into the white page. `light`: keeps
  // its light grey box in dark mode too, for a see-through picture with dark
  // words on it. `border`: a light
  // line round a white screen shown full size, for the same reason)
  const fit = position ? { objectPosition: position } : undefined
  const made = src || video || Scene
  // `frame: 'desktop'`: the screen sits in a browser window inside the grey
  // box; `aspect` is then the screen's own shape
  if (frame === 'desktop' && (src || video))
    return (
      <figure className="case__figure">
        <div className="case__visual case__visual--framed">
          <div className="case__window">
            <div className="case__window-bar" aria-hidden="true">
              <i />
              <i />
              <i />
            </div>
            <div className="case__window-body">
              <div className="case__window-screen" style={{ aspectRatio: aspect }}>
                {src && <img src={src} alt={alt} style={fit} />}
                {video && (
                  <video
                    src={video}
                    autoPlay
                    muted
                    loop
                    playsInline
                    aria-hidden="true"
                    style={fit}
                    onLoadedMetadata={speed ? (e) => (e.currentTarget.playbackRate = speed) : undefined}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
        {caption && <figcaption className="case__caption">{caption}</figcaption>}
      </figure>
    )
  return (
    <figure className="case__figure">
      <div className={`case__visual${made ? '' : ' case__visual--todo'}${inset ? ' case__visual--inset' : ''}${border ? ' case__visual--border' : ''}${light ? ' case__visual--light' : ''}`} style={{ aspectRatio: aspect }}>
        {Scene && <Scene {...props} />}
        {src && <img src={src} alt={alt} style={fit} />}
        {video && <video src={video} autoPlay muted loop playsInline aria-hidden="true" style={fit} />}
        {!made && (
          <p className="case__todo">
            <span className="case__todo-label">Visual</span>
            {note}
          </p>
        )}
      </div>
      {caption && (
        <figcaption className="case__caption">
          {link ? (
            <a href={link} target="_blank" rel="noreferrer">
              {caption} ↗
            </a>
          ) : (
            caption
          )}
        </figcaption>
      )}
    </figure>
  )
}

// one grey box with a switch in its corner between two or more images of the
// same thing (e.g. before and after), crossfading between them; the
// caption follows the one picked
function Compare({ block }) {
  const [at, setAt] = useState(0)
  return (
    <figure className="case__figure">
      <div className="case__visual case__compare">
        <div className="case__cards-views" role="group" aria-label="Show">
          {block.items.map((it, i) => (
            <button key={it.label} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>
              {it.label}
            </button>
          ))}
        </div>
        <div className="case__compare-stack">
          {block.items.map((it, i) => (
            <img
              key={it.label}
              src={it.src}
              alt={it.alt}
              className={i === at ? 'is-on' : ''}
              aria-hidden={i !== at}
              style={{ aspectRatio: block.aspect }}
            />
          ))}
        </div>
      </div>
      <figcaption className="case__caption">{block.items[at].caption}</figcaption>
    </figure>
  )
}

function Block({ block }) {
  switch (block.type) {
    case 'text':
      return (
        <div className={`case__text${block.draft ? ' case__text--draft' : ''}`}>
          {block.body.map((p) => (
            <p key={p}>
              <Rich text={p} />
            </p>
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
          <h3 className="case__point-title">
            <Rich text={block.title} />
          </h3>
          {block.body.map((p) => (
            <p key={p}>
              <Rich text={p} />
            </p>
          ))}
        </div>
      )
    case 'feature':
      // a smaller highlight: its visual at half width, with what it is and a
      // line or two about it beside it on the right
      return (
        <div className="case__feature">
          <Visual visual={block.visual} />
          <div className="case__point">
            <h3 className="case__point-title">
              <Rich text={block.title} />
            </h3>
            {block.body.map((p) => (
              <p key={p}>
                <Rich text={p} />
              </p>
            ))}
          </div>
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
        <div className={`case__pair${block.columns === 3 ? ' case__pair--3' : ''}`}>
          {block.visuals.map((v, i) => (
            <Visual key={i} visual={{ aspect: '4 / 5', ...v }} />
          ))}
        </div>
      )
    case 'cards':
      return (
        <div className={block.wide ? 'case__wide' : undefined}>
          <Cards block={block} />
        </div>
      )
    case 'stats':
      // each number with what it counts under it - or, with a visual over
      // it (`visual`), the number and what it counts as one line, one size
      return (
        <div className={`case__stats${block.panel ? ' case__stats--panel' : ''}`}>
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
    case 'compare':
      return <Compare block={block} />
    case 'quotes':
      // what people said, set large, with who said it under each
      return (
        <div className={`case__quotes${block.panel ? ' case__quotes--panel' : ''}`}>
          {block.items.map((q) => (
            <figure key={q.quote} className="case__quote">
              <blockquote>“{q.quote}”</blockquote>
              <figcaption>{q.who}</figcaption>
            </figure>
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

  // a section link glides to its section instead of jumping (straight
  // there for anyone who'd rather have less motion), and still updates the
  // address so the link can be shared
  const glide = (e) => {
    const id = e.currentTarget.getAttribute('href').slice(1)
    const el = document.getElementById(id)
    if (!el) return
    e.preventDefault()
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' })
    // (keeping the router's state, so the back arrow still knows you came
    // from the home page and steps back to it)
    history.replaceState(window.history.state, '', `#${id}`)
  }

  return (
    <main className="case page-in">
      {/* the sections, down the left; the one being read marked */}
      <nav className="case__nav" aria-label="Sections">
        <div className="case__nav-inner">
          {/* back to the work: just an arrow */}
          <Link to="/#work" className="case__back" aria-label="Back to work" onClick={goBack}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M19 12H5M11 6l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
            </svg>
          </Link>
          <ol>
            {study.sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className={s.id === active ? 'is-active' : undefined} onClick={glide}>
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
                  ) : v.note ? (
                    // a small grey line splitting the list (e.g. "With help from")
                    <dd key={v.note} className="case__fact-note">
                      {v.note}
                    </dd>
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

        <Terms.Provider value={study.terms ?? {}}>
          {study.sections.map((s) => (
            <section key={s.id} id={s.id} className="case__section">
              <p className="case__label">{s.label}</p>
              <h2 className="case__heading">
                <Rich text={s.heading} />
              </h2>
              {s.blocks.map((b, i) => (
                <Block key={i} block={b} />
              ))}
            </section>
          ))}
        </Terms.Provider>
      </div>
    </main>
  )
}
