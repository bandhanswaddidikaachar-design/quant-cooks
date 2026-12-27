/**
 * Decides what a request for /apps/<slug>/<file> may receive. Pure and
 * framework-free so `node --test` can load it directly.
 *
 * Fails closed: anything that is not a known app, a signed-in session, and a
 * plain relative path inside that app's folder gets a redirect or a 404.
 */
import { verifyIdToken, readSessionCookie } from '../auth/id-token.ts'

export const APP_SLUGS = ['video', 'photo'] as const
export type AppSlug = (typeof APP_SLUGS)[number]

export type AppDecision =
  | { kind: 'redirect'; location: string }
  | { kind: 'notfound' }
  | { kind: 'file'; slug: AppSlug; rel: string }

export type Verify = (token: string) => Promise<unknown>

export function isAppSlug(value: unknown): value is AppSlug {
  return typeof value === 'string' && (APP_SLUGS as readonly string[]).includes(value)
}

/**
 * Accepts only plain segments. Rejects "." and "..", backslashes, control
 * characters, and empty segments, so no path can leave the app folder.
 * An empty path means the app's index page.
 */
export function safeAppPath(splat: string): string | null {
  if (splat === '') return 'index.html'
  if (/[\\\u0000-\u001f%]/.test(splat)) return null
  const segments = splat.split('/')
  for (const segment of segments) {
    if (segment === '' || segment === '.' || segment === '..') return null
    if (segment.includes(':')) return null
  }
  return segments.join('/')
}

/** Where a signed-out visitor goes, and back to the same app page after sign-in. */
export function signInLocation(slug: AppSlug, splat: string): string {
  const path = splat ? `/apps/${slug}/${splat}` : `/apps/${slug}/`
  return `/signin?return=${encodeURIComponent(path)}`
}

export async function decideAppRequest(input: {
  slug: string
  splat: string
  cookieHeader: string | null | undefined
  verify?: Verify
}): Promise<AppDecision> {
  const verify = input.verify ?? ((token: string) => verifyIdToken(token))
  if (!isAppSlug(input.slug)) return { kind: 'notfound' }

  const token = readSessionCookie(input.cookieHeader)
  let signedIn = false
  if (token) {
    try {
      signedIn = Boolean(await verify(token))
    } catch {
      signedIn = false
    }
  }
  if (!signedIn) return { kind: 'redirect', location: signInLocation(input.slug, input.splat) }

  const rel = safeAppPath(input.splat)
  if (rel === null) return { kind: 'notfound' }
  return { kind: 'file', slug: input.slug, rel }
}
