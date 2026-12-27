/**
 * Reads one file from an app's bundle folder for an already-authorised request.
 * Node-only, but framework-free, so `node --test` can call it on a temp dir.
 *
 * Containment: the path is resolved under <root>/<slug>, must stay inside it,
 * and any symbolic link on the way (or as the final file) is refused.
 */
import { lstat, readFile, realpath } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'

export const CONTENT_TYPES: Record<string, string> = {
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

export const ISOLATION_HEADERS: Record<string, string> = {
  'cache-control': 'private, no-cache',
  'cross-origin-opener-policy': 'same-origin',
  'cross-origin-embedder-policy': 'credentialless',
  'cross-origin-resource-policy': 'same-origin',
  'x-content-type-options': 'nosniff',
}

export type FileResult =
  | { ok: true; path: string; type: string; body: Uint8Array<ArrayBuffer> }
  | { ok: false }

async function isLink(path: string): Promise<boolean> {
  return (await lstat(path)).isSymbolicLink()
}

/**
 * Returns the file to send for `rel` under `<root>/<slug>`, or `{ ok: false }`.
 * Falls back to the app's index page for client routes that have no extension.
 */
export async function readAppFile(root: string, slug: string, rel: string): Promise<FileResult> {
  const base = resolve(root, slug)
  const candidates = [resolve(base, rel)]
  if (!extname(rel)) candidates.push(resolve(base, rel, 'index.html'), resolve(base, 'index.html'))
  for (const file of candidates) {
    if (!file.startsWith(base + sep)) continue
    try {
      const stat = await lstat(file)
      if (stat.isSymbolicLink() || stat.isDirectory()) continue
      const real = await realpath(file)
      if (!real.startsWith((await realpath(base)) + sep)) continue
      const body = new Uint8Array(await readFile(file))
      const type = CONTENT_TYPES[extname(file).slice(1).toLowerCase()] ?? 'application/octet-stream'
      return { ok: true, path: file, type, body }
    } catch {
      // Missing file: try the next candidate.
    }
  }
  return { ok: false }
}

export { isLink }
