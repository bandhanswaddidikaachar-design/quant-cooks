// Run: node --test scripts/apps-gate.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { decideAppRequest, safeAppPath, signInLocation, isAppSlug } from '../apps/web/src/lib/apps/app-route.ts';
import { verifyIdToken } from '../apps/web/src/lib/auth/id-token.ts';

const b64 = (value) => Buffer.from(value).toString('base64url');
const pair = () => crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
const ours = await pair();
const theirs = await pair();
const jwk = await crypto.subtle.exportKey('jwk', ours.publicKey);
const keys = async () => jwk;
const good = { iss: 'https://id.quantmail.in/oidc', aud: 'quantcooks', sub: 'u1', exp: Math.floor(Date.now() / 1000) + 60 };

async function token(claims, key = ours.privateKey) {
  const input = `${b64(JSON.stringify({ alg: 'ES256' }))}.${b64(JSON.stringify(claims))}`;
  const signature = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(input));
  return `${input}.${b64(new Uint8Array(signature))}`;
}
const verify = (value) => verifyIdToken(value, keys);
const cookie = (value) => `qc_session=${value}`;

describe('app slugs', () => {
  it('accepts only video and photo', () => {
    assert.equal(isAppSlug('video'), true);
    assert.equal(isAppSlug('photo'), true);
    for (const bad of ['film', 'Video', '../video', 'video/', '', undefined, 'constructor']) {
      assert.equal(isAppSlug(bad), false, String(bad));
    }
  });
});

describe('safe app paths', () => {
  it('maps an empty path to the index page and keeps normal files', () => {
    assert.equal(safeAppPath(''), 'index.html');
    assert.equal(safeAppPath('assets/app.js'), 'assets/app.js');
    assert.equal(safeAppPath('editor/project-1'), 'editor/project-1');
  });
  it('rejects traversal, backslashes, control characters and empty segments', () => {
    for (const bad of ['..', '../x', 'a/../../x', 'a/./b', 'a//b', '/abs', 'a\\..\\b', 'a\u0000b', 'a\nb', 'C:evil', 'x:y']) {
      assert.equal(safeAppPath(bad), null, JSON.stringify(bad));
    }
  });
});

describe('app requests', () => {
  it('redirects a signed-out visitor to sign-in with the same app page as return', async () => {
    const decision = await decideAppRequest({ slug: 'video', splat: '', cookieHeader: undefined, verify });
    assert.deepEqual(decision, { kind: 'redirect', location: '/signin?return=%2Fapps%2Fvideo%2F' });
  });
  it('never serves a file for a forged, foreign, expired or unknown-key session', async () => {
    const forged = `${(await token(good)).slice(0, -4)}AAAA`;
    const foreign = await token(good, theirs.privateKey);
    const expired = await token({ ...good, exp: Math.floor(Date.now() / 1000) - 5 });
    for (const value of [forged, foreign, expired, 'junk']) {
      for (const slug of ['video', 'photo']) {
        const decision = await decideAppRequest({ slug, splat: 'assets/app.js', cookieHeader: cookie(value), verify });
        assert.equal(decision.kind, 'redirect', value.slice(0, 20));
      }
    }
    const noKey = await decideAppRequest({ slug: 'photo', splat: '', cookieHeader: cookie(await token(good)), verify: async () => null });
    assert.equal(noKey.kind, 'redirect');
  });
  it('fails closed when verification throws', async () => {
    const decision = await decideAppRequest({
      slug: 'video', splat: '', cookieHeader: cookie(await token(good)),
      verify: async () => { throw new Error('jwks down'); },
    });
    assert.equal(decision.kind, 'redirect');
  });
  it('serves both editors to a signed-in user', async () => {
    for (const slug of ['video', 'photo']) {
      const decision = await decideAppRequest({ slug, splat: 'assets/main.js', cookieHeader: cookie(await token(good)), verify });
      assert.deepEqual(decision, { kind: 'file', slug, rel: 'assets/main.js' });
    }
  });
  it('returns 404 for unknown apps and traversal even when signed in', async () => {
    const session = cookie(await token(good));
    assert.deepEqual(await decideAppRequest({ slug: 'film', splat: '', cookieHeader: session, verify }), { kind: 'notfound' });
    for (const splat of ['../../etc/passwd', '%2e%2e/x', 'a/../../b', 'a\\..\\b']) {
      const decision = await decideAppRequest({ slug: 'video', splat, cookieHeader: session, verify });
      assert.notEqual(decision.kind, 'file', splat);
    }
  });
  it('builds sign-in locations that stay on this site', () => {
    assert.equal(signInLocation('photo', 'x/y'), '/signin?return=%2Fapps%2Fphoto%2Fx%2Fy');
  });
});
