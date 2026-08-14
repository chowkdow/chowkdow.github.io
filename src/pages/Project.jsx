import { useParams, Link, Navigate } from 'react-router-dom'
import { projects } from '../data/projects.js'

export default function Project() {
  const { slug } = useParams()
  const project = projects.find((p) => p.slug === slug)

  if (!project) {
    return <Navigate to="/" replace />
  }

  return (
    <article style={{ padding: '2rem 0' }}>
      <Link to="/" style={{ color: 'var(--muted)' }}>&larr; Back to work</Link>

      <div
        style={{
          aspectRatio: '16 / 9',
          background: project.coverColor,
          borderRadius: '4px',
          margin: '1.5rem 0',
        }}
      />

      <h1>{project.title}</h1>
      <p style={{ color: 'var(--muted)' }}>
        {project.year} &middot; {project.role}
      </p>

      {project.sections.map((section) => (
        <section key={section.heading} style={{ marginTop: '2rem' }}>
          <h2>{section.heading}</h2>
          <p>{section.body}</p>
        </section>
      ))}
    </article>
  )
}
