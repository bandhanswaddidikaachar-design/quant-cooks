// Needs Node 22.18+ (imports .ts directly). Run: node --test scripts/site.test.mjs
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { ALIASES, GROUPS, TOOLS, availabilityLabel, findTool } from '../apps/web/src/lib/site/catalog.ts';
import { chooseHeroMode } from '../apps/web/src/lib/site/hero-mode.ts';
import { studioTarget } from '../apps/web/src/lib/site/studio-proxy.ts';
import { hasOnlyAudience } from '../apps/web/src/lib/site/studio-token.ts';

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), '../apps/web/src');
const SITE_FILES = [
  'lib/site/catalog.ts',
  'lib/site/hero-mode.ts',
  'components/site/hero-scene.ts',
  'components/site/Hero3D.tsx',
  'components/site/SiteShell.tsx',
  'components/site/ProjectsStrip.tsx',
  'components/site/CloudProjects.tsx',
  'lib/site/studio.ts',
  'lib/site/studio-proxy.ts',
  'lib/site/studio-token.ts',
  'components/site/useSiteMotion.ts',
  'components/site/site.css',
  'routes/index.tsx',
  'routes/$tool.tsx',
];

describe('catalogue', () => {
  it('lists 17 tools with unique slugs that do not shadow app routes', () => {
    assert.equal(TOOLS.length, 17);
    const slugs = TOOLS.map((t) => t.slug);
    assert.equal(new Set(slugs).size, 17);
    for (const slug of [...slugs, ...Object.keys(ALIASES)]) {
      assert.match(slug, /^[a-z]+$/);
      assert.ok(!['editor', 'projects', 'create', 'auth', 'api'].includes(slug), slug);
    }
    for (const target of Object.values(ALIASES)) assert.ok(findTool(target), target);
    for (const tool of TOOLS) assert.ok(GROUPS.includes(tool.group), tool.slug);
  });

  it('uses no upstream brand in anything a visitor reads', () => {
    assert.doesNotMatch(JSON.stringify(TOOLS), /craft|storytold|storyteller/i);
    for (const tool of TOOLS) assert.match(tool.name, /^Quant /);
  });

  it('claims only the builds that exist today', () => {
    assert.deepEqual(TOOLS.filter((t) => t.web).map((t) => t.slug), ['film']);
    assert.ok(TOOLS.every((t) => Object.keys(t.downloads).length === 0));
    assert.equal(availabilityLabel(findTool('photo')), 'Not available yet');
  });
});

describe('hero device gate', () => {
  const base = { reducedMotion: false, saveData: false, memory: 8, cores: 8 };
  it('animates on a capable device and stays still for reduced motion', () => {
    assert.equal(chooseHeroMode(base), 'animated');
    assert.equal(chooseHeroMode({ ...base, memory: undefined, cores: 4 }), 'animated');
    assert.equal(chooseHeroMode({ ...base, reducedMotion: true }), 'still');
  });
  it('skips WebGL on data saver and weak phones', () => {
    assert.equal(chooseHeroMode({ ...base, saveData: true }), 'poster');
    assert.equal(chooseHeroMode({ ...base, memory: 2 }), 'poster');
    assert.equal(chooseHeroMode({ ...base, cores: 2 }), 'poster');
    assert.equal(chooseHeroMode({ ...base, memory: 4, cores: 4 }), 'poster');
  });
});

describe('project storage proxy', () => {
  const base = 'https://drive.example';
  it('keeps every request under /v1/studio/', () => {
    assert.equal(studioTarget(base, 'projects', '?trashed=true'), `${base}/v1/studio/projects?trashed=true`);
    assert.equal(
      studioTarget(base, 'projects/p1/files/my cut?.fcproj'),
      `${base}/v1/studio/projects/p1/files/my%20cut%3F.fcproj`,
    );
    for (const bad of ['../files', 'projects/../../files', '%2e%2e/files', 'a%2f..%2fb', '..\\files', '.']) {
      const target = studioTarget(base, bad);
      assert.ok(target === null || new URL(target).pathname.startsWith('/v1/studio/'), `${bad} -> ${target}`);
    }
    assert.equal(studioTarget(base, '../files'), null);
  });
  it('refuses still-encoded dot segments', () => {
    for (const bad of ['%2e%2e/files', '%2E./files', 'projects/%2e%2e/%2e%2e/files']) {
      assert.equal(studioTarget(base, bad), null, bad);
    }
  });
  it('cannot be pointed at another host', () => {
    assert.equal(new URL(studioTarget(base, '/evil.example/x')).host, 'drive.example');
  });
});

describe('studio token', () => {
  const studio = 'https://drive.quantrinity.in/studio';
  const jwt = (claims) => `h.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.s`;
  it('is kept only when its audience is the studio resource alone', () => {
    assert.equal(hasOnlyAudience(jwt({ aud: studio }), studio), true);
    assert.equal(hasOnlyAudience(jwt({ aud: [studio] }), studio), true);
    for (const token of [jwt({ aud: 'quantcooks' }), jwt({ aud: [studio, 'drive'] }), jwt({}), 'opaque']) {
      assert.equal(hasOnlyAudience(token, studio), false, token);
    }
  });
});

describe('budget', () => {
  const read = (file) => readFileSync(resolve(SRC, file), 'utf8');
  it('keeps the site sources under 30 KB gzipped', () => {
    const bytes = gzipSync(SITE_FILES.map(read).join('\n')).length;
    console.log(`site sources: ${bytes} bytes gzipped`);
    assert.ok(bytes < 30 * 1024, `${bytes}`);
  });
  it('adds no animation or 3D library and loads the scene on demand', () => {
    for (const file of SITE_FILES) {
      assert.doesNotMatch(read(file), /from ['"](three|ogl|gsap|framer-motion|motion|lenis)/, file);
    }
    assert.match(read('components/site/Hero3D.tsx'), /import\('\.\/hero-scene'\)/);
  });
});
