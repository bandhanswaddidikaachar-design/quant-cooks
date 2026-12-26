import { Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { STUDIO_PROJECTS_ENABLED } from '../../lib/quantid/config'
import { useQuantIdSession } from '../../lib/quantid/useQuantIdSession'
import { listProjects, type QuantCooksProjectRecord } from '../../lib/storage/projects'

import { CloudProjects } from './CloudProjects'

/**
 * Projects saved by the current editor live in this browser's localStorage.
 * Cloud projects appear only when VITE_STUDIO_PROJECTS=1 at build time.
 */
export function ProjectsStrip() {
  const session = useQuantIdSession()
  const [projects, setProjects] = useState<QuantCooksProjectRecord[] | null>(null)

  useEffect(() => {
    const sync = () => setProjects(listProjects())
    sync()
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  return (
    <section id="your-projects" className="qc-section" data-reveal>
      <p className="qc-kicker">Your projects</p>
      <h2>Pick up where you stopped.</h2>
      {session && (
        <p className="qc-lead">
          Signed in as {session.name ?? session.preferred_username ?? session.sub}
          {session.email ? ` (${session.email})` : ''}.
        </p>
      )}
      <p className="qc-lead">
        {STUDIO_PROJECTS_ENABLED
          ? 'Projects made in the video editor are saved in this browser. Cloud projects follow your QuantID.'
          : 'These are saved in this browser only. Cloud projects are not connected yet.'}
      </p>
      {projects === null ? (
        <p className="qc-empty">Looking for saved projects…</p>
      ) : projects.length === 0 ? (
        <p className="qc-empty">
          No projects in this browser yet. <Link to="/create">Start a video</Link>.
        </p>
      ) : (
        <>
          <ul className="qc-projects">
            {projects.slice(0, 6).map((project) => (
              <li key={project.id}>
                <Link to="/editor" search={{ project: project.id }}>
                  <strong>{project.title}</strong>
                  <span>
                    Video · {project.aspect}
                    {Number.isNaN(Date.parse(project.updatedAt))
                      ? ''
                      : ` · ${new Date(project.updatedAt).toLocaleDateString()}`}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link to="/projects" className="qc-button qc-button-quiet">
            All projects ({projects.length})
          </Link>
        </>
      )}
      {STUDIO_PROJECTS_ENABLED && <CloudProjects browserCount={projects?.length ?? 0} />}
    </section>
  )
}
