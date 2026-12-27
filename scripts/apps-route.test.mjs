// Run: node --test scripts/apps-route.test.mjs
// Route glue: the response the /apps/<slug>/<file> handler sends.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { respondForApp } from '../apps/web/src/lib/apps/respond.ts';

const signedIn = async () => ({ sub: 'u1' });
const signedOut = async () => null;
const root = await mkdtemp(join(tmpdir(), 'qc-route-'));
await mkdir(join(root, 'video', 'assets'), { recursive: true });
await writeFile(join(root, 'video', 'index.html'), '<!doctype html>video');
await writeFile(join(root, 'video', 'assets', 'app.js'), 'x');
const cookie = { cookie: 'qc_session=anything' };

const call = (method, init, opts) =>
  respondForApp({ request: new Request('http://localhost/apps/video/', { method, headers: init }), slug: 'video', splat: '', bundlesDir: root, verify: signedIn, ...opts });

describe('unauthenticated requests', () => {
  it('redirect to sign-in with 302, never 200', async () => {
    for (const method of ['GET', 'HEAD']) {
      const res = await call(method, {}, { verify: signedOut });
      assert.equal(res.status, 302, method);
      assert.match(res.headers.get('location'), /^\/signin\?return=/);
      assert.notEqual(res.status, 200);
    }
  });
});

describe('signed-in requests', () => {
  it('HEAD returns headers and no body, with isolation headers', async () => {
    const res = await call('HEAD', cookie, { splat: 'index.html' });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('cross-origin-opener-policy'), 'same-origin');
    assert.equal(res.headers.get('cross-origin-embedder-policy'), 'credentialless');
    assert.equal(res.headers.get('content-type'), 'text/html; charset=utf-8');
    assert.equal(await res.text(), '');
  });
  it('GET returns the file body', async () => {
    const res = await respondForApp({ request: new Request('http://localhost/apps/video/assets/app.js', { headers: cookie }), slug: 'video', splat: 'assets/app.js', bundlesDir: root, verify: signedIn });
    assert.equal(res.status, 200);
    assert.equal(await res.text(), 'x');
  });
  it('404 when APP_BUNDLES_DIR is unset, so the route fails closed', async () => {
    const res = await respondForApp({ request: new Request('http://localhost/apps/video/', { headers: cookie }), slug: 'video', splat: '', bundlesDir: undefined, verify: signedIn });
    assert.equal(res.status, 404);
  });
  it('404 for an unknown app or a traversal path', async () => {
    const unknown = await respondForApp({ request: new Request('http://localhost/apps/film/', { headers: cookie }), slug: 'film', splat: '', bundlesDir: root, verify: signedIn });
    assert.equal(unknown.status, 404);
    const traversal = await respondForApp({ request: new Request('http://localhost/apps/video/a', { headers: cookie }), slug: 'video', splat: '../x', bundlesDir: root, verify: signedIn });
    assert.equal(traversal.status, 404);
  });
  it('redirects /apps/<slug> without trailing slash to /apps/<slug>/ so relative WASM imports resolve', async () => {
    const res = await respondForApp({ request: new Request('http://localhost/apps/video?webgl=1', { headers: cookie }), slug: 'video', splat: '', bundlesDir: root, verify: signedIn });
    assert.equal(res.status, 308);
    assert.equal(res.headers.get('location'), '/apps/video/?webgl=1');
  });
  it('404 for a missing asset', async () => {
    const res = await respondForApp({ request: new Request('http://localhost/apps/video/nope.js', { headers: cookie }), slug: 'video', splat: 'nope.js', bundlesDir: root, verify: signedIn });
    assert.equal(res.status, 404);
  });
});
