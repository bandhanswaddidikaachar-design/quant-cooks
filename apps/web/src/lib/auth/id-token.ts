/**
 * Server-side check of the Quant ID token that backs the sign-in cookie.
 * ES256 signature against Quant ID's published keys, then issuer, audience and
 * expiry. No shared secret is needed.
 * No imports here, so `node --test` can load the file directly.
 */

export const SESSION_COOKIE = 'qc_session'
const ISSUER = 'https://id.quantmail.in/oidc'
const AUDIENCE = 'quantcooks'
const JWKS_URL = `${ISSUER}/jwks`
/** Browsers drop cookies over about 4 KB. */
export const MAX_TOKEN_LENGTH = 3800

export interface IdClaims {
  sub: string
  exp: number
}

type Jwk = JsonWebKey & { kid?: string }
export type KeySource = (kid: string | undefined) => Promise<Jwk | undefined>

let cached: { keys: Jwk[]; at: number } | null = null

const quantIdKeys: KeySource = async (kid) => {
  const find = () => cached?.keys.find((key) => !kid || key.kid === kid)
  const age = cached ? Date.now() - cached.at : Infinity
  // Refetch after 10 minutes, or for an unknown key at most once a minute.
  if (age > 600_000 || (!find() && age > 60_000)) {
    const response = await fetch(JWKS_URL, { headers: { accept: 'application/json' } })
    if (!response.ok) return find()
    const body = (await response.json()) as { keys?: Jwk[] }
    cached = { keys: body.keys ?? [], at: Date.now() }
  }
  return find()
}

function decode(part: string): Uint8Array<ArrayBuffer> {
  const base64 = part.replace(/-/g, '+').replace(/_/g, '/')
  const binary = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='))
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

const decodeJson = (part: string) => JSON.parse(new TextDecoder().decode(decode(part)))

/** Returns the claims of a genuine, unexpired token for this site, else null. */
export async function verifyIdToken(
  token: string,
  keys: KeySource = quantIdKeys,
  now = Date.now(),
): Promise<IdClaims | null> {
  if (token.length > MAX_TOKEN_LENGTH) return null
  try {
    const [head, body, signature, extra] = token.split('.')
    if (!signature || extra !== undefined) return null
    const header = decodeJson(head) as { alg?: unknown; kid?: string }
    if (header.alg !== 'ES256') return null
    const jwk = await keys(header.kid)
    if (!jwk) return null
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify'])
    const genuine = await crypto.subtle.verify(
      { name: 'ECDSA', hash: 'SHA-256' },
      key,
      decode(signature),
      new TextEncoder().encode(`${head}.${body}`),
    )
    if (!genuine) return null
    const claims = decodeJson(body) as { iss?: unknown; aud?: unknown; exp?: unknown; sub?: unknown }
    const audience = Array.isArray(claims.aud) ? claims.aud : [claims.aud]
    if (String(claims.iss).replace(/\/+$/, '') !== ISSUER || !audience.includes(AUDIENCE)) return null
    if (typeof claims.exp !== 'number' || claims.exp * 1000 <= now) return null
    if (typeof claims.sub !== 'string' || !claims.sub) return null
    return { sub: claims.sub, exp: claims.exp }
  } catch {
    return null
  }
}

export function readSessionCookie(header: string | null | undefined): string | null {
  for (const pair of (header ?? '').split(';')) {
    const [name, ...value] = pair.trim().split('=')
    if (name === SESSION_COOKIE) return value.join('=') || null
  }
  return null
}

export function sessionCookie(token: string, maxAgeSeconds: number): string {
  return `${SESSION_COOKIE}=${token}; Path=/; Max-Age=${Math.max(0, Math.floor(maxAgeSeconds))}; HttpOnly; Secure; SameSite=Lax`
}

/**
 * Stops another site from signing a visitor in or out. The proxy in front of
 * the live server rewrites Host, so the browser's own Sec-Fetch-Site decides,
 * with the forwarded host as the fallback for older browsers.
 */
export function sameOrigin(request: Request): boolean {
  const site = request.headers.get('sec-fetch-site')
  if (site) return site === 'same-origin'
  const origin = request.headers.get('origin')
  if (!origin) return false
  const host =
    request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? new URL(request.url).host
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}

/** A path on this site to return to after sign-in; anything else becomes "/". */
export function safeReturnPath(value: unknown): string {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) return '/'
  // Browsers treat a backslash as a slash and drop control characters.
  if (/[\\\u0000-\u001f]/.test(value)) return '/'
  if (/^\/(signin|auth)(\/|\?|#|$)/.test(value)) return '/'
  return value
}
