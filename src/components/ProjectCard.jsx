import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'

const mediaStyle = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }

// featured cards keep a fixed 16:10 cover, which sets the height of their row;
// the others stretch their cover to match it (see .project-cards in Home.css)
export default function ProjectCard({ project }) {
  const videoRef = useRef(null)

  useEffect(() => {
    const el = videoRef.current
    if (!el) return
    el.muted = true
    const playPromise = el.play()
    if (playPromise) playPromise.catch(() => {})
  }, [project.coverVideo])

  return (
    <Link
      to={`/work/${project.slug}`}
      className={`project-card${project.featured ? ' project-card--featured' : ''}`}
    >
      <div
        style={{
          position: 'relative',
          aspectRatio: project.featured ? '16 / 10' : undefined,
          // shared with the list view's thumbnail, so switching views
          // morphs this cover into it (see Home.jsx)
          viewTransitionName: `cover-${project.slug}`,
          viewTransitionClass: 'cover',
          background: project.coverColor,
          borderRadius: '20px',
          overflow: 'hidden',
        }}
      >
        {project.coverVideo && (
          <video
            ref={videoRef}
            src={project.coverVideo}
            style={mediaStyle}
            autoPlay
            loop
            muted
            playsInline
          />
        )}
        {!project.coverVideo && project.coverImage && (
          <img
            src={project.coverImage}
            alt=""
            style={mediaStyle}
          />
        )}
      </div>
      <div className="project-card__caption">
        <p style={{ margin: '0.25rem 0 0', fontSize: '1.1rem' }}>
          <span style={{ fontWeight: 700, viewTransitionName: `title-${project.slug}`, viewTransitionClass: 'title' }}>{project.title}</span>
          {project.featured && <span style={{ color: 'var(--muted)' }}> &bull; {project.summary}</span>}
        </p>
        {project.tags && project.tags.length > 0 && (
          <div
            style={{
              display: 'flex',
              gap: '0.4rem',
              flexWrap: 'wrap',
              marginTop: '0.6rem',
            }}
          >
            {project.tags.map((tag) => (
              <span
                key={tag}
                style={{
                  background: '#fff',
                  boxShadow: '0 1px 2px rgba(15, 23, 42, 0.06), 0 8px 18px -8px rgba(15, 23, 42, 0.3)',
                  borderRadius: '999px',
                  padding: '0.45rem 0.9rem',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: '#333',
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  )
}
