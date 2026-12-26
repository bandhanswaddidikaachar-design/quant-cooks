import { createFileRoute } from '@tanstack/react-router'
import { studioTarget } from '../../../lib/site/studio-proxy'

const UPSTREAM = 'https://drive.quantrinity.in'
/** Drive's per-file limit is 32 MB; leave room for request framing. */
const MAX_BYTES = 33 * 1024 * 1024

const REQUEST_HEADERS = ['authorization', 'content-type', 'if-match']
const RESPONSE_HEADERS = ['content-type', 'content-disposition', 'etag']

const fail = (status: number, error: string) => Response.json({ error }, { status })

/** Forwards a Bearer request to drive-core. Cookies are never forwarded. */
async function forward(request: Request, splat: string): Promise<Response> {
  // Off until drive-core serves /v1/studio and QuantID knows the studio resource.
  if (process.env.STUDIO_PROJECTS !== '1') return fail(404, 'Not found.')
  if (!request.headers.get('authorization')?.startsWith('Bearer ')) {
    return fail(401, 'Sign in with QuantID.')
  }
  const target = studioTarget(UPSTREAM, splat, new URL(request.url).search)
  if (!target) return fail(404, 'Not found.')

  const headers = new Headers()
  for (const name of REQUEST_HEADERS) {
    const value = request.headers.get(name)
    if (value) headers.set(name, value)
  }

  let body: ArrayBuffer | undefined
  if (request.method !== 'GET') {
    if (Number(request.headers.get('content-length') ?? 0) > MAX_BYTES) return fail(413, 'File is too large.')
    body = await request.arrayBuffer()
    if (body.byteLength > MAX_BYTES) return fail(413, 'File is too large.')
  }

  let upstream: Response
  try {
    upstream = await fetch(target, { method: request.method, headers, body, redirect: 'manual' })
  } catch {
    return fail(502, 'Project storage is unreachable.')
  }

  const out = new Headers({ 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' })
  for (const name of RESPONSE_HEADERS) {
    const value = upstream.headers.get(name)
    if (value) out.set(name, value)
  }
  return new Response(upstream.body, { status: upstream.status, headers: out })
}

const handle = ({ request, params }: { request: Request; params: { _splat?: string } }) =>
  forward(request, params._splat ?? '')

export const Route = createFileRoute('/api/studio/$')({
  server: {
    handlers: { GET: handle, POST: handle, PUT: handle, PATCH: handle, DELETE: handle },
  },
})
