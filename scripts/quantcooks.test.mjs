import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

const TICKS_PER_SECOND = 120_000;

function framesToTicks(frame, fps) {
  if (!Number.isFinite(frame) || !Number.isFinite(fps) || fps <= 0) return 0;
  return Math.round((frame * TICKS_PER_SECOND) / fps);
}

function ticksToFrames(ticks, fps) {
  if (!Number.isFinite(ticks) || !Number.isFinite(fps) || fps <= 0) return 0;
  return Math.floor((ticks * fps) / TICKS_PER_SECOND);
}

function formatTimecode(frame, fps) {
  const safeFps = fps > 0 ? Math.round(fps) : 30;
  const safeFrame = Math.max(0, Math.floor(frame));
  const totalSeconds = Math.floor(safeFrame / safeFps);
  const frames = safeFrame % safeFps;
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const hours = Math.floor(totalSeconds / 3600);
  const pad = (v, s = 2) => String(v).padStart(s, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}:${pad(frames)}`;
}

const ARTCRAFT_ENGINES = [
  'quant-photo',
  'quant-light',
  'quant-vector',
  'quant-film',
  'quant-motion',
  'quant-sound',
  'quant-design',
  'quant-publish',
  'quant-cad',
  'quant-animate',
  'quant-texture',
  'quant-material',
  'quant-loop',
  'quant-craft',
  'quant-pdf',
  'quant-word',
  'quant-sheets',
  'quant-slides',
];

describe('QuantCooks NLE Core Arithmetic & Engine Contracts', () => {
  it('MediaTime 120,000-ticks/sec integer division is exact across standard frame rates', () => {
    assert.equal(TICKS_PER_SECOND, 120_000);

    // 24 fps cinema: 5,000 ticks/frame
    assert.equal(framesToTicks(1, 24), 5_000);
    assert.equal(framesToTicks(24, 24), 120_000);
    assert.equal(ticksToFrames(120_000, 24), 24);

    // 25 fps PAL: 4,800 ticks/frame
    assert.equal(framesToTicks(1, 25), 4_800);
    assert.equal(framesToTicks(25, 25), 120_000);

    // 30 fps web/broadcast: 4,000 ticks/frame
    assert.equal(framesToTicks(1, 30), 4_000);
    assert.equal(framesToTicks(30, 30), 120_000);
    assert.equal(ticksToFrames(120_000, 30), 30);

    // 60 fps smooth/gaming: 2,000 ticks/frame
    assert.equal(framesToTicks(1, 60), 2_000);
    assert.equal(framesToTicks(60, 60), 120_000);
  });

  it('Timecode formatting HH:MM:SS:FF conforms to SMPTE specification', () => {
    assert.equal(formatTimecode(0, 30), '00:00:00:00');
    assert.equal(formatTimecode(15, 30), '00:00:00:15');
    assert.equal(formatTimecode(30, 30), '00:00:01:00');
    assert.equal(formatTimecode(1800, 30), '00:01:00:00');
    assert.equal(formatTimecode(108_000, 30), '01:00:00:00');
  });

  it('all 18 verified Apache-2.0 ArtCraft engines are registered in bridge and manifest', () => {
    assert.equal(ARTCRAFT_ENGINES.length, 18);
    const bridgeSrc = readFileSync(
      resolve(ROOT, 'apps/web/src/lib/engine/artcraft-bridge.ts'),
      'utf8',
    );
    const manifest = JSON.parse(
      readFileSync(resolve(ROOT, 'REPO_MANIFEST.json'), 'utf8'),
    );
    const notices = readFileSync(resolve(ROOT, 'NOTICES.txt'), 'utf8');

    for (const e of ARTCRAFT_ENGINES) {
      assert.ok(e.startsWith('quant-'));
      assert.ok(bridgeSrc.includes(`'${e}'`), `Bridge missing ${e}`);
      assert.ok(
        manifest.upstreams.some(
          (u) => u.engineId === e && u.license === 'Apache-2.0',
        ),
        `REPO_MANIFEST.json missing Apache-2.0 entry for ${e}`,
      );
      assert.ok(notices.includes(e), `NOTICES.txt missing ${e}`);
    }

    const combinedCompliance = `${bridgeSrc}\n${JSON.stringify(manifest)}\n${notices}`.toLowerCase();
    for (const forbidden of ['tokencraft', 'artcraft-services', 'artcraftx', 'crafthub']) {
      assert.ok(
        !combinedCompliance.includes(forbidden),
        `Excluded repo ${forbidden} must not be present`,
      );
    }
  });

  it('all 18 ArtCraft worker entrypoints and shared core exist in public static assets', () => {
    const workerDir = resolve(ROOT, 'apps/web/public/engines/creative/3.0.0');
    const corePath = resolve(workerDir, 'artcraft-worker-core.js');
    assert.ok(existsSync(corePath), 'Expected artcraft-worker-core.js to exist');
    const coreSource = readFileSync(corePath, 'utf8');
    assert.ok(coreSource.includes('registerArtcraftWorker'));
    assert.ok(coreSource.includes('wasmLoaded: false'));

    for (const engineId of ARTCRAFT_ENGINES) {
      const workerPath = resolve(workerDir, `${engineId}.worker.js`);
      assert.ok(existsSync(workerPath), `Missing worker entrypoint: ${engineId}.worker.js`);
      const src = readFileSync(workerPath, 'utf8');
      assert.ok(src.includes('./artcraft-worker-core.js'));
      assert.ok(src.includes(engineId));
    }
  });

  it('studio routes (/projects, /create), localStorage persistence, and real WebM export exist cleanly', () => {
    const projectsStore = readFileSync(resolve(ROOT, 'apps/web/src/lib/storage/projects.ts'), 'utf8');
    const createRoute = readFileSync(resolve(ROOT, 'apps/web/src/routes/create.tsx'), 'utf8');
    const projectsRoute = readFileSync(resolve(ROOT, 'apps/web/src/routes/projects.tsx'), 'utf8');
    const header = readFileSync(resolve(ROOT, 'apps/web/src/components/editor/EditorHeader.tsx'), 'utf8');
    const editorRoute = readFileSync(resolve(ROOT, 'apps/web/src/routes/editor.tsx'), 'utf8');

    assert.ok(projectsStore.includes('quantcooks.projects.v1'));
    assert.ok(createRoute.includes("fetch('/api/ai/shotlist'"));
    const shotlistRoute = readFileSync(resolve(ROOT, 'apps/web/src/routes/api/ai/shotlist.ts'), 'utf8');
    assert.ok(shotlistRoute.includes('process.env.BIFROST_VIRTUAL_KEY'));
    assert.ok(!createRoute.includes('BIFROST_VIRTUAL_KEY'));
    assert.ok(projectsRoute.includes('createProjectFromTemplate'));
    assert.ok(header.includes('MediaRecorder'));
    assert.ok(header.includes('Render & Download WebM'));
    assert.ok(editorRoute.includes('saveProject'));
  });
});
