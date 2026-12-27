import { createFileRoute } from '@tanstack/react-router'

/**
 * Editor bundles for Video and Photo. The logic lives in lib/apps/respond.ts.
 * It is loaded on demand, so the module that reads files from disk is not part
 * of the route's module graph until a request arrives.
 */
async function handle({ request, params }: { request: Request; params: { slug: string; _splat?: string } }) {
  const { respondForApp } = await import('../../../lib/apps/respond.ts')
  return respondForApp({
    request,
    slug: params.slug,
    splat: params._splat ?? '',
    bundlesDir: process.env.APP_BUNDLES_DIR,
  })
}

export const Route = createFileRoute('/apps/$slug/$')({
  server: {
    handlers: { GET: handle, HEAD: handle },
  },
})
