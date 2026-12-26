/**
 * QuantID (QuantMail) OpenID Connect configuration for QuantCooks web.
 *
 * Public PKCE client registered as `quantcooks` with redirect URI
 * `https://cooks.quantrinity.in/auth/quantid/callback` and
 * token_endpoint_auth_method `none`.
 */

const ENV = (import.meta.env ?? {}) as Record<string, string | undefined>

function readString(value: string | undefined, fallback: string): string {
  const trimmed = (value ?? '').trim()
  return trimmed || fallback
}

export const QUANTID_ISSUER = readString(
  ENV.VITE_QUANTID_ISSUER,
  'https://id.quantmail.in/oidc',
).replace(/\/+$/, '')

export const QUANTID_CLIENT_ID = readString(
  ENV.VITE_QUANTID_CLIENT_ID,
  'quantcooks',
)

export const QUANTID_SCOPES = ['openid', 'profile', 'email'] as const

/**
 * Cloud projects. Off until QuantID has the studio resource registered:
 * asking for an unregistered resource or scope would break sign-in.
 */
export const STUDIO_PROJECTS_ENABLED = ENV.VITE_STUDIO_PROJECTS === '1'
export const STUDIO_RESOURCE = 'https://drive.quantrinity.in/studio'
export const STUDIO_SCOPES = ['studio.read', 'studio.write'] as const
export const STUDIO_TOKEN_STORAGE_KEY = 'quantcooks.studio.token'

export const QUANTID_WEB_REDIRECT_PATH = '/auth/quantid/callback'

export const QUANTID_SESSION_STORAGE_KEY = 'quantcooks.session'
export const QUANTID_PENDING_STORAGE_KEY = 'quantcooks.quantid.pending'

export function getQuantIdRedirectUri(): string {
  const configured = (ENV.VITE_QUANTID_REDIRECT_URI ?? '').trim()
  if (configured) return configured
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${QUANTID_WEB_REDIRECT_PATH}`
  }
  throw new Error('Quant ID redirect URI is not available outside the browser')
}

export function getQuantIdDiscoveryUrl(): string {
  return `${QUANTID_ISSUER}/.well-known/openid-configuration`
}
