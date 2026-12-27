import { createFileRoute } from '@tanstack/react-router'
import { decideAppRequest } from '../../../lib/apps/app-route'
import { ISOLATION_HEADERS, readAppFile } from '../../../lib/apps/serve'

/**
 * Editor bundles for Video and Photo. Served only after the server checks the
 * QuantID session, from APP_BUNDLES_DIR (outside dist/, whose client files are
 * served without sign-in).
 */

const notFound = () => new Response('Not found.', { status: 404, headers: { 'cache-control': 'no-store' } })

async function handle({ request, params }: { request: Request; params: { slug: string; _splat?: string } }) {
  const decision = await decideAppRequest({
    slug: params.slug,
    splat: params._splat ?? '',
    cookieHeader: request.headers.get('cookie'),
  })
  if (decision.kind === 'redirect') {
    return new Response(null, { status: 302, headers: { location: decision.location, 'cache-control': 'no-store' } })
  }
  if (decision.kind === 'notfound') return notFound()

  const root = process.env.APP_BUNDLES_DIR
  if (!root) return notFound()
  const file = await readAppFile(root, decision.slug, decision.rel)
  if (!file.ok) return notFound()

  return new Response(request.method === 'HEAD' ? null : file.body, {
    status: 200,
    headers: { ...ISOLATION_HEADERS, 'content-type': file.type, 'content-length': String(file.body.byteLength) },
  })
}

export const Route = createFileRoute('/apps/$slug/$')({
  server: {
    handlers: { GET: handle, HEAD: handle },
  },
})
