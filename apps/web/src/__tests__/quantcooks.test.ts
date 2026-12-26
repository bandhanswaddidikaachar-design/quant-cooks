import { describe, expect, it, vi } from 'vitest'
import {
  ARTCRAFT_ATTACHMENT_SPECS,
  artcraftBridge,
} from '../lib/engine/artcraft-bridge'
import { quantStudioClient } from '../lib/platform/client'
import {
  TICKS_PER_SECOND,
  formatTimecode,
  framesToTicks,
  secondsToFrames,
  ticksToFrames,
} from '../components/editor/types'

describe('QuantCooks Creative Platform', () => {
  it('registers all 18 sovereign ArtCraft engines', () => {
    const expected = [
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
    ]

    expect(Object.keys(ARTCRAFT_ATTACHMENT_SPECS).length).toBe(18)
    for (const id of expected) {
      expect(ARTCRAFT_ATTACHMENT_SPECS[id]).toBeDefined()
      expect(ARTCRAFT_ATTACHMENT_SPECS[id]?.engineId).toBe(id)
      expect(ARTCRAFT_ATTACHMENT_SPECS[id]?.memoryLimitMb).toBeGreaterThanOrEqual(128)
    }
  })

  it('artcraftBridge honestly reports UNAVAILABLE when WASM workers are absent', async () => {
    const statuses = await artcraftBridge.attachAllEngines()
    expect(statuses.length).toBe(18)
    expect(statuses.every((attached) => attached === false)).toBe(true)

    const res = await artcraftBridge.sendCommand('quant-film', 'apply-lut', {
      lut: 'aces-cc',
    })
    expect(res.status).toBe('UNAVAILABLE')
    expect(res.engineId).toBe('quant-film')
    expect(res.error).toContain('unavailable')
  })

  it('verifies 120,000-ticks/sec MediaTime integer math', () => {
    expect(TICKS_PER_SECOND).toBe(120_000)

    // At 30fps: 1 frame = 4,000 ticks exactly
    expect(framesToTicks(1, 30)).toBe(4_000)
    expect(framesToTicks(30, 30)).toBe(120_000)
    expect(ticksToFrames(120_000, 30)).toBe(30)

    // At 24fps: 1 frame = 5,000 ticks exactly
    expect(framesToTicks(1, 24)).toBe(5_000)
    expect(framesToTicks(24, 24)).toBe(120_000)

    // At 60fps: 1 frame = 2,000 ticks exactly
    expect(framesToTicks(1, 60)).toBe(2_000)

    // Timecode formatting
    expect(formatTimecode(0, 30)).toBe('00:00:00:00')
    expect(formatTimecode(30, 30)).toBe('00:00:01:00')
    expect(formatTimecode(1800, 30)).toBe('00:01:00:00')
    expect(formatTimecode(108_000, 30)).toBe('01:00:00:00')

    // Seconds to frames
    expect(secondsToFrames(5, 30)).toBe(150)
  })

  it('quantStudioClient normalizes URL and plans export', async () => {
    const base = quantStudioClient.getBaseUrl()
    expect(base).toBe('http://localhost:4260')

    // No QuantStudio service runs in tests: check the request the client sends.
    const fetchStub = vi.fn(async () => Response.json({ accepted: true, engineId: 'quant-film' }))
    vi.stubGlobal('fetch', fetchStub)

    const plan = await quantStudioClient.planExport('proj-1', {
      videoCodec: 'vp9',
      audioCodec: 'opus',
      width: 3840,
      height: 2160,
      fps: 30,
    })
    expect(plan.accepted).toBe(true)
    expect(plan.engineId).toBe('quant-film')
    expect(fetchStub).toHaveBeenCalledWith(
      'http://localhost:4260/v1/timelines/proj-1/export-plan',
      expect.objectContaining({ method: 'POST', body: expect.stringContaining('"videoCodec":"vp9"') }),
    )
    vi.unstubAllGlobals()
  })
})
