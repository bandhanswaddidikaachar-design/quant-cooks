// Loads the built server bundle the way the production Node server does and
// requests the main pages, signed out and signed in.
import assert from 'node:assert/strict';
import { loadWorker } from './test-server.mjs';

// The server bundle replaces process and console on load, so keep the real ones,
// and fail unless this script reaches its last line.
const realProcess = process;
const say = realProcess.stdout.write.bind(realProcess.stdout);
realProcess.exitCode = 1;

const env = { ...realProcess.env };
delete env.STUDIO_PROJECTS;
const { worker, token } = await loadWorker();
const ctx = { waitUntil() {}, passThroughOnException() {} };

async function request(path, { cookie, ...init } = {}) {
  const headers = { ...init.headers, ...(cookie ? { cookie: `qc_session=${cookie}` } : {}) };
  const response = await worker.fetch(new Request(`http://localhost${path}`, { ...init, headers }), env, ctx);
  return { status: response.status, headers: response.headers, body: await response.text() };
}
const redirected = (page) => page.status >= 300 && page.status < 400;

const home = await request('/');
assert.equal(home.status, 200);
assert.ok(home.body.includes('One kitchen for'));
assert.equal((await request('/auth/quantid/callback')).status, 200);
say('ok public home and callback\n');

const forged = `${token.slice(0, -4)}AAAA`;
for (const path of ['/film', '/photo', '/editor', '/projects', '/create']) {
  for (const cookie of [undefined, forged, 'junk']) {
    const page = await request(path, { cookie });
    assert.ok(redirected(page), `${path} (${cookie ? 'bad cookie' : 'signed out'}) returned ${page.status}`);
    assert.ok(page.headers.get('location').startsWith('/signin?return='), page.headers.get('location'));
  }
  assert.equal((await request(path, { cookie: token })).status, 200, `${path} signed in`);
  say(`ok ${path} gated\n`);
}

const signin = await request('/signin?return=%2Ffilm');
assert.equal(signin.status, 200);
assert.ok(signin.body.includes('Continue with QuantID'));
assert.ok(redirected(await request('/signin?return=%2Ffilm', { cookie: token })));
const away = await request('/signin?return=https%3A%2F%2Fevil.example', { cookie: token });
assert.ok(!String(away.headers.get('location')).includes('evil.example'), 'open redirect');

const post = (origin, idToken) =>
  request('/api/session', {
    method: 'POST',
    headers: { origin, 'content-type': 'application/json' },
    body: JSON.stringify({ idToken }),
  });
const opened = await post('http://localhost', token);
assert.equal(opened.status, 204);
assert.match(opened.headers.get('set-cookie'), /^qc_session=.+HttpOnly; Secure; SameSite=Lax$/);
assert.equal((await post('http://localhost', forged)).status, 401);
assert.equal((await post('https://evil.example', token)).status, 403);
const viaProxy = await request('/api/session', {
  method: 'POST',
  headers: { host: '127.0.0.1:5173', 'x-forwarded-host': 'cooks.quantrinity.in', origin: 'https://cooks.quantrinity.in', 'sec-fetch-site': 'same-origin', 'content-type': 'application/json' },
  body: JSON.stringify({ idToken: token }),
});
assert.equal(viaProxy.status, 204, 'sign-in through the live proxy');
say('ok sign-in page and session cookie\n');

assert.equal((await request('/api/ai/shotlist', { method: 'POST', body: '{}' })).status, 401);
assert.equal((await request('/nosuchtool')).status, 404);
const alias = await request('/video');
assert.ok(redirected(alias) && alias.headers.get('location').endsWith('/film'), '/video alias');
assert.equal((await request('/api/studio/projects', { headers: { authorization: 'Bearer x' } })).status, 404);
say('ok AI route closed, unknown tool, studio proxy off\n');

// Editor bundles: signed out must redirect to sign-in, never serve a page.
const editor = await request('/apps/video/');
assert.ok(redirected(editor) && String(editor.headers.get('location')).startsWith('/signin?return='), 'apps/video signed out');
assert.notEqual(editor.status, 200);
assert.equal((await request('/apps/film/')).status, 404, 'unknown app slug');
say('ok editor bundles need sign-in\n');
realProcess.exit(0);
