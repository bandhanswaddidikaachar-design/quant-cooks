import {
  QUANTID_CLIENT_ID,
  QUANTID_ISSUER,
  QUANTID_PENDING_STORAGE_KEY,
  QUANTID_SCOPES,
  QUANTID_SESSION_STORAGE_KEY,
  STUDIO_PROJECTS_ENABLED,
  STUDIO_RESOURCE,
  STUDIO_SCOPES,
  STUDIO_TOKEN_STORAGE_KEY,
  getQuantIdDiscoveryUrl,
  getQuantIdRedirectUri,
} from './config'
import {
  base64UrlDecode,
  createNonce,
  createPkcePair,
  createState,
} from './pkce'
import { safeReturnPath } from '../auth/id-token'
import { hasOnlyAudience } from '../site/studio-token'

export type QuantIdErrorCode =
  | 'cancelled'
  | 'network'
  | 'provider'
  | 'invalid_response'
  | 'state_mismatch'
  | 'nonce_mismatch'
  | 'invalid_token'
  | 'config'

export class QuantIdError extends Error {
  code: QuantIdErrorCode
  detail?: string

  constructor(code: QuantIdErrorCode, message: string, detail?: string) {
    super(message)
    this.name = 'QuantIdError'
    this.code = code
    this.detail = detail
  }
}

export type QuantIdClaims = {
  iss?: string
  sub?: string
  aud?: string | string[]
  exp?: number
  iat?: number
  nonce?: string
  email?: string
  email_verified?: boolean
  name?: string
  preferred_username?: string
  picture?: string
  [key: string]: unknown
}

export type QuantIdDiscovery = {
  issuer: string
  authorization_endpoint: string
  token_endpoint: string
  jwks_uri: string
  userinfo_endpoint?: string
  end_session_endpoint?: string
}

export type QuantIdSession = {
  sub: string
  email?: string
  name?: string
  preferred_username?: string
  picture?: string
  exp: number
  createdAt: number
}

type QuantIdPendingAuth = {
  verifier: string
  state: string
  nonce: string
  redirectUri: string
  createdAt: number
}

export const QUANTID_AUTH_EVENT = 'quantcooks-auth-change'

const PENDING_TTL_MS = 10 * 60 * 1000

let discoveryCache: QuantIdDiscovery | null = null
let discoveryInFlight: Promise<QuantIdDiscovery> | null = null

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = 12000,
): Promise<Response> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, { ...init, signal: controller.signal })
  } finally {
    clearTimeout(timer)
  }
}

export async function fetchQuantIdDiscovery(): Promise<QuantIdDiscovery> {
  if (discoveryCache) return discoveryCache
  if (discoveryInFlight) return discoveryInFlight

  discoveryInFlight = (async () => {
    let response: Response
    try {
      response = await fetchWithTimeout(getQuantIdDiscoveryUrl(), {
        method: 'GET',
        headers: { accept: 'application/json' },
      })
    } catch (err) {
      throw new QuantIdError(
        'network',
        'Could not reach Quant ID. Check your connection and try again.',
        String(err),
      )
    }
    if (!response.ok) {
      throw new QuantIdError(
        'provider',
        'Quant ID discovery failed.',
        `HTTP ${response.status}`,
      )
    }
    let doc: Partial<QuantIdDiscovery>
    try {
      doc = (await response.json()) as Partial<QuantIdDiscovery>
    } catch {
      throw new QuantIdError('invalid_response', 'Quant ID discovery is invalid.')
    }
    const issuer = String(doc.issuer || '').replace(/\/+$/, '')
    if (issuer !== QUANTID_ISSUER) {
      throw new QuantIdError(
        'invalid_response',
        'Quant ID discovery issuer does not match configuration.',
      )
    }
    if (!doc.authorization_endpoint || !doc.token_endpoint || !doc.jwks_uri) {
      throw new QuantIdError(
        'invalid_response',
        'Quant ID discovery is missing required endpoints.',
      )
    }
    const discovery: QuantIdDiscovery = {
      issuer,
      authorization_endpoint: String(doc.authorization_endpoint),
      token_endpoint: String(doc.token_endpoint),
      jwks_uri: String(doc.jwks_uri),
      userinfo_endpoint: doc.userinfo_endpoint
        ? String(doc.userinfo_endpoint)
        : undefined,
      end_session_endpoint: doc.end_session_endpoint
        ? String(doc.end_session_endpoint)
        : undefined,
    }
    discoveryCache = discovery
    return discovery
  })().finally(() => {
    discoveryInFlight = null
  })

  return discoveryInFlight
}

export async function buildAuthorizeUrl(params: {
  redirectUri: string
  codeChallenge: string
  state: string
  nonce: string
  scope?: string
  authorizationEndpoint?: string
}): Promise<string> {
  const endpoint =
    params.authorizationEndpoint ??
    (await fetchQuantIdDiscovery()).authorization_endpoint
  const search = new URLSearchParams({
    client_id: QUANTID_CLIENT_ID,
    response_type: 'code',
    redirect_uri: params.redirectUri,
    scope: params.scope ?? QUANTID_SCOPES.join(' '),
    state: params.state,
    nonce: params.nonce,
    code_challenge: params.codeChallenge,
    code_challenge_method: 'S256',
  })
  if (STUDIO_PROJECTS_ENABLED) {
    search.set('scope', `${search.get('scope')} ${STUDIO_SCOPES.join(' ')}`)
    search.set('resource', STUDIO_RESOURCE)
  }
  const separator = endpoint.includes('?') ? '&' : '?'
  return `${endpoint}${separator}${search.toString()}`
}

function getBrowserStorage(kind: 'local' | 'session'): Storage | null {
  if (typeof window === 'undefined') return null
  try {
    return kind === 'local' ? window.localStorage : window.sessionStorage
  } catch {
    return null
  }
}

function emitAuthChange(): void {
  if (typeof window === 'undefined') return
  try {
    window.dispatchEvent(new Event(QUANTID_AUTH_EVENT))
  } catch {
    // ignore environments without Event dispatch
  }
}

function savePending(pending: QuantIdPendingAuth): void {
  const storage = getBrowserStorage('session')
  if (!storage) {
    throw new QuantIdError(
      'config',
      'Browser storage is unavailable, so Quant ID sign-in cannot start.',
    )
  }
  try {
    storage.setItem(QUANTID_PENDING_STORAGE_KEY, JSON.stringify(pending))
  } catch (err) {
    throw new QuantIdError(
      'config',
      'Browser storage is unavailable, so Quant ID sign-in cannot start.',
      String(err),
    )
  }
}

function loadPending(): QuantIdPendingAuth | null {
  const storage = getBrowserStorage('session')
  if (!storage) return null
  try {
    const raw = storage.getItem(QUANTID_PENDING_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<QuantIdPendingAuth>
    if (
      typeof parsed.verifier !== 'string' ||
      typeof parsed.state !== 'string' ||
      typeof parsed.nonce !== 'string' ||
      typeof parsed.redirectUri !== 'string' ||
      typeof parsed.createdAt !== 'number'
    ) {
      return null
    }
    return parsed as QuantIdPendingAuth
  } catch {
    return null
  }
}

function clearPending(): void {
  const storage = getBrowserStorage('session')
  if (!storage) return
  try {
    storage.removeItem(QUANTID_PENDING_STORAGE_KEY)
  } catch {
    // ignore
  }
}

const RETURN_STORAGE_KEY = 'quantcooks.return'

/** The page to show once sign-in completes. Read once. */
export function takeReturnPath(): string {
  const storage = getBrowserStorage('session')
  const path = storage?.getItem(RETURN_STORAGE_KEY)
  storage?.removeItem(RETURN_STORAGE_KEY)
  return safeReturnPath(path)
}

export async function startQuantIdSignIn(options?: {
  redirectUri?: string
  returnTo?: string
}): Promise<string> {
  const here = typeof window === 'undefined' ? '/' : `${window.location?.pathname}${window.location?.search}`
  getBrowserStorage('session')?.setItem(RETURN_STORAGE_KEY, safeReturnPath(options?.returnTo ?? here))
  const redirectUri = options?.redirectUri ?? getQuantIdRedirectUri()
  const discovery = await fetchQuantIdDiscovery()
  const { verifier, challenge } = await createPkcePair()
  const state = createState()
  const nonce = createNonce()

  savePending({
    verifier,
    state,
    nonce,
    redirectUri,
    createdAt: Date.now(),
  })

  return buildAuthorizeUrl({
    redirectUri,
    codeChallenge: challenge,
    state,
    nonce,
    scope: QUANTID_SCOPES.join(' '),
    authorizationEndpoint: discovery.authorization_endpoint,
  })
}

export async function exchangeCode(params: {
  code: string
  codeVerifier: string
  redirectUri: string
  tokenEndpoint?: string
}): Promise<{
  idToken: string
  accessToken?: string
  tokenType?: string
  expiresIn?: number
}> {
  const tokenEndpoint =
    params.tokenEndpoint ?? (await fetchQuantIdDiscovery()).token_endpoint

  const tokenParams = new URLSearchParams({
    grant_type: 'authorization_code',
    code: params.code,
    redirect_uri: params.redirectUri,
    client_id: QUANTID_CLIENT_ID,
    code_verifier: params.codeVerifier,
  })
  if (STUDIO_PROJECTS_ENABLED) tokenParams.set('resource', STUDIO_RESOURCE)

  let tokenResponse: Response
  try {
    tokenResponse = await fetchWithTimeout(tokenEndpoint, {
      method: 'POST',
      headers: {
        'content-type': 'application/x-www-form-urlencoded',
        accept: 'application/json',
      },
      body: tokenParams.toString(),
    })
  } catch (err) {
    throw new QuantIdError(
      'network',
      'Could not reach Quant ID to finish sign-in. Check your connection.',
      String(err),
    )
  }

  let tokenBody: {
    id_token?: string
    access_token?: string
    token_type?: string
    expires_in?: number
    error?: string
    error_description?: string
  } = {}
  try {
    tokenBody = (await tokenResponse.json()) as typeof tokenBody
  } catch {
    if (!tokenResponse.ok) {
      throw new QuantIdError(
        'provider',
        'Quant ID rejected the sign-in.',
        `HTTP ${tokenResponse.status}`,
      )
    }
  }

  if (!tokenResponse.ok) {
    throw new QuantIdError(
      'provider',
      tokenBody.error_description ||
        'Quant ID rejected the authorization code.',
      tokenBody.error || `HTTP ${tokenResponse.status}`,
    )
  }

  const idToken = tokenBody.id_token
  if (!idToken) {
    throw new QuantIdError(
      'invalid_response',
      'Quant ID did not return an ID token.',
    )
  }

  return {
    idToken,
    accessToken: tokenBody.access_token,
    tokenType: tokenBody.token_type,
    expiresIn: tokenBody.expires_in,
  }
}

export function decodeJwtPayload(token: string): Record<string, unknown> | null {
  const parts = token.split('.')
  if (parts.length < 2) return null
  try {
    const bytes = base64UrlDecode(parts[1])
    const json = new TextDecoder().decode(bytes)
    const parsed = JSON.parse(json) as unknown
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null
    }
    return parsed as Record<string, unknown>
  } catch {
    return null
  }
}

export function parseIdTokenClaims(
  idToken: string,
  options?: { nonce?: string },
): QuantIdClaims {
  const decoded = decodeJwtPayload(idToken)
  if (!decoded) {
    throw new QuantIdError('invalid_token', 'Quant ID returned a malformed token.')
  }
  const claims = decoded as QuantIdClaims
  const aud = claims.aud
  const audienceOk = Array.isArray(aud)
    ? aud.includes(QUANTID_CLIENT_ID)
    : aud === QUANTID_CLIENT_ID
  if (!audienceOk) {
    throw new QuantIdError(
      'invalid_token',
      'Quant ID token is not for this app.',
    )
  }
  if (typeof claims.exp !== 'number' || claims.exp * 1000 <= Date.now()) {
    throw new QuantIdError('invalid_token', 'Quant ID token has expired.')
  }
  if (typeof claims.iss === 'string') {
    const issuer = claims.iss.replace(/\/+$/, '')
    if (issuer !== QUANTID_ISSUER) {
      throw new QuantIdError(
        'invalid_token',
        'Quant ID token was issued by an unexpected provider.',
      )
    }
  }
  if (options?.nonce !== undefined) {
    if (!claims.nonce || claims.nonce !== options.nonce) {
      throw new QuantIdError(
        'nonce_mismatch',
        'Quant ID returned an unexpected nonce. Please try again.',
      )
    }
  }
  if (typeof claims.sub !== 'string' || !claims.sub) {
    throw new QuantIdError('invalid_token', 'Quant ID token has no subject.')
  }
  return claims
}

export async function fetchQuantIdUserInfo(
  accessToken: string,
): Promise<Partial<QuantIdClaims>> {
  const discovery = await fetchQuantIdDiscovery()
  if (!discovery.userinfo_endpoint) return {}
  const response = await fetchWithTimeout(discovery.userinfo_endpoint, {
    method: 'GET',
    headers: {
      authorization: `Bearer ${accessToken}`,
      accept: 'application/json',
    },
  })
  if (!response.ok) return {}
  try {
    const body = (await response.json()) as Record<string, unknown>
    if (!body || typeof body !== 'object' || Array.isArray(body)) return {}
    const result: Partial<QuantIdClaims> = {}
    for (const key of [
      'sub',
      'email',
      'email_verified',
      'name',
      'preferred_username',
      'picture',
    ] as const) {
      if (body[key] !== undefined) {
        ;(result as Record<string, unknown>)[key] = body[key]
      }
    }
    return result
  } catch {
    return {}
  }
}

export function isQuantIdSessionValid(
  session: QuantIdSession | null,
  now = Date.now(),
): session is QuantIdSession {
  return Boolean(
    session &&
      typeof session.sub === 'string' &&
      session.sub.length > 0 &&
      typeof session.exp === 'number' &&
      session.exp * 1000 > now,
  )
}

export function loadQuantIdSession(now = Date.now()): QuantIdSession | null {
  const storage = getBrowserStorage('local')
  if (!storage) return null
  try {
    const raw = storage.getItem(QUANTID_SESSION_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<QuantIdSession>
    if (
      typeof parsed.sub !== 'string' ||
      typeof parsed.exp !== 'number' ||
      typeof parsed.createdAt !== 'number'
    ) {
      storage.removeItem(QUANTID_SESSION_STORAGE_KEY)
      return null
    }
    const session = parsed as QuantIdSession
    if (!isQuantIdSessionValid(session, now)) {
      storage.removeItem(QUANTID_SESSION_STORAGE_KEY)
      return null
    }
    return session
  } catch {
    return null
  }
}

export function saveQuantIdSession(session: QuantIdSession): void {
  const storage = getBrowserStorage('local')
  if (!storage) return
  try {
    storage.setItem(QUANTID_SESSION_STORAGE_KEY, JSON.stringify(session))
  } catch {
    // ignore storage quota / private mode failures
  }
  emitAuthChange()
}

/** Access token for cloud projects: this tab only, gone when it expires. */
export function loadStudioToken(now = Date.now()): string | null {
  try {
    const raw = getBrowserStorage('session')?.getItem(STUDIO_TOKEN_STORAGE_KEY)
    if (!raw) return null
    const saved = JSON.parse(raw) as { token?: unknown; expiresAt?: unknown }
    return typeof saved.token === 'string' && typeof saved.expiresAt === 'number' && saved.expiresAt > now
      ? saved.token
      : null
  } catch {
    return null
  }
}

function saveStudioToken(token: string, expiresInSeconds = 900): void {
  try {
    getBrowserStorage('session')?.setItem(
      STUDIO_TOKEN_STORAGE_KEY,
      JSON.stringify({ token, expiresAt: Date.now() + expiresInSeconds * 1000 }),
    )
  } catch {
    // private mode: cloud projects ask the user to sign in again
  }
}

export function logoutQuantId(): Promise<void> {
  try {
    getBrowserStorage('session')?.removeItem(STUDIO_TOKEN_STORAGE_KEY)
  } catch {
    // ignore
  }
  const local = getBrowserStorage('local')
  if (local) {
    try {
      local.removeItem(QUANTID_SESSION_STORAGE_KEY)
    } catch {
      // ignore
    }
  }
  clearPending()
  emitAuthChange()
  return fetch('/api/session', { method: 'DELETE' }).then(
    () => undefined,
    () => undefined,
  )
}

/** Gives the server the ID token so it can open the gated pages. */
async function openServerSession(idToken: string): Promise<void> {
  const response = await fetchWithTimeout('/api/session', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ idToken }),
  })
  if (!response.ok) {
    throw new QuantIdError(
      'provider',
      'QuantCooks could not confirm your sign-in. Please try again.',
      `HTTP ${response.status}`,
    )
  }
}

function readDefinedString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value : undefined
}

export async function completeQuantIdSignIn(
  search: string,
): Promise<QuantIdSession> {
  const params = new URLSearchParams(search)
  try {
    const providerError = params.get('error')
    if (providerError) {
      throw new QuantIdError(
        'provider',
        params.get('error_description') || `Quant ID returned ${providerError}.`,
        providerError,
      )
    }

    const pending = loadPending()
    if (!pending) {
      throw new QuantIdError(
        'state_mismatch',
        'No Quant ID sign-in is in progress. Please start again.',
      )
    }
    if (Date.now() - pending.createdAt > PENDING_TTL_MS) {
      throw new QuantIdError(
        'state_mismatch',
        'Quant ID sign-in expired. Please try again.',
      )
    }

    const returnedState = params.get('state')
    if (!returnedState || returnedState !== pending.state) {
      throw new QuantIdError(
        'state_mismatch',
        'Quant ID returned an unexpected state. Please try again.',
      )
    }

    const code = params.get('code')
    if (!code) {
      throw new QuantIdError(
        'invalid_response',
        'Quant ID did not return an authorization code.',
      )
    }

    const tokens = await exchangeCode({
      code,
      codeVerifier: pending.verifier,
      redirectUri: pending.redirectUri,
    })

    const claims = parseIdTokenClaims(tokens.idToken, { nonce: pending.nonce })

    let userInfo: Partial<QuantIdClaims> = {}
    if (tokens.accessToken) {
      try {
        userInfo = await fetchQuantIdUserInfo(tokens.accessToken)
      } catch {
        userInfo = {}
      }
    }

    const pick = (key: keyof QuantIdClaims): unknown =>
      userInfo[key] !== undefined ? userInfo[key] : claims[key]

    const session: QuantIdSession = {
      sub: String(claims.sub),
      email: readDefinedString(pick('email')),
      name: readDefinedString(pick('name')),
      preferred_username: readDefinedString(pick('preferred_username')),
      picture: readDefinedString(pick('picture')),
      exp: Number(claims.exp),
      createdAt: Date.now(),
    }

    await openServerSession(tokens.idToken)
    clearPending()
    if (
      STUDIO_PROJECTS_ENABLED &&
      tokens.accessToken &&
      hasOnlyAudience(tokens.accessToken, STUDIO_RESOURCE)
    ) {
      saveStudioToken(tokens.accessToken, tokens.expiresIn)
    }
    saveQuantIdSession(session)
    return session
  } catch (err) {
    clearPending()
    throw err
  }
}
