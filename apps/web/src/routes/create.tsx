import { requireSignIn } from '../lib/auth/gate'
import { useState, type ReactNode } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import {
  ArrowLeft,
  ArrowRight,
  Film,
  FolderKanban,
  Loader2,
  Music,
  Sparkles,
  Wand2,
} from 'lucide-react'
import { createProjectFromTemplate } from '../lib/storage/projects'
import type { AspectPreset } from '../components/editor/types'
import { QuantIdAuthControl } from '../components/auth/QuantIdAuthControl'

export const Route = createFileRoute('/create')({
  beforeLoad: ({ location }) => requireSignIn(location.href),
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

type ShotlistBlock =
  | { kind: 'heading'; level: number; text: string }
  | { kind: 'list'; ordered: boolean; items: string[] }
  | { kind: 'paragraph'; text: string }

function renderInlineMarkdown(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = []
  const pattern = /(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`)/g
  let lastIndex = 0
  let idx = 0
  let match: RegExpExecArray | null
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index))
    }
    const token = match[0]
    if (token.startsWith('`')) {
      nodes.push(
        <code
          key={`${keyPrefix}-c${idx}`}
          className="rounded bg-[#16181C] px-1 py-0.5 font-mono text-[11px] text-[#FF6B35]"
        >
          {token.slice(1, -1)}
        </code>,
      )
    } else {
      nodes.push(
        <strong key={`${keyPrefix}-b${idx}`} className="font-semibold text-[#EFF3F4]">
          {token.slice(2, -2)}
        </strong>,
      )
    }
    lastIndex = pattern.lastIndex
    idx += 1
  }
  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex))
  }
  return nodes
}

function parseShotlistMarkdown(source: string): ShotlistBlock[] {
  const lines = source.replace(/\r\n?/g, '\n').split('\n')
  const blocks: ShotlistBlock[] = []
  let currentList: { kind: 'list'; ordered: boolean; items: string[] } | null = null
  let paragraph: string[] = []

  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push({ kind: 'paragraph', text: paragraph.join(' ') })
      paragraph = []
    }
  }
  const flushList = () => {
    if (currentList) {
      blocks.push(currentList)
      currentList = null
    }
  }

  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line) {
      flushParagraph()
      flushList()
      continue
    }

    const heading = /^(#{1,6})\s+(.*)$/.exec(line)
    if (heading) {
      flushParagraph()
      flushList()
      blocks.push({ kind: 'heading', level: heading[1]!.length, text: heading[2]!.trim() })
      continue
    }

    const entireLineBold = /^\*\*(.+)\*\*:?$/.exec(line)
    if (entireLineBold) {
      flushParagraph()
      flushList()
      blocks.push({ kind: 'heading', level: 3, text: entireLineBold[1]!.trim() })
      continue
    }

    const bullet = /^[-*•]\s+(.*)$/.exec(line)
    if (bullet) {
      flushParagraph()
      if (!currentList || currentList.ordered) flushList()
      if (!currentList) currentList = { kind: 'list', ordered: false, items: [] }
      currentList.items.push(bullet[1]!.trim())
      continue
    }

    const numbered = /^\d+[.)]\s+(.*)$/.exec(line)
    if (numbered) {
      flushParagraph()
      if (!currentList || !currentList.ordered) flushList()
      if (!currentList) currentList = { kind: 'list', ordered: true, items: [] }
      currentList.items.push(numbered[1]!.trim())
      continue
    }

    flushList()
    paragraph.push(line)
  }

  flushParagraph()
  flushList()
  return blocks
}

function ShotlistMarkdown({ source }: { source: string }) {
  const blocks = parseShotlistMarkdown(source)
  return (
    <div className="space-y-3">
      {blocks.map((block, blockIdx) => {
        if (block.kind === 'heading') {
          const sizeClass =
            block.level <= 2
              ? 'text-sm sm:text-base font-bold text-[#EFF3F4]'
              : 'text-xs sm:text-[13px] font-semibold text-[#00BA7C]'
          return (
            <h3
              key={`h-${blockIdx}`}
              className={`${sizeClass} font-heading tracking-tight ${blockIdx === 0 ? '' : 'pt-2 border-t border-[#2F3336]/50'}`}
            >
              {renderInlineMarkdown(block.text, `h-${blockIdx}`)}
            </h3>
          )
        }
        if (block.kind === 'list') {
          const ListTag = block.ordered ? 'ol' : 'ul'
          return (
            <ListTag key={`l-${blockIdx}`} className="space-y-1.5">
              {block.items.map((item, itemIdx) => (
                <li
                  key={`li-${blockIdx}-${itemIdx}`}
                  className="flex items-start gap-2 text-xs leading-relaxed text-[#D6DBDF]"
                >
                  {block.ordered ? (
                    <span className="mt-0.5 shrink-0 font-mono text-[10px] text-[#00BA7C]">
                      {itemIdx + 1}.
                    </span>
                  ) : (
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF6B35]"
                    />
                  )}
                  <span className="min-w-0 flex-1">
                    {renderInlineMarkdown(item, `li-${blockIdx}-${itemIdx}`)}
                  </span>
                </li>
              ))}
            </ListTag>
          )
        }
        return (
          <p key={`p-${blockIdx}`} className="text-xs leading-relaxed text-[#D6DBDF]">
            {renderInlineMarkdown(block.text, `p-${blockIdx}`)}
          </p>
        )
      })}
    </div>
  )
}

function AiCreateStudio() {
  const navigate = useNavigate()
  const [mode, setMode] = useState<StudioMode>('video')
  const [selectedPreset, setSelectedPreset] = useState<string>('cinematic-film')
  const [prompt, setPrompt] = useState(STYLE_PRESETS[0]!.promptHint)
  const [aspect, setAspect] = useState<AspectPreset>('16:9')
  const [durationSec, setDurationSec] = useState<5 | 10 | 15>(10)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [resultText, setResultText] = useState<string | null>(null)

  const pickPreset = (preset: StylePreset) => {
    setSelectedPreset(preset.id)
    setMode(preset.mode)
    setPrompt(preset.promptHint)
  }

  const runQuantySynthesis = async () => {
    if (!prompt.trim()) {
      setError('Describe the scene, shot, or audio direction first.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      const presetName = STYLE_PRESETS.find((p) => p.id === selectedPreset)?.label ?? 'Studio Cut'
      const res = await fetch('/api/ai/shotlist', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          mode,
          presetName,
          aspect,
          durationSec,
          prompt: prompt.trim(),
          tier: mode === 'audio' ? 'quant-crust' : 'quant-mantle',
        }),
      })
      if (!res.ok) {
        const payload = (await res.json().catch(() => null)) as { error?: string } | null
        throw new Error(payload?.error || `Synthesis proxy returned HTTP ${res.status}`)
      }
      const data = (await res.json()) as { content?: string }
      const content = data.content?.trim()
      if (!content) {
        throw new Error('Synthesis proxy returned an empty completion.')
      }
      setResultText(content)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach the synthesis service')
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
              className="flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-[#2F3336] bg-[#16181C] text-[#EFF3F4] hover:border-[#FF6B35]/60"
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
                Routed via Bifrost gateway (quant-crust / quant-mantle / quant-core) · Zero client secrets
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <QuantIdAuthControl />
            <Link
              to="/projects"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#2F3336] bg-[#16181C] px-3.5 text-xs font-medium text-[#EFF3F4] hover:border-[#3E4247]"
            >
              <FolderKanban className="h-3.5 w-3.5 text-[#1D9BF0]" />
              <span>Projects</span>
            </Link>
            <Link
              to="/editor"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#FF6B35] px-4 text-xs font-semibold text-white hover:bg-[#ff7b4b]"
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
                      className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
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
                        className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border px-3 font-mono text-xs font-semibold ${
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
                        className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border px-3 font-mono text-xs font-semibold ${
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
                  3. Quanty Synthesis (Bifrost)
                </span>
              </div>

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
                  <span>{busy ? 'Contacting Bifrost gateway...' : 'Generate Shot Plan via Quanty'}</span>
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
                    Live Quanty Production Sheet
                  </div>
                  <ShotlistMarkdown source={resultText} />
                </div>
              ) : (
                <div className="rounded-xl border border-[#2F3336] bg-[#0B0D0E] p-4 text-xs text-[#71767B] leading-relaxed">
                  Generate a live shotlist through the server-side Bifrost proxy (masked tiers quant-crust, quant-mantle, quant-core; legacy aliases are mapped server-side), or click{' '}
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
