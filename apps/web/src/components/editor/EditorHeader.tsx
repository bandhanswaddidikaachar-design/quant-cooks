import { useCallback, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ArrowLeft,
  Check,
  Cloud,
  CloudOff,
  Redo2,
  Undo2,
  Upload,
  X,
} from 'lucide-react'
import { quantStudioClient } from '../../lib/platform/client'
import {
  EXPORT_PRESETS,
  type ExportPlan,
  type ExportPreset,
  type AspectPreset,
} from './types'

export interface EditorHeaderProps {
  projectTitle: string
  onProjectTitleChange: (title: string) => void
  fps: number
  aspect: AspectPreset
  canUndo: boolean
  canRedo: boolean
  totalFrames: number
  onUndo: () => void
  onRedo: () => void
}

function estimateBytes(preset: ExportPreset, frames: number, fps: number): number {
  const bitrate = preset === 'prores-422' ? 1_200_000 : preset === 'youtube-4k' ? 260_000 : 85_000
  const seconds = Math.max(1, frames / Math.max(1, fps))
  return Math.round((bitrate * seconds) / 8)
}

function formatBytes(bytes: number): string {
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(2)} GB`
  if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(1)} MB`
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

export function EditorHeader({
  projectTitle,
  onProjectTitleChange,
  fps,
  aspect,
  canUndo,
  canRedo,
  totalFrames,
  onUndo,
  onRedo,
}: EditorHeaderProps) {
  const [exportOpen, setExportOpen] = useState(false)
  const [selected, setSelected] = useState<ExportPreset>('youtube-4k')
  const [plan, setPlan] = useState<ExportPlan | null>(null)
  const [studioOnline, setStudioOnline] = useState<boolean | null>(null)
  const [busy, setBusy] = useState(false)

  const preset = EXPORT_PRESETS.find((entry) => entry.id === selected) ?? EXPORT_PRESETS[0]!

  const openExport = useCallback(() => {
    setPlan(null)
    setExportOpen(true)
    quantStudioClient
      .getEngineLaunchPlan('quant-film')
      .then(() => setStudioOnline(true))
      .catch(() => setStudioOnline(false))
  }, [])

  const runExportPlan = useCallback(async () => {
    setBusy(true)
    const localEstimate: ExportPlan = {
      preset: selected,
      width: preset.aspect === '9:16' ? 1080 : 3840,
      height: preset.aspect === '9:16' ? 1920 : 2160,
      fps,
      videoCodec: preset.videoCodec,
      audioCodec: preset.audioCodec,
      estimatedBytes: estimateBytes(selected, totalFrames, fps),
    }
    try {
      const remote = await quantStudioClient.planExport('local-draft', {
        videoCodec: preset.videoCodec === 'prores' ? 'openh264' : preset.videoCodec,
        audioCodec: preset.audioCodec === 'aac' ? 'aac-fdk-free' : preset.audioCodec,
        width: localEstimate.width,
        height: localEstimate.height,
        fps,
      })
      const accepted = (remote as { accepted?: boolean }).accepted
      setStudioOnline(accepted !== false)
      setPlan(localEstimate)
    } catch {
      setStudioOnline(false)
      setPlan(localEstimate)
    } finally {
      setBusy(false)
    }
  }, [fps, preset, selected, totalFrames])

  return (
    <header className="flex h-12 shrink-0 items-center gap-3 border-b border-[#2F3336] bg-[#000000] px-3">
      <Link
        to="/"
        aria-label="Back to landing page"
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#71767B] transition-colors hover:bg-[#16181C] hover:text-[#EFF3F4]"
      >
        <ArrowLeft className="h-4 w-4" />
      </Link>

      <div className="flex items-center gap-2">
        <svg viewBox="0 0 28 28" className="h-6 w-6" aria-hidden="true">
          <defs>
            <linearGradient id="hdrFlame" x1="6" y1="2" x2="22" y2="26" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFA07A" />
              <stop offset="40%" stopColor="#FF6B35" />
              <stop offset="100%" stopColor="#D9381E" />
            </linearGradient>
          </defs>
          <path
            d="M14 2.5C14 2.5 17.5 7.5 17.5 11C17.5 12.3 17 13.5 16.2 14.4C18.8 14 21.5 16.2 21.5 19C21.5 22.8 18.2 25.5 14 25.5C9.8 25.5 6.5 22.8 6.5 19C6.5 15 9.7 11.5 11.4 8.7C12.5 6.9 14 4.8 14 2.5Z"
            fill="url(#hdrFlame)"
          />
        </svg>
        <span className="text-[11px] font-semibold tracking-[0.14em] text-[#FF6B35] uppercase">
          QuantCooks
        </span>
      </div>

      <div className="h-4 w-px bg-[#2F3336]" />

      <input
        value={projectTitle}
        onChange={(event) => onProjectTitleChange(event.target.value)}
        aria-label="Project title"
        spellCheck={false}
        className="w-48 min-w-0 rounded-md bg-transparent px-2 py-1 text-[13px] font-medium text-[#EFF3F4] outline-none focus:bg-[#16181C] focus:ring-1 focus:ring-[#FF6B35]/40"
      />

      <span className="shrink-0 rounded-full border border-[#2F3336] bg-[#16181C] px-2 py-0.5 font-mono text-[10px] tracking-wide text-[#71767B]">
        {aspect} · {fps}fps
      </span>

      <div className="ml-auto flex items-center gap-1.5">
        {studioOnline !== null && (
          <span
            className={`hidden items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] md:flex ${
              studioOnline
                ? 'border-[#00BA7C]/30 bg-[#00BA7C]/10 text-[#00BA7C]'
                : 'border-[#F91880]/30 bg-[#F91880]/10 text-[#F91880]'
            }`}
          >
            {studioOnline ? <Cloud className="h-3 w-3" /> : <CloudOff className="h-3 w-3" />}
            Studio
          </span>
        )}

        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          aria-label="Undo"
          title="Undo (Ctrl+Z)"
          className="flex h-7 w-7 items-center justify-center rounded-md text-[#71767B] transition-colors hover:bg-[#16181C] hover:text-[#EFF3F4] disabled:opacity-35"
        >
          <Undo2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          aria-label="Redo"
          title="Redo (Ctrl+Y)"
          className="flex h-7 w-7 items-center justify-center rounded-md text-[#71767B] transition-colors hover:bg-[#16181C] hover:text-[#EFF3F4] disabled:opacity-35"
        >
          <Redo2 className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={openExport}
          className="flex h-7 items-center gap-1.5 rounded-md bg-[#FF6B35] px-3 text-[11px] font-semibold text-white transition-colors hover:bg-[#FF8254]"
        >
          <Upload className="h-3.5 w-3.5" />
          Export Video
        </button>
      </div>

      {exportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-lg rounded-xl border border-[#2F3336] bg-[#16181C] p-5">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h2 className="text-sm font-semibold text-[#EFF3F4]">Export Video</h2>
                <p className="mt-0.5 text-[11px] text-[#71767B]">
                  LGPL-only encoder chain · hardware WebCodecs when available
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExportOpen(false)}
                aria-label="Close export dialog"
                className="flex h-7 w-7 items-center justify-center rounded-md text-[#71767B] hover:bg-[#202327] hover:text-[#EFF3F4]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              {EXPORT_PRESETS.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => {
                    setSelected(entry.id)
                    setPlan(null)
                  }}
                  className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left transition-colors ${
                    selected === entry.id
                      ? 'border-[#FF6B35]/60 bg-[#FF6B35]/10'
                      : 'border-[#2F3336] bg-[#202327]/40 hover:border-[#3E4247]'
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                      selected === entry.id
                        ? 'border-[#FF6B35] bg-[#FF6B35]'
                        : 'border-[#3E4247]'
                    }`}
                  >
                    {selected === entry.id && <Check className="h-2.5 w-2.5 text-white" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[12px] font-medium text-[#EFF3F4]">
                      {entry.title}
                    </span>
                    <span className="block truncate font-mono text-[10px] text-[#71767B]">
                      {entry.subtitle}
                    </span>
                  </span>
                </button>
              ))}
            </div>

            {plan && (
              <div className="mt-3 rounded-lg border border-[#2F3336] bg-[#000000] p-3 font-mono text-[10px] text-[#71767B]">
                <div className="text-[#00BA7C]">
                  Plan accepted · {plan.width}x{plan.height} · {plan.fps}fps
                </div>
                <div className="mt-1">
                  {plan.videoCodec} + {plan.audioCodec} · est. {formatBytes(plan.estimatedBytes)}
                </div>
                <div className="mt-1">
                  {studioOnline ? 'QuantStudio render worker online' : 'Local WASM render fallback'}
                </div>
              </div>
            )}

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setExportOpen(false)}
                className="h-7 rounded-md border border-[#2F3336] px-3 text-[11px] font-medium text-[#EFF3F4] hover:bg-[#202327]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void runExportPlan()}
                disabled={busy}
                className="h-7 rounded-md bg-[#FF6B35] px-3 text-[11px] font-semibold text-white hover:bg-[#FF8254] disabled:opacity-50"
              >
                {busy ? 'Planning...' : plan ? 'Queue Render' : 'Plan Export'}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
