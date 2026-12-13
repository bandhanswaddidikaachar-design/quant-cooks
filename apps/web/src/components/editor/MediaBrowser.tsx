import { useCallback, useRef, useState } from 'react'
import {
  Film,
  Image as ImageIcon,
  Music,
  Plus,
  Sparkles,
  Trash2,
  Type,
  Upload,
  Wand2,
} from 'lucide-react'
import { artcraftBridge } from '../../lib/engine/artcraft-bridge'
import { type MediaAsset, type MediaKind } from './types'

type BrowserTab = 'media' | 'effects' | 'titles' | 'audio'

export interface MediaBrowserProps {
  assets: readonly MediaAsset[]
  selectedClipId: string | null
  onImportAsset: (asset: MediaAsset) => void
  onRemoveAsset: (assetId: string) => void
  onAddAssetToTimeline: (asset: MediaAsset) => void
  onApplyEffect: (effectId: string, label: string) => void
  onAddTitle: (preset: string) => void
}

const EFFECT_GROUPS: ReadonlyArray<{
  readonly engineId: string
  readonly effects: ReadonlyArray<{ id: string; label: string }>
}> = [
  {
    engineId: 'quant-light',
    effects: [
      { id: 'aces-lut', label: 'ACES Film LUT' },
      { id: 'rec709-grade', label: 'Rec.709 Grade' },
    ],
  },
  {
    engineId: 'quant-motion',
    effects: [
      { id: 'gaussian-glow', label: 'Gaussian Glow' },
      { id: 'chromatic', label: 'Chromatic Aberration' },
      { id: 'film-grain', label: 'Film Grain' },
      { id: 'speed-ramp', label: 'Speed Ramp' },
      { id: 'vignette', label: 'Vignette' },
      { id: '3d-perspective', label: '3D Perspective' },
    ],
  },
  {
    engineId: 'quant-photo',
    effects: [
      { id: 'denoise', label: 'Denoise' },
      { id: 'heal-brush', label: 'Heal Brush' },
    ],
  },
]

const TITLES: ReadonlyArray<{ id: string; label: string; hint: string }> = [
  { id: 'kinetic-caption', label: 'Kinetic Caption', hint: 'Word-by-word animated subtitles' },
  { id: 'lower-third', label: 'Lower Third', hint: 'Name and role banner' },
  { id: 'bold-hook', label: 'Bold Hook', hint: 'Full-frame opening statement' },
]

const AUDIO_STEMS: ReadonlyArray<{ id: string; label: string }> = [
  { id: 'neon-drift', label: 'Neon Drift' },
  { id: 'obsidian-pulse', label: 'Obsidian Pulse' },
  { id: 'cinematic-rise', label: 'Cinematic Rise' },
  { id: 'lofi-desk', label: 'Lofi Desk' },
  { id: 'whoosh-hit', label: 'Whoosh Hit' },
  { id: 'impact-boom', label: 'Impact Boom' },
]

function kindOf(file: File): MediaKind | null {
  if (file.type.startsWith('video/')) return 'video'
  if (file.type.startsWith('audio/')) return 'audio'
  if (file.type.startsWith('image/')) return 'image'
  return null
}

function probeDuration(kind: MediaKind, url: string): Promise<{ seconds: number; width?: number; height?: number }> {
  return new Promise((resolve) => {
    if (kind === 'image') {
      const img = new Image()
      img.onload = () => resolve({ seconds: 5, width: img.naturalWidth, height: img.naturalHeight })
      img.onerror = () => resolve({ seconds: 5 })
      img.src = url
      return
    }
    const el = document.createElement(kind === 'video' ? 'video' : 'audio')
    el.preload = 'metadata'
    el.onloadedmetadata = () => {
      const duration = Number.isFinite(el.duration) ? el.duration : 5
      const video = el as HTMLVideoElement
      resolve({
        seconds: duration > 0 ? duration : 5,
        width: video.videoWidth || undefined,
        height: video.videoHeight || undefined,
      })
    }
    el.onerror = () => resolve({ seconds: 5 })
    el.src = url
  })
}

function Tabs({
  value,
  onChange,
}: {
  value: BrowserTab
  onChange: (tab: BrowserTab) => void
}) {
  const tabs: ReadonlyArray<{ id: BrowserTab; label: string }> = [
    { id: 'media', label: 'Media' },
    { id: 'effects', label: 'Effects' },
    { id: 'titles', label: 'Titles' },
    { id: 'audio', label: 'Audio' },
  ]
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-0.5 border-b border-[#2F3336] px-2 py-1.5">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
            value === tab.id
              ? 'bg-[#202327] text-[#EFF3F4]'
              : 'text-[#71767B] hover:bg-[#16181C] hover:text-[#EFF3F4]'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}

export function MediaBrowser({
  assets,
  selectedClipId,
  onImportAsset,
  onRemoveAsset,
  onAddAssetToTimeline,
  onApplyEffect,
  onAddTitle,
}: MediaBrowserProps) {
  const [tab, setTab] = useState<BrowserTab>('media')
  const [dragging, setDragging] = useState(false)
  const [importing, setImporting] = useState(false)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      setImporting(true)
      try {
        for (const file of Array.from(files)) {
          const kind = kindOf(file)
          if (!kind) continue
          const url = URL.createObjectURL(file)
          const meta = await probeDuration(kind, url)
          onImportAsset({
            id: `asset-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            name: file.name,
            kind,
            url,
            durationSeconds: meta.seconds,
            width: meta.width,
            height: meta.height,
            bytes: file.size,
          })
        }
      } finally {
        setImporting(false)
      }
    },
    [onImportAsset],
  )

  const applyEffect = useCallback(
    (engineId: string, effectId: string, label: string) => {
      void artcraftBridge.sendCommand(engineId, effectId, { clipId: selectedClipId })
      onApplyEffect(effectId, label)
    },
    [onApplyEffect, selectedClipId],
  )

  return (
    <section className="flex h-full min-h-0 min-w-0 flex-col bg-[#16181C]">
      <Tabs value={tab} onChange={setTab} />

      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {tab === 'media' && (
          <div className="flex h-full flex-col gap-2">
            <div
              onDragOver={(event) => {
                event.preventDefault()
                setDragging(true)
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault()
                setDragging(false)
                if (event.dataTransfer.files.length) void handleFiles(event.dataTransfer.files)
              }}
              className={`flex flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed px-3 py-5 text-center transition-colors ${
                dragging
                  ? 'border-[#FF6B35] bg-[#FF6B35]/10'
                  : 'border-[#2F3336] bg-[#202327]/30'
              }`}
            >
              <Upload className="h-4 w-4 text-[#71767B]" />
              <p className="text-[11px] text-[#71767B]">
                Drop video, audio or images here
              </p>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={importing}
                className="mt-1 h-6 rounded-md border border-[#2F3336] px-2 text-[10px] font-medium text-[#EFF3F4] hover:bg-[#202327] disabled:opacity-50"
              >
                {importing ? 'Importing...' : 'Browse files'}
              </button>
              <input
                ref={inputRef}
                type="file"
                multiple
                accept="video/*,audio/*,image/*"
                className="hidden"
                onChange={(event) => {
                  if (event.target.files?.length) void handleFiles(event.target.files)
                  event.target.value = ''
                }}
              />
            </div>

            {assets.length === 0 ? (
              <p className="px-1 text-[10px] leading-relaxed text-[#53585E]">
                Imported clips appear here. Click a clip to append it to the main
                video track.
              </p>
            ) : (
              <ul className="space-y-1">
                {assets.map((asset) => (
                  <li
                    key={asset.id}
                    className="group flex items-center gap-2 rounded-md border border-[#2F3336] bg-[#202327]/40 px-2 py-1.5"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-[#000000]">
                      {asset.kind === 'video' ? (
                        <Film className="h-3 w-3 text-[#FF6B35]" />
                      ) : asset.kind === 'audio' ? (
                        <Music className="h-3 w-3 text-[#00BA7C]" />
                      ) : (
                        <ImageIcon className="h-3 w-3 text-[#1D9BF0]" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[11px] text-[#EFF3F4]">
                        {asset.name}
                      </span>
                      <span className="block font-mono text-[9px] text-[#71767B]">
                        {asset.durationSeconds.toFixed(1)}s
                        {asset.width ? ` · ${asset.width}x${asset.height}` : ''}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => onAddAssetToTimeline(asset)}
                      aria-label={`Add ${asset.name} to timeline`}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-[#71767B] hover:bg-[#000000] hover:text-[#FF6B35]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveAsset(asset.id)}
                      aria-label={`Remove ${asset.name}`}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-[#71767B] opacity-0 transition-opacity group-hover:opacity-100 hover:text-[#F91880]"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {tab === 'effects' && (
          <div className="space-y-3">
            {EFFECT_GROUPS.map((group) => (
              <div key={group.engineId}>
                <p className="mb-1.5 flex items-center gap-1 font-mono text-[9px] tracking-[0.12em] text-[#53585E] uppercase">
                  <Sparkles className="h-2.5 w-2.5" />
                  {group.engineId.replace('quant-', 'Quant ')}
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {group.effects.map((effect) => (
                    <button
                      key={effect.id}
                      type="button"
                      onClick={() => applyEffect(group.engineId, effect.id, effect.label)}
                      className="rounded-md border border-[#2F3336] bg-[#202327]/50 px-2 py-1.5 text-left text-[10px] text-[#EFF3F4] transition-colors hover:border-[#FF6B35]/50 hover:bg-[#FF6B35]/10"
                    >
                      {effect.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            {!selectedClipId && (
              <p className="text-[10px] text-[#53585E]">
                Select a timeline clip to bind an effect.
              </p>
            )}
          </div>
        )}

        {tab === 'titles' && (
          <div className="space-y-1.5">
            {TITLES.map((title) => (
              <button
                key={title.id}
                type="button"
                onClick={() => onAddTitle(title.id)}
                className="flex w-full items-start gap-2 rounded-md border border-[#2F3336] bg-[#202327]/50 px-2 py-2 text-left transition-colors hover:border-[#A855F7]/50 hover:bg-[#A855F7]/10"
              >
                <Type className="mt-0.5 h-3 w-3 shrink-0 text-[#A855F7]" />
                <span className="min-w-0">
                  <span className="block text-[11px] text-[#EFF3F4]">{title.label}</span>
                  <span className="block text-[9px] text-[#71767B]">{title.hint}</span>
                </span>
              </button>
            ))}
          </div>
        )}

        {tab === 'audio' && (
          <div className="space-y-1">
            {AUDIO_STEMS.map((stem) => (
              <button
                key={stem.id}
                type="button"
                onClick={() => applyEffect('quant-sound', stem.id, stem.label)}
                className="flex w-full items-center gap-2 rounded-md border border-[#2F3336] bg-[#202327]/50 px-2 py-1.5 text-left transition-colors hover:border-[#00BA7C]/50 hover:bg-[#00BA7C]/10"
              >
                <Music className="h-3 w-3 shrink-0 text-[#00BA7C]" />
                <span className="text-[11px] text-[#EFF3F4]">{stem.label}</span>
                <Wand2 className="ml-auto h-3 w-3 text-[#53585E]" />
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
