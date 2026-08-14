import { projects } from '../data/projects.js'
import ProjectCard from '../components/ProjectCard.jsx'
import Hero from '../components/Hero.jsx'

function chunk(arr, size) {
  const rows = []
  for (let i = 0; i < arr.length; i += size) {
    rows.push(arr.slice(i, i + size))
  }
  return rows
}

export default function Home() {
  const rows = chunk(projects, 2)

  return (
    <>
      <Hero />
      <section style={{ padding: '2rem 0', display: 'flex', flexDirection: 'column', gap: '4rem' }}>
        {rows.map((row, rowIndex) => {
          const bigIndex = rowIndex % 2 === 0 ? 0 : 1
          return (
            <div
              key={rowIndex}
              className="project-row"
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'flex-start',
                gap: '2rem',
              }}
            >
              {row.map((project, i) => {
                const isBig = i === bigIndex
                let height = isBig ? 420 : 260
                if (project.slug === 'project-two') height = 340
                return (
                  <ProjectCard
                    key={project.slug}
                    project={project}
                    flex={isBig ? 1.3 : 1}
                    height={height}
                  />
                )
              })}
            </div>
          )
        })}
      </section>
    </>
  )
}
