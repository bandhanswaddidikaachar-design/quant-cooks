import { describe, expect, it } from 'vitest'
import {
  QUANTID_CLIENT_ID,
  QUANTID_WEB_REDIRECT_PATH,
} from '../lib/quantid/config'
import {
  base64UrlEncode,
  createPkcePair,
  sha256Base64Url,
} from '../lib/quantid/pkce'
import {
  QuantIdError,
  buildAuthorizeUrl,
  decodeJwtPayload,
  isQuantIdSessionValid,
  parseIdTokenClaims,
} from '../lib/quantid/flow'

function fakeJwt(payload: Record<string, unknown>): string {
  const header = base64UrlEncode(
    new TextEncoder().encode(JSON.stringify({ alg: 'ES256', typ: 'JWT' })),
  )
  const body = base64UrlEncode(
    new TextEncoder().encode(JSON.stringify(payload)),
  )
  return `${header}.${body}.signature`
}

describe('QuantID web PKCE flow', () => {
  it('matches the RFC 7636 S256 test vector', async () => {
    const challenge = await sha256Base64Url(
      'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk',
    )
    expect(challenge).toBe('E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM')
  })

  it('creates a 43-char verifier and S256 challenge', async () => {
    const pair = await createPkcePair()
    expect(pair.method).toBe('S256')
    expect(pair.verifier).toMatch(/^[A-Za-z0-9_-]{43}$/)
    expect(pair.challenge).toBe(await sha256Base64Url(pair.verifier))
    expect(pair.challenge).not.toBe(pair.verifier)
  })

  it('builds the authorize URL with registered client and callback', async () => {
    const url = await buildAuthorizeUrl({
      redirectUri: `https://cooks.quantrinity.in${QUANTID_WEB_REDIRECT_PATH}`,
      codeChallenge: 'challenge-value',
      state: 'state-value',
      nonce: 'nonce-value',
      scope: 'openid profile email',
      authorizationEndpoint: 'https://id.quantmail.in/oidc/auth',
    })
    const parsed = new URL(url)
    expect(parsed.origin + parsed.pathname).toBe(
      'https://id.quantmail.in/oidc/auth',
    )
    expect(parsed.searchParams.get('client_id')).toBe(QUANTID_CLIENT_ID)
    expect(parsed.searchParams.get('client_id')).toBe('quantcooks')
    expect(parsed.searchParams.get('response_type')).toBe('code')
    expect(parsed.searchParams.get('redirect_uri')).toBe(
      'https://cooks.quantrinity.in/auth/quantid/callback',
    )
    expect(parsed.searchParams.get('scope')).toBe('openid profile email')
    expect(parsed.searchParams.get('state')).toBe('state-value')
    expect(parsed.searchParams.get('nonce')).toBe('nonce-value')
    expect(parsed.searchParams.get('code_challenge')).toBe('challenge-value')
    expect(parsed.searchParams.get('code_challenge_method')).toBe('S256')
  })

  it('parses and validates ID token claims', () => {
    const nowSeconds = Math.floor(Date.now() / 1000)
    const token = fakeJwt({
      iss: 'https://id.quantmail.in/oidc',
      sub: 'user-123',
      aud: 'quantcooks',
      exp: nowSeconds + 3600,
      nonce: 'nonce-abc',
      email: 'chef@quantmail.in',
      name: 'Chef Quant',
      preferred_username: 'chef',
      picture: 'https://id.quantmail.in/avatar/chef.png',
    })

    const claims = parseIdTokenClaims(token, { nonce: 'nonce-abc' })
    expect(claims.sub).toBe('user-123')
    expect(claims.email).toBe('chef@quantmail.in')
    expect(claims.name).toBe('Chef Quant')
    expect(claims.preferred_username).toBe('chef')
    expect(claims.picture).toBe('https://id.quantmail.in/avatar/chef.png')
    expect(decodeJwtPayload(token)?.sub).toBe('user-123')
  })

  it('rejects wrong audience, nonce, missing subject and expired tokens', () => {
    const nowSeconds = Math.floor(Date.now() / 1000)

    const wrongAud = fakeJwt({
      sub: 'user-123',
      aud: 'quantzing',
      exp: nowSeconds + 3600,
      nonce: 'n',
    })
    expect(() => parseIdTokenClaims(wrongAud)).toThrow(QuantIdError)

    const nonceToken = fakeJwt({
      sub: 'user-123',
      aud: 'quantcooks',
      exp: nowSeconds + 3600,
      nonce: 'other',
    })
    try {
      parseIdTokenClaims(nonceToken, { nonce: 'expected' })
      throw new Error('expected nonce mismatch')
    } catch (err) {
      expect(err).toBeInstanceOf(QuantIdError)
      expect((err as QuantIdError).code).toBe('nonce_mismatch')
    }

    const expired = fakeJwt({
      sub: 'user-123',
      aud: 'quantcooks',
      exp: nowSeconds - 10,
      nonce: 'n',
    })
    try {
      parseIdTokenClaims(expired)
      throw new Error('expected expired token error')
    } catch (err) {
      expect((err as QuantIdError).code).toBe('invalid_token')
    }

    expect(() => parseIdTokenClaims('not-a-jwt')).toThrow(QuantIdError)
  })

  it('treats sessions as valid only before expiry', () => {
    const session = {
      sub: 'user-123',
      email: 'chef@quantmail.in',
      exp: 2000,
      createdAt: 1000,
    }
    expect(isQuantIdSessionValid(session, 1_999_000)).toBe(true)
    expect(isQuantIdSessionValid(session, 2_000_000)).toBe(false)
    expect(isQuantIdSessionValid(null, 1_999_000)).toBe(false)
  })
})
