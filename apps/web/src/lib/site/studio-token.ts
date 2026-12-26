/**
 * True only when the JWT's audience is exactly `audience`. A token that Quant ID
 * issued for anything wider is never kept. This reads the claim without
 * verifying the signature; drive-core does the verification.
 * No imports here, so `node --test` can load the file directly.
 */
export function hasOnlyAudience(token: string, audience: string): boolean {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const { aud } = JSON.parse(atob(payload.padEnd(Math.ceil(payload.length / 4) * 4, '='))) as {
      aud?: unknown
    }
    const list = Array.isArray(aud) ? aud : [aud]
    return list.length === 1 && list[0] === audience
  } catch {
    return false
  }
}