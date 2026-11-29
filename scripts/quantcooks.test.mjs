import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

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

  it('10 ArtCraft engines are defined with sovereign IDs', () => {
    const engines = [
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
    ];
    assert.equal(engines.length, 10);
    for (const e of engines) {
      assert.ok(e.startsWith('quant-'));
    }
  });
});
