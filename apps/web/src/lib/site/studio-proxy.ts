/**
 * Target URL for the same-origin /api/studio/* proxy. Returns null when the
 * path would leave /v1/studio/ (dot segments, encoded or not).
 * No imports here, so `node --test` can load the file directly.
 */
export function studioTarget(upstream: string, splat: string, search = ''): string | null {
  if (/%2e|%2f|%5c|\\/i.test(splat)) return null
  const path = splat.split('/').map(encodeURIComponent).join('/')
  const url = new URL(`/v1/studio/${path}`, upstream)
  if (!url.pathname.startsWith('/v1/studio/') || splat.split('/').some((s) => s === '.' || s === '..')) {
    return null
  }
  url.search = search
  return url.toString()
}
