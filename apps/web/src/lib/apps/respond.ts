/**
 * The whole response for an /apps/<slug>/<file> request. Framework-free so the
 * route glue can be tested with `node --test`. The route file only forwards here.
 *
 * Order: unknown app or traversal -> 404; not signed in -> 302 to sign-in;
 * APP_BUNDLES_DIR unset or file missing -> 404; otherwise the file.
 */
import { decideAppRequest, type Verify } from './app-route.ts'
import { ISOLATION_HEADERS, readAppFile } from './serve.ts'

const NOT_FOUND_HEADERS = { 'cache-control': 'no-store' }

export async function respondForApp(input: {
  request: Request
  slug: string
  splat: string
  bundlesDir: string | undefined
  verify?: Verify
}): Promise<Response> {
  const decision = await decideAppRequest({
    slug: input.slug,
    splat: input.splat,
    cookieHeader: input.request.headers.get('cookie'),
    verify: input.verify,
  })
  if (decision.kind === 'redirect') {
    return new Response(null, { status: 302, headers: { location: decision.location, ...NOT_FOUND_HEADERS } })
  }
  if (decision.kind === 'notfound' || !input.bundlesDir) {
    return new Response('Not found.', { status: 404, headers: NOT_FOUND_HEADERS })
  }
  if (input.splat === '') {
    const reqUrl = new URL(input.request.url)
    if (reqUrl.pathname === `/apps/${decision.slug}`) {
      return new Response(null, { status: 308, headers: { location: `/apps/${decision.slug}/${reqUrl.search}`, ...NOT_FOUND_HEADERS } })
    }
  }
  const file = await readAppFile(input.bundlesDir, decision.slug, decision.rel)
  if (!file.ok) return new Response('Not found.', { status: 404, headers: NOT_FOUND_HEADERS })
  return new Response(input.request.method === 'HEAD' ? null : file.body, {
    status: 200,
    headers: { ...ISOLATION_HEADERS, 'content-type': file.type, 'content-length': String(file.body.byteLength) },
  })
}
