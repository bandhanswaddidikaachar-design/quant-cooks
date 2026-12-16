import { useEffect, useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Film,
  FolderKanban,
  KeyRound,
  Loader2,
  Music,
  Sparkles,
  Wand2,
} from 'lucide-react'
import { createProjectFromTemplate } from '../lib/storage/projects'
import type { AspectPreset } from '../components/editor/types'
import { QuantIdAuthControl } from '../components/auth/QuantIdAuthControl'

export const Route = createFileRoute('/create')({
  component: AiCreateStudio,
})

type StudioMode = 'video' | 'image' | 'audio'

interface StylePreset {
  id: string
  label: string
  mode: StudioMode
  promptHint: string
  accent: string
}

const STYLE_PRESETS: readonly StylePreset[] = [
  {
    id: 'cinematic-film',
    label: 'Cinematic Film',
    mode: 'video',
    promptHint: '35mm anamorphic golden hour cityscape, slow dolly push, shallow depth of field',
    accent: '#FF6B35',
  },
  {
    id: 'product-ad',
    label: 'Product Commercial',
    mode: 'video',
    promptHint: 'Matte obsidian monolith product reveal on studio sweep, crisp rim lighting, 60fps',
    accent: '#1D9BF0',
  },
  {
    id: 'neon-motion',
    label: 'Neon Motion',
    mode: 'video',
    promptHint: 'High-contrast kinetic typography opener with orange light trails on pure black canvas',
    accent: '#A855F7',
  },
  {
    id: 'anime-cut',
    label: 'Anime Cut',
    mode: 'image',
    promptHint: 'Detailed cel-shaded rooftop observatory at dusk, dramatic warm horizon rim light',
    accent: '#F59E0B',
  },
  {
    id: 'voiceover-narrator',
    label: 'Documentary Voice',
    mode: 'audio',
    promptHint: 'Warm close-mic narrator script pacing a 10-second technology launch cold open',
    accent: '#00BA7C',
  },
  {
    id: 'lofi-bed',
    label: 'Ambient Soundbed',
    mode: 'audio',
    promptHint: 'Subtle analog synth pad and crisp acoustic percussion bed at 96 BPM (-16 LUFS)',
    accent: '#1D9BF0',
  },
]

const SESSION_KEY_STORAGE = 'quantcooks.quanty_v1_key'

function AiCreateStudio() {
  const navigate = useNavigate()
  const [mode, setMode] = useState<StudioMode>('video')
  const [selectedPreset, setSelectedPreset] = useState<string>('cinematic-film')
  const [prompt, setPrompt] = useState(STYLE_PRESETS[0]!.promptHint)
  const [aspect, setAspect] = useState<AspectPreset>('16:9')
  const [durationSec, setDurationSec] = useState<5 | 10 | 15>(10)
  const [apiKey, setApiKey] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [resultText, setResultText] = useState<string | null>(null)

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(SESSION_KEY_STORAGE)
      if (saved) setApiKey(saved)
    } catch {
      // Ignore storage access restrictions.
    }
  }, [])

  const onSaveKey = (val: string) => {
    setApiKey(val)
    try {
      if (val.trim()) window.sessionStorage.setItem(SESSION_KEY_STORAGE, val.trim())
      else window.sessionStorage.removeItem(SESSION_KEY_STORAGE)
    } catch {
      // Ignore storage restrictions.
    }
  }

  const pickPreset = (preset: StylePreset) => {
    setSelectedPreset(preset.id)
    setMode(preset.mode)
    setPrompt(preset.promptHint)
  }

  const runQuantySynthesis = async () => {
    const trimmedKey = apiKey.trim()
    if (!trimmedKey) {
      setError('Enter your Quanty /v1 API key (from ai.quantrinity.in) to run live synthesis, or launch a timeline project below.')
      return
    }
    if (!prompt.trim()) {
      setError('Describe the scene, shot, or audio direction first.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      const presetName = STYLE_PRESETS.find((p) => p.id === selectedPreset)?.label ?? 'Studio Cut'
      const res = await fetch('https://ai.quantrinity.in/v1/chat/completions', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${trimmedKey}`,
        },
        body: JSON.stringify({
          model: 'quanty-pro',
          max_tokens: 450,
          messages: [
            {
              role: 'system',
              content:
                'You are QuantCooks Studio Director. Return a concise beat-by-beat production shotlist, color LUT direction, and 1-sentence opening kinetic caption tailored to the requested mode, aspect ratio, and duration.',
            },
            {
              role: 'user',
              content: `Mode: ${mode} | Preset: ${presetName} | Aspect: ${aspect} | Duration: ${durationSec}s\nDirection: ${prompt.trim()}`,
            },
          ],
        }),
      })
      if (!res.ok) {
        const text = await res.text().catch(() => '')
        throw new Error(`Quanty /v1 returned HTTP ${res.status}${text ? `: ${text.slice(0, 140)}` : ''}`)
      }
      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>
      }
      const content = data.choices?.[0]?.message?.content?.trim()
      if (!content) {
        throw new Error('Quanty /v1 returned an empty completion.')
      }
      setResultText(content)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach https://ai.quantrinity.in/v1')
    } finally {
      setBusy(false)
    }
  }

  const openInEditor = () => {
    const presetObj = STYLE_PRESETS.find((p) => p.id === selectedPreset)
    const templateId = aspect === '9:16' ? 'shorts' : 'cinema'
    const caption = prompt.trim().slice(0, 80) || 'QuantCooks AI Studio Cut'
    const record = createProjectFromTemplate(templateId, `${presetObj?.label ?? 'AI Studio'} (${aspect})`, {
      aspect,
      durationSeconds: durationSec,
      captionText: caption,
      styleLabel: presetObj?.label,
      mode,
    })
    void navigate({
      to: '/editor',
      search: { project: record.id } as any,
    })
  }

  return (
    <div className="min-h-screen bg-[#000000] text-[#EFF3F4] flex flex-col">
      <header className="sticky top-0 z-30 border-b border-[#2F3336] bg-[#000000]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/"
              aria-label="Back to QuantCooks Home"
              className="flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-[#2F3336] bg-[#16181C] text-[#EFF3F4] hover:border-[#FF6B35]/60 sm:h-9 sm:min-h-0 sm:w-9 sm:min-w-0"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#FF6B35] shrink-0" />
                <h1 className="truncate text-sm sm:text-base font-bold tracking-tight">
                  <span className="sm:hidden">AI Studio</span>
                  <span className="hidden sm:inline">QuantCooks AI Studio</span>
                </h1>
              </div>
              <p className="hidden sm:block text-[11px] font-mono text-[#71767B]">
                Routed exclusively via https://ai.quantrinity.in/v1 · Zero client secrets
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <QuantIdAuthControl />
            <Link
              to="/projects"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#2F3336] bg-[#16181C] px-3.5 text-xs font-medium text-[#EFF3F4] hover:border-[#3E4247] sm:min-h-9"
            >
              <FolderKanban className="h-3.5 w-3.5 text-[#1D9BF0]" />
              <span>Projects</span>
            </Link>
            <Link
              to="/editor"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#FF6B35] px-4 text-xs font-semibold text-white hover:bg-[#ff7b4b] sm:min-h-9"
            >
              <span>Editor</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="space-y-6 lg:col-span-7">
            <div className="rounded-2xl border border-[#2F3336] bg-[#16181C] p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-xs uppercase tracking-wider text-[#FF6B35]">
                  1. Generation Mode
                </span>
                <div className="inline-flex rounded-xl border border-[#2F3336] bg-[#0B0D0E] p-1">
                  {([
                    ['video', 'Video', Film],
                    ['image', 'Image', Sparkles],
                    ['audio', 'Audio', Music],
                  ] as const).map(([id, label, Icon]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setMode(id)}
                      className={`inline-flex min-h-11 sm:min-h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                        mode === id
                          ? 'bg-[#FF6B35] text-white'
                          : 'text-[#71767B] hover:text-[#EFF3F4]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {STYLE_PRESETS.map((preset) => {
                  const active = selectedPreset === preset.id
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => pickPreset(preset)}
                      className={`min-h-14 rounded-xl border p-3 text-left transition-colors ${
                        active
                          ? 'border-[#FF6B35] bg-[#FF6B35]/10'
                          : 'border-[#2F3336] bg-[#0B0D0E] hover:border-[#3E4247]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#EFF3F4]">{preset.label}</span>
                        <span className="font-mono text-[10px] uppercase text-[#71767B]">{preset.mode}</span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-[11px] text-[#71767B]">{preset.promptHint}</p>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-[#2F3336] bg-[#16181C] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-wider text-[#1D9BF0]">
                  2. Creative Direction &amp; Geometry
                </span>
                <span className="font-mono text-[11px] text-[#71767B]">
                  {aspect} · {durationSec}s
                </span>
              </div>

              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={4}
                aria-label="Generation prompt"
                placeholder="Describe lighting, camera motion, pacing, or caption hook..."
                className="w-full rounded-xl border border-[#2F3336] bg-[#0B0D0E] p-3 text-sm text-[#EFF3F4] outline-none focus:border-[#FF6B35]"
              />

              <div className="flex flex-wrap items-center gap-4">
                <div className="space-y-1.5">
                  <span className="block font-mono text-[10px] uppercase text-[#71767B]">Aspect Ratio</span>
                  <div className="flex gap-1.5">
                    {(['16:9', '9:16', '1:1'] as const).map((ratio) => (
                      <button
                        key={ratio}
                        type="button"
                        onClick={() => setAspect(ratio)}
                        className={`min-h-11 sm:min-h-8 rounded-lg border px-3 font-mono text-xs font-semibold ${
                          aspect === ratio
                            ? 'border-[#1D9BF0] bg-[#1D9BF0]/15 text-[#EFF3F4]'
                            : 'border-[#2F3336] bg-[#0B0D0E] text-[#71767B] hover:text-[#EFF3F4]'
                        }`}
                      >
                        {ratio}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="block font-mono text-[10px] uppercase text-[#71767B]">Target Duration</span>
                  <div className="flex gap-1.5">
                    {([5, 10, 15] as const).map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => setDurationSec(sec)}
                        className={`min-h-11 sm:min-h-8 rounded-lg border px-3 font-mono text-xs font-semibold ${
                          durationSec === sec
                            ? 'border-[#00BA7C] bg-[#00BA7C]/15 text-[#EFF3F4]'
                            : 'border-[#2F3336] bg-[#0B0D0E] text-[#71767B] hover:text-[#EFF3F4]'
                        }`}
                      >
                        {sec}s
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-[#2F3336] bg-[#16181C] p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs uppercase tracking-wider text-[#00BA7C]">
                  3. Quanty /v1 Direct Synthesis
                </span>
                <a
                  href="https://ai.quantrinity.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1D9BF0] hover:underline"
                >
                  <span>Get Key</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <label className="block space-y-1.5">
                <span className="flex items-center gap-1.5 text-xs text-[#71767B]">
                  <KeyRound className="h-3.5 w-3.5" />
                  <span>Quanty API Key (sessionStorage only)</span>
                </span>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => onSaveKey(e.target.value)}
                  placeholder="qk_live_..."
                  autoComplete="off"
                  className="w-full min-h-11 rounded-xl border border-[#2F3336] bg-[#0B0D0E] px-3 text-xs font-mono text-[#EFF3F4] outline-none focus:border-[#FF6B35]"
                />
              </label>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#F91880]/40 bg-[#F91880]/10 p-3 text-xs text-[#EFF3F4]"
                >
                  {error}
                </div>
              )}

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void runQuantySynthesis()}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#2F3336] bg-[#202327] px-4 text-xs font-semibold text-[#EFF3F4] hover:border-[#1D9BF0] disabled:opacity-50"
                >
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4 text-[#FF6B35]" />}
                  <span>{busy ? 'Contacting https://ai.quantrinity.in/v1...' : 'Generate Shot Plan via Quanty /v1'}</span>
                </button>

                <button
                  type="button"
                  onClick={openInEditor}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#FF6B35] px-4 text-xs font-semibold text-white hover:bg-[#ff7b4b]"
                >
                  <Film className="h-4 w-4" />
                  <span>Create Project &amp; Open in Timeline Editor</span>
                </button>
              </div>

              {resultText ? (
                <div className="rounded-xl border border-[#00BA7C]/40 bg-[#0B0D0E] p-4">
                  <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-[#00BA7C]">
                    Live Quanty /v1 Production Sheet
                  </div>
                  <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#EFF3F4]">
                    {resultText}
                  </pre>
                </div>
              ) : (
                <div className="rounded-xl border border-[#2F3336] bg-[#0B0D0E] p-4 text-xs text-[#71767B] leading-relaxed">
                  Paste a <code className="text-[#EFF3F4]">qk_live_...</code> key from{' '}
                  <a
                    href="https://ai.quantrinity.in"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#1D9BF0] underline"
                  >
                    ai.quantrinity.in
                  </a>{' '}
                  to synthesize live shotlists via Quanty Pro, or click{' '}
                  <strong className="text-[#EFF3F4]">Create Project &amp; Open in Timeline Editor</strong> right now to pre-populate tracks, captions, and WebM canvas rendering.
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
