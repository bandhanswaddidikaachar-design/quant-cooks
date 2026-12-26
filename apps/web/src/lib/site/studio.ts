import { loadStudioToken } from '../quantid/flow'
import { listProjects } from '../storage/projects'

export interface CloudProject {
  id: string
  title: string
  updatedAt: string | number
  trashedAt: string | number | null
}

async function call<T>(path: string, body?: unknown): Promise<T> {
  const token = loadStudioToken()
  if (!token) throw new Error('Your sign-in expired. Sign in again to reach cloud projects.')
  const response = await fetch(`/api/studio/${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers: {
      authorization: `Bearer ${token}`,
      ...(body === undefined ? {} : { 'content-type': 'application/json' }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (!response.ok) throw new Error(`Cloud projects did not load (HTTP ${response.status}).`)
  return (await response.json()) as T
}

export async function listCloudProjects(): Promise<CloudProject[]> {
  return (await call<{ projects: CloudProject[] }>('projects')).projects
}

export async function createCloudProject(title: string): Promise<void> {
  await call('projects', { title })
}

/** Uploads copies of this browser's projects. Browser data is left in place. */
export async function copyBrowserProjects(): Promise<void> {
  await call('import/quantcooks', { projects: listProjects() })
}
