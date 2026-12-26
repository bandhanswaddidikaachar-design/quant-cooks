import { createFileRoute } from '@tanstack/react-router'
import { readSessionCookie, verifyIdToken } from '../../../lib/auth/id-token'

const DEFAULT_BIFROST_BASE = 'http://127.0.0.1:8080/v1'

const TIER_ALIASES: Record<string, string> = {
  crust: 'quant-crust',
  'quant-crust': 'quant-crust',
  mantle: 'quant-mantle',
  'quant-mantle': 'quant-mantle',
  core: 'quant-core',
  'quant-core': 'quant-core',
  'quanty-fast': 'quant-crust',
  'quanty-open': 'quant-mantle',
  'quanty-pro': 'quant-core',
  'quanty-think': 'quant-core',
  'quanty-code': 'quant-core',
}

function resolveTier(input: unknown): string | null {
  if (typeof input !== 'string') return 'quant-mantle'
  const key = input.trim().toLowerCase()
  if (!key) return 'quant-mantle'
  return TIER_ALIASES[key] ?? null
}

export const Route = createFileRoute('/api/ai/shotlist')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        // This route spends the server's AI key: signed-in users only.
        const token = readSessionCookie(request.headers.get('cookie'))
        if (!token || !(await verifyIdToken(token))) {
          return Response.json({ error: 'Sign in with QuantID to use the AI shot planner.' }, { status: 401 })
        }
        let body: Record<string, unknown>
        try {
          body = (await request.json()) as Record<string, unknown>
        } catch {
          return Response.json({ error: 'Request body must be valid JSON.' }, { status: 400 })
        }

        const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : ''
        if (!prompt) {
          return Response.json({ error: 'A creative direction prompt is required.' }, { status: 400 })
        }
        if (prompt.length > 4000) {
          return Response.json({ error: 'Prompt is too long (max 4000 characters).' }, { status: 400 })
        }

        const model = resolveTier(body.tier ?? body.model)
        if (!model) {
          return Response.json(
            { error: 'Unsupported model tier. Use quant-crust, quant-mantle, or quant-core.' },
            { status: 400 },
          )
        }

        const mode = typeof body.mode === 'string' ? body.mode.slice(0, 32) : 'video'
        const presetName = typeof body.presetName === 'string' ? body.presetName.slice(0, 120) : 'Studio Cut'
        const aspect = typeof body.aspect === 'string' ? body.aspect.slice(0, 16) : '16:9'
        const durationSec = typeof body.durationSec === 'number' && Number.isFinite(body.durationSec)
          ? Math.max(1, Math.min(120, Math.round(body.durationSec)))
          : 10

        const virtualKey = String(process.env.BIFROST_VIRTUAL_KEY || '').trim()
        if (!virtualKey) {
          return Response.json(
            { error: 'Bifrost virtual key is not configured on the server.' },
            { status: 503 },
          )
        }

        const baseUrl = String(process.env.BIFROST_BASE_URL || DEFAULT_BIFROST_BASE).replace(/\/+$/, '')
        let upstream: Response
        try {
          upstream = await fetch(`${baseUrl}/chat/completions`, {
            method: 'POST',
            headers: {
              'content-type': 'application/json',
              accept: 'application/json',
              'x-bf-vk': virtualKey,
              authorization: `Bearer ${virtualKey}`,
            },
            body: JSON.stringify({
              model,
              max_tokens: 450,
              temperature: 0.6,
              messages: [
                {
                  role: 'system',
                  content:
                    'You are QuantCooks Studio Director. Return a concise beat-by-beat production shotlist, color LUT direction, and 1-sentence opening kinetic caption tailored to the requested mode, aspect ratio, and duration.',
                },
                {
                  role: 'user',
                  content: `Mode: ${mode} | Preset: ${presetName} | Aspect: ${aspect} | Duration: ${durationSec}s\nDirection: ${prompt}`,
                },
              ],
            }),
          })
        } catch {
          return Response.json({ error: 'Bifrost gateway is unreachable.' }, { status: 502 })
        }

        if (!upstream.ok) {
          return Response.json(
            { error: `Bifrost returned HTTP ${upstream.status}` },
            { status: 502 },
          )
        }

        const data = (await upstream.json().catch(() => null)) as {
          choices?: Array<{ message?: { content?: string } }>
          model?: string
        } | null
        const content = data?.choices?.[0]?.message?.content?.trim()
        if (!content) {
          return Response.json({ error: 'Bifrost returned an empty completion.' }, { status: 502 })
        }

        return Response.json({ ok: true, content, model: data?.model || model })
      },
    },
  },
})
