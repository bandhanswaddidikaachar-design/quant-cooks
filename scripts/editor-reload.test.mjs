// Reloading /editor without ?project= must reopen the latest project, not add one.
// Run: node --test scripts/editor-reload.test.mjs
import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { latestProjectId, listProjects, saveProject, PROJECTS_STORAGE_KEY } from '../apps/web/src/lib/storage/projects.ts';

function memoryStorage() {
  const data = new Map();
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
}

const record = (id, updatedAt, template) => ({
  id, title: id, aspect: '16:9', fps: 30, template, updatedAt, tracks: [], clips: [],
});

describe('editor reload', () => {
  beforeEach(() => {
    globalThis.window = { localStorage: memoryStorage() };
    window.localStorage.removeItem(PROJECTS_STORAGE_KEY);
  });

  it('reopens the most recently updated project when no id is given', () => {
    saveProject(record('old', '2026-12-01T00:00:00.000Z'));
    saveProject(record('new', '2026-12-26T00:00:00.000Z'));
    assert.equal(latestProjectId(), 'new');
  });

  it('returns nothing on an empty browser, so the editor makes one project', () => {
    assert.equal(latestProjectId(), undefined);
    assert.equal(listProjects().length, 0);
  });

  it('keeps the template filter', () => {
    saveProject(record('reel', '2026-12-26T00:00:00.000Z', 'reels'));
    saveProject(record('plain', '2026-12-20T00:00:00.000Z'));
    assert.equal(latestProjectId('youtube'), undefined);
    assert.equal(latestProjectId('reels'), 'reel');
  });
});
