// Loads the built server bundle the way the production Node server does and
// requests the main pages. Run after `pnpm --prefix apps/web run build`.
import assert from 'node:assert/strict';

// The server bundle replaces process and console on load, so keep the real ones,
// and fail unless this script reaches its last line.
const realProcess = process;
const say = realProcess.stdout.write.bind(realProcess.stdout);
realProcess.exitCode = 1;

const worker = (await import('../apps/web/dist/server/index.js')).default;
const ctx = { waitUntil() {}, passThroughOnException() {} };
const env = { ...realProcess.env };
delete env.STUDIO_PROJECTS;

async function request(path, init) {
  const response = await worker.fetch(new Request(`http://localhost${path}`, init), env, ctx);
  return { status: response.status, location: response.headers.get('location'), body: await response.text() };
}

const pages = [
  ['/', 'One kitchen for'],
  ['/film', 'Open in browser'],
  ['/photo', 'Not available'],
  ['/editor', ''],
  ['/projects', ''],
  ['/create', ''],
  ['/auth/quantid/callback', ''],
];
for (const [path, text] of pages) {
  const page = await request(path);
  assert.equal(page.status, 200, `${path} returned ${page.status}`);
  assert.ok(page.body.includes(text), `${path} is missing "${text}"`);
  say(`ok ${path}\n`);
}

const alias = await request('/video');
assert.ok(alias.status >= 300 && alias.status < 400, `/video returned ${alias.status}`);
assert.ok(alias.location?.endsWith('/film'), `/video redirects to ${alias.location}`);
assert.equal((await request('/nosuchtool')).status, 404);
assert.equal((await request('/api/studio/projects', { headers: { authorization: 'Bearer x' } })).status, 404);
say('ok redirect, unknown tool, studio proxy off\n');
realProcess.exit(0);
