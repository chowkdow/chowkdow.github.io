import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'

export default function ProjectCard({ project, flex = 1, height = 320 }) {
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
      className="project-card"
      style={{
        display: 'block',
        '--base-grow': flex,
        flexShrink: 1,
        flexBasis: 0,
        minWidth: '280px',
      }}
    >
      <div
        style={{
          height: `${height}px`,
          background: project.coverColor,
          borderRadius: '20px',
          marginBottom: '0.75rem',
          overflow: 'hidden',
        }}
      >
        {project.coverVideo && (
          <video
            ref={videoRef}
            src={project.coverVideo}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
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
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        )}
      </div>
      <p style={{ margin: '0.25rem 0 0', fontSize: '1.1rem' }}>
        <span style={{ fontWeight: 700 }}>{project.title}</span>
        <span style={{ color: 'var(--muted)' }}> &bull; {project.summary}</span>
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
    </Link>
  )
}
