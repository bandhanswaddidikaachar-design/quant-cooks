// Run: node --test scripts/apps-serve.test.mjs
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readAppFile, ISOLATION_HEADERS } from '../apps/web/src/lib/apps/serve.ts';

let root;
let outside;
before(async () => {
  root = await mkdtemp(join(tmpdir(), 'qc-apps-'));
  outside = await mkdtemp(join(tmpdir(), 'qc-outside-'));
  await mkdir(join(root, 'video', 'assets'), { recursive: true });
  await mkdir(join(root, 'photo'), { recursive: true });
  await writeFile(join(root, 'video', 'index.html'), '<!doctype html><title>video</title>');
  await writeFile(join(root, 'video', 'assets', 'app.js'), 'console.log(1)');
  await writeFile(join(root, 'photo', 'index.html'), '<!doctype html><title>photo</title>');
  await writeFile(join(outside, 'secret.txt'), 'SECRET');
  await symlink(join(outside, 'secret.txt'), join(root, 'video', 'leak.txt')).catch(() => {});
  await symlink(outside, join(root, 'video', 'dirlink')).catch(() => {});
});
after(async () => {
  await rm(root, { recursive: true, force: true });
  await rm(outside, { recursive: true, force: true });
});

describe('reads editor files', () => {
  it('serves the index page and assets with the right type', async () => {
    const index = await readAppFile(root, 'video', 'index.html');
    assert.equal(index.ok, true);
    assert.equal(index.type, 'text/html; charset=utf-8');
    assert.match(new TextDecoder().decode(index.body), /video/);
    const js = await readAppFile(root, 'video', 'assets/app.js');
    assert.equal(js.ok, true);
    assert.equal(js.type, 'text/javascript; charset=utf-8');
  });
  it('gives the app index for client routes without an extension', async () => {
    const page = await readAppFile(root, 'photo', 'editor/project-1');
    assert.equal(page.ok, true);
    assert.match(new TextDecoder().decode(page.body), /photo/);
  });
  it('keeps each app to its own folder', async () => {
    assert.equal((await readAppFile(root, 'photo', 'assets/app.js')).ok, false);
    assert.equal((await readAppFile(root, 'video', '../photo/index.html')).ok, false);
    // No extension, so this is a client route: it may only return the video app's own index.
    const escape = await readAppFile(root, 'video', '../../etc/passwd');
    assert.ok(!escape.ok || escape.path === join(root, 'video', 'index.html'), 'must stay in the video folder');
  });
  it('refuses a symlink that points outside the bundle folder', async () => {
    assert.equal((await readAppFile(root, 'video', 'leak.txt')).ok, false);
    assert.equal((await readAppFile(root, 'video', 'dirlink/secret.txt')).ok, false);
  });
  it('returns nothing for a missing file with an extension', async () => {
    assert.equal((await readAppFile(root, 'video', 'nope.js')).ok, false);
  });
});

describe('isolation headers', () => {
  it('sets COOP and COEP for SharedArrayBuffer and no-sniff', () => {
    assert.equal(ISOLATION_HEADERS['cross-origin-opener-policy'], 'same-origin');
    assert.equal(ISOLATION_HEADERS['cross-origin-embedder-policy'], 'credentialless');
    assert.equal(ISOLATION_HEADERS['x-content-type-options'], 'nosniff');
  });
});
