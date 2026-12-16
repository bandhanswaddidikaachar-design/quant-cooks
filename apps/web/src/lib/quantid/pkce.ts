/**
 * PKCE (RFC 7636) helpers for the QuantID browser authorization-code flow.
 *
 * Uses the Web Crypto API (`crypto.getRandomValues` and `crypto.subtle`) so no
 * extra dependency is required. The verifier is base64url of 32 random bytes
 * (43 chars, within the RFC's 43-128 range); the challenge is base64url of
 * SHA-256(verifier).
 */

const BASE64URL_ALPHABET =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'

export function base64UrlEncode(bytes: Uint8Array): string {
  let out = ''
  let i = 0
  for (; i + 2 < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2]
    out +=
      BASE64URL_ALPHABET[(n >> 18) & 63] +
      BASE64URL_ALPHABET[(n >> 12) & 63] +
      BASE64URL_ALPHABET[(n >> 6) & 63] +
      BASE64URL_ALPHABET[n & 63]
  }
  const remaining = bytes.length - i
  if (remaining === 1) {
    const n = bytes[i] << 16
    out += BASE64URL_ALPHABET[(n >> 18) & 63] + BASE64URL_ALPHABET[(n >> 12) & 63]
  } else if (remaining === 2) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8)
    out +=
      BASE64URL_ALPHABET[(n >> 18) & 63] +
      BASE64URL_ALPHABET[(n >> 12) & 63] +
      BASE64URL_ALPHABET[(n >> 6) & 63]
  }
  return out
}

export function base64UrlDecode(value: string): Uint8Array {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/')
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

export function randomBytes(length = 32): Uint8Array {
  if (!Number.isInteger(length) || length <= 0) {
    throw new Error('Quant ID: randomBytes length must be a positive integer')
  }
  const out = new Uint8Array(length)
  crypto.getRandomValues(out)
  return out
}

export function randomToken(length = 32): string {
  return base64UrlEncode(randomBytes(length))
}

export async function sha256Base64Url(input: string): Promise<string> {
  const data = new TextEncoder().encode(input)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return base64UrlEncode(new Uint8Array(digest))
}

export type PkcePair = {
  verifier: string
  challenge: string
  method: 'S256'
}

export async function createPkcePair(): Promise<PkcePair> {
  const verifier = randomToken(32)
  const challenge = await sha256Base64Url(verifier)
  return {
    verifier,
    challenge,
    method: 'S256',
  }
}

export function createState(): string {
  return randomToken(32)
}

export function createNonce(): string {
  return randomToken(32)
}
