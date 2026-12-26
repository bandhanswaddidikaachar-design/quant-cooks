import { useCallback, useEffect, useState } from 'react'
import { loadStudioToken } from '../../lib/quantid/flow'
import { useQuantIdSession } from '../../lib/quantid/useQuantIdSession'
import {
  copyBrowserProjects,
  createCloudProject,
  listCloudProjects,
  type CloudProject,
} from '../../lib/site/studio'

export function CloudProjects({ browserCount }: { browserCount: number }) {
  const session = useQuantIdSession()
  const [projects, setProjects] = useState<CloudProject[] | null>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [title, setTitle] = useState('')

  const run = useCallback(async (action?: () => Promise<void>, done = '') => {
    setBusy(true)
    setMessage('')
    try {
      await action?.()
      setProjects(await listCloudProjects())
      setMessage(done)
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Cloud projects did not load.')
    } finally {
      setBusy(false)
    }
  }, [])

  useEffect(() => {
    if (session && loadStudioToken()) void run()
    else setProjects(null)
  }, [session, run])

  if (!session || !loadStudioToken()) {
    return <p className="qc-empty">Sign in with QuantID to see your cloud projects.</p>
  }

  return (
    <div className="qc-cloud">
      <h3>In your QuantID account</h3>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          const name = title.trim()
          if (!name) return
          void run(async () => {
            await createCloudProject(name)
            setTitle('')
          }, 'Project created.')
        }}
      >
        <input
          aria-label="New project name"
          placeholder="New project name"
          maxLength={120}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        <button type="submit" disabled={busy || !title.trim()}>
          Create
        </button>
        {browserCount > 0 && (
          <button
            type="button"
            disabled={busy}
            onClick={() => void run(copyBrowserProjects, 'Copied. The browser versions are still here.')}
          >
            Copy browser projects here
          </button>
        )}
      </form>
      <p role="status">{busy ? 'Working…' : message}</p>
      {projects && projects.length === 0 && <p>No cloud projects yet.</p>}
      <ul className="qc-projects">
        {projects?.map((project) => (
          <li key={project.id}>
            <div>
              <strong>{project.title}</strong>
              <span>{new Date(project.updatedAt).toLocaleDateString()}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
