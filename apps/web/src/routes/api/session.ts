import { createFileRoute } from '@tanstack/react-router'
import { sessionCookie, verifyIdToken } from '../../lib/auth/id-token'

const reply = (status: number, cookie?: string) =>
  new Response(null, {
    status,
    headers: { 'cache-control': 'no-store', ...(cookie ? { 'set-cookie': cookie } : {}) },
  })

/** Stops another site from signing a visitor in or out. */
function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin')
  if (!origin) return false
  const host = request.headers.get('host') ?? new URL(request.url).host
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}

export const Route = createFileRoute('/api/session')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!sameOrigin(request)) return reply(403)
        const body = (await request.json().catch(() => null)) as { idToken?: unknown } | null
        const token = typeof body?.idToken === 'string' ? body.idToken : ''
        const claims = token ? await verifyIdToken(token) : null
        if (!claims) return reply(401)
        return reply(204, sessionCookie(token, claims.exp - Date.now() / 1000))
      },
      DELETE: async ({ request }) =>
        sameOrigin(request) ? reply(204, sessionCookie('', 0)) : reply(403),
    },
  },
})
