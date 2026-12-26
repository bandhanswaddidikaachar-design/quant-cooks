// Run: node --test scripts/gate.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readSessionCookie, safeReturnPath, sameOrigin, verifyIdToken } from '../apps/web/src/lib/auth/id-token.ts';

const b64 = (value) => Buffer.from(value).toString('base64url');
const pair = () => crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
const ours = await pair();
const theirs = await pair();
const jwk = await crypto.subtle.exportKey('jwk', ours.publicKey);
const keys = async () => jwk;
const good = { iss: 'https://id.quantmail.in/oidc', aud: 'quantcooks', sub: 'u1', exp: Math.floor(Date.now() / 1000) + 60 };

async function token(claims, { key = ours.privateKey, alg = 'ES256' } = {}) {
  const input = `${b64(JSON.stringify({ alg }))}.${b64(JSON.stringify(claims))}`;
  const signature = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(input));
  return `${input}.${b64(new Uint8Array(signature))}`;
}

describe('id token check', () => {
  it('accepts a genuine token', async () => {
    assert.equal((await verifyIdToken(await token(good), keys)).sub, 'u1');
  });
  it('rejects forged, foreign, expired and unsigned tokens', async () => {
    const [head, , signature] = (await token(good)).split('.');
    const bad = [
      await token(good, { key: theirs.privateKey }),
      `${head}.${b64(JSON.stringify({ ...good, sub: 'someone-else' }))}.${signature}`,
      await token({ ...good, aud: 'other-app' }),
      await token({ ...good, iss: 'https://evil.example' }),
      await token({ ...good, exp: Math.floor(Date.now() / 1000) - 1 }),
      await token({ ...good, sub: '' }),
      await token(good, { alg: 'none' }),
      `${b64('{"alg":"none"}')}.${b64(JSON.stringify(good))}.`,
      'junk',
      '',
    ];
    for (const value of bad) assert.equal(await verifyIdToken(value, keys), null, value.slice(0, 40));
  });
  it('rejects everything when the key is unknown', async () => {
    assert.equal(await verifyIdToken(await token(good), async () => undefined), null);
  });
});

describe('same origin behind the live proxy', () => {
  // Caddy sends Host: 127.0.0.1:5173 and keeps the public name in X-Forwarded-Host.
  const req = (headers) => new Request('http://127.0.0.1:5173/api/session', { method: 'POST', headers });
  const proxied = { host: '127.0.0.1:5173', 'x-forwarded-host': 'cooks.quantrinity.in' };
  const site = 'https://cooks.quantrinity.in';
  it('accepts this site', () => {
    assert.equal(sameOrigin(req({ ...proxied, origin: site, 'sec-fetch-site': 'same-origin' })), true);
    assert.equal(sameOrigin(req({ ...proxied, origin: site })), true);
  });
  it('refuses other sites', () => {
    assert.equal(sameOrigin(req({ ...proxied, origin: 'https://evil.example', 'sec-fetch-site': 'cross-site' })), false);
    assert.equal(sameOrigin(req({ ...proxied, origin: site, 'sec-fetch-site': 'same-site' })), false);
    assert.equal(sameOrigin(req({ ...proxied, origin: 'https://evil.example' })), false);
    assert.equal(sameOrigin(req(proxied)), false);
  });
});

describe('return path and cookie', () => {
  it('only returns to pages on this site', () => {
    assert.equal(safeReturnPath('/film'), '/film');
    assert.equal(safeReturnPath('/editor?project=p1'), '/editor?project=p1');
    for (const bad of ['https://evil.example', '//evil.example', '/\\evil.example', '/\t/evil.example', 'film', '/signin?return=/film', '/auth/quantid/callback', undefined]) {
      assert.equal(safeReturnPath(bad), '/', String(bad));
    }
  });
  it('reads only the session cookie', () => {
    assert.equal(readSessionCookie('a=1; qc_session=abc.def; b=2'), 'abc.def');
    assert.equal(readSessionCookie('xqc_session=abc'), null);
    assert.equal(readSessionCookie(null), null);
  });
});
