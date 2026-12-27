import { createFileRoute } from '@tanstack/react-router'
import { decideAppRequest } from '../../../lib/apps/app-route'

/**
 * Editor bundles for Video and Photo. Served only after a signed-in check on
 * the server, from APP_BUNDLES_DIR (outside dist/, which is replaced on every
 * deploy and whose client files are served without sign-in).
 */

const TYPES: Record<string, string> = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  mjs: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  wasm: 'application/wasm',
  json: 'application/json; charset=utf-8',
  svg: 'image/svg+xml',
  png: 'image/png',
  jpg: 'image/jpeg',
  webp: 'image/webp',
  woff2: 'font/woff2',
  ico: 'image/x-icon',
  webmanifest: 'application/manifest+json',
  txt: 'text/plain; charset=utf-8',
}

const HEADERS = {
  'cache-control': 'private, no-cache',
  'cross-origin-opener-policy': 'same-origin',
  'cross-origin-embedder-policy': 'credentialless',
  'cross-origin-resource-policy': 'same-origin',
  'x-content-type-options': 'nosniff',
}

const notFound = () => new Response('Not found.', { status: 404, headers: { 'cache-control': 'no-store' } })

async function handle({ request, params }: { request: Request; params: { slug: string; _splat?: string } }) {
  const splat = params._splat ?? ''
  const decision = await decideAppRequest({
    slug: params.slug,
    splat,
    cookieHeader: request.headers.get('cookie'),
  })
  if (decision.kind === 'redirect') {
    return new Response(null, { status: 302, headers: { location: decision.location, 'cache-control': 'no-store' } })
  }
  if (decision.kind === 'notfound') return notFound()

  // Node-only modules are loaded inside the handler, so the browser bundle never imports them.
  const root = process.env.APP_BUNDLES_DIR
  if (!root) return notFound()
  const { readFile, stat } = await import('node:fs/promises')
  const { join, resolve, sep, extname } = await import('node:path')
  const base = resolve(root, decision.slug)
  let file = resolve(base, decision.rel)
  if (!file.startsWith(base + sep)) return notFound()

  let data: Buffer
  try {
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html')
    data = await readFile(file)
  } catch {
    // Client-side routes inside the editor fall back to the app's index page.
    if (extname(decision.rel)) return notFound()
    try {
      file = resolve(base, 'index.html')
      data = await readFile(file)
    } catch {
      return notFound()
    }
  }
  const type = TYPES[extname(file).slice(1).toLowerCase()] ?? 'application/octet-stream'
  return new Response(request.method === 'HEAD' ? null : new Uint8Array(data), {
    status: 200,
    headers: { ...HEADERS, 'content-type': type, 'content-length': String(data.byteLength) },
  })
}

export const Route = createFileRoute('/apps/$slug/$')({
  server: {
    handlers: { GET: handle, HEAD: handle },
  },
})
