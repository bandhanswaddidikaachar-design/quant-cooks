import { useState } from 'react'
import { Boxes, ChevronDown, ChevronRight, Cpu, Film, Music, Trash2, Type, X } from 'lucide-react'
import { ARTCRAFT_ATTACHMENT_SPECS } from '../../lib/engine/artcraft-bridge'
import {
  TRACK_COLORS,
  type AspectPreset,
  type BlendMode,
  type ClipTransform,
  type EditorClip,
} from './types'

const CREATIVE_STUDIO_GROUPS: ReadonlyArray<{
  readonly id: string
  readonly label: string
  readonly engineIds: readonly string[]
}> = [
  {
    id: 'timeline-audio',
    label: 'Timeline & Audio',
    engineIds: ['quant-film', 'quant-motion', 'quant-animate', 'quant-sound', 'quant-loop'],
  },
  {
    id: 'photo-vector-3d',
    label: 'Photo, Vector & 3D',
    engineIds: ['quant-photo', 'quant-light', 'quant-vector', 'quant-texture', 'quant-material'],
  },
  {
    id: 'design-cad',
    label: 'Design & CAD',
    engineIds: ['quant-design', 'quant-publish', 'quant-cad'],
  },
  {
    id: 'docs-crafter',
    label: 'Docs & App Crafter',
    engineIds: ['quant-craft', 'quant-pdf', 'quant-word', 'quant-sheets', 'quant-slides'],
  },
]

const ENGINE_DISPLAY_NAMES: Readonly<Record<string, string>> = {
  'quant-photo': 'Quant Photo',
  'quant-light': 'Quant Light',
  'quant-vector': 'Quant Vector',
  'quant-film': 'Quant Film',
  'quant-motion': 'Quant Motion',
  'quant-sound': 'Quant Sound',
  'quant-design': 'Quant Design',
  'quant-publish': 'Quant Publish',
  'quant-cad': 'Quant CAD',
  'quant-animate': 'Quant Animate',
  'quant-texture': 'Quant Texture',
  'quant-material': 'Quant Material',
  'quant-loop': 'Quant Loop',
  'quant-craft': 'Quant Craft',
  'quant-pdf': 'Quant PDF',
  'quant-word': 'Quant Word',
  'quant-sheets': 'Quant Sheets',
  'quant-slides': 'Quant Slides',
}

export interface InspectorPanelProps {
  selectedClip: EditorClip | null
  fps: number
  aspect: AspectPreset
  totalFrames: number
  onPatchTransform: (clipId: string, patch: Partial<ClipTransform>) => void
  onPatchCaption: (clipId: string, text: string) => void
  onRemoveEffect: (clipId: string, effect: string) => void
  onAddKeyframe: (clipId: string) => void
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="shrink-0 text-[10px] text-[#71767B]">{label}</span>
      <div className="flex min-w-0 flex-1 items-center justify-end gap-1.5">{children}</div>
    </div>
  )
}

function NumberField({
  value,
  onChange,
  suffix,
  step = 1,
  min,
  max,
}: {
  value: number
  onChange: (value: number) => void
  suffix?: string
  step?: number
  min?: number
  max?: number
}) {
  return (
    <span className="flex items-center gap-1">
      <input
        type="number"
        value={Number.isFinite(value) ? Math.round(value * 100) / 100 : 0}
        step={step}
        min={min}
        max={max}
        onChange={(event) => {
          const next = Number(event.target.value)
          if (Number.isFinite(next)) onChange(next)
        }}
        className="h-5 w-14 rounded border border-[#2F3336] bg-[#000000] px-1 text-right font-mono text-[10px] text-[#EFF3F4] outline-none focus:border-[#FF6B35]/60"
      />
      {suffix && <span className="font-mono text-[9px] text-[#53585E]">{suffix}</span>}
    </span>
  )
}

function RangeField({
  value,
  onChange,
  min,
  max,
  step = 1,
}: {
  value: number
  onChange: (value: number) => void
  min: number
  max: number
  step?: number
}) {
  return (
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(event) => onChange(Number(event.target.value))}
      className="h-1 w-full min-w-0 accent-[#FF6B35]"
    />
  )
}

const BLEND_MODES: readonly BlendMode[] = ['normal', 'screen', 'multiply', 'overlay']

export function InspectorPanel({
  selectedClip,
  fps,
  aspect,
  totalFrames,
  onPatchTransform,
  onPatchCaption,
  onRemoveEffect,
  onAddKeyframe,
}: InspectorPanelProps) {
  const [openGroups, setOpenGroups] = useState<Readonly<Record<string, boolean>>>({
    'timeline-audio': true,
    'photo-vector-3d': false,
    'design-cad': false,
    'docs-crafter': false,
  })

  const toggleGroup = (groupId: string) => {
    setOpenGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }))
  }

  if (!selectedClip) {
    const totalEngines = Object.keys(ARTCRAFT_ATTACHMENT_SPECS).length
    return (
      <section className="flex h-full min-h-0 min-w-0 flex-col bg-[#16181C]">
        <div className="shrink-0 border-b border-[#2F3336] px-3 py-1.5">
          <span className="font-mono text-[10px] tracking-[0.12em] text-[#53585E] uppercase">
            Project
          </span>
        </div>
        <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-3">
          <Row label="Aspect">
            <span className="font-mono text-[10px] text-[#EFF3F4]">{aspect}</span>
          </Row>
          <Row label="Frame rate">
            <span className="font-mono text-[10px] text-[#EFF3F4]">{fps} fps</span>
          </Row>
          <Row label="Duration">
            <span className="font-mono text-[10px] text-[#EFF3F4]">
              {totalFrames} frames
            </span>
          </Row>

          <div className="pt-2">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <p className="flex items-center gap-1 font-mono text-[9px] tracking-[0.12em] text-[#53585E] uppercase">
                <Cpu className="h-2.5 w-2.5" />
                Creative Studio
              </p>
              <span className="rounded border border-[#2F3336] bg-[#202327]/50 px-1.5 py-0.5 font-mono text-[8px] text-[#00BA7C]">
                {totalEngines} apps
              </span>
            </div>
            <div className="space-y-1.5">
              {CREATIVE_STUDIO_GROUPS.map((group) => {
                const isOpen = Boolean(openGroups[group.id])
                return (
                  <div
                    key={group.id}
                    className="rounded border border-[#2F3336] bg-[#202327]/30"
                  >
                    <button
                      type="button"
                      onClick={() => toggleGroup(group.id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-2 px-2 py-1.5 text-left transition-colors hover:bg-[#202327]/60"
                    >
                      <span className="flex min-w-0 items-center gap-1.5 font-mono text-[9px] font-medium text-[#EFF3F4]">
                        {isOpen ? (
                          <ChevronDown className="h-3 w-3 shrink-0 text-[#FF6B35]" />
                        ) : (
                          <ChevronRight className="h-3 w-3 shrink-0 text-[#71767B]" />
                        )}
                        <span className="truncate">{group.label}</span>
                      </span>
                      <span className="shrink-0 font-mono text-[8px] text-[#71767B]">
                        {group.engineIds.length}
                      </span>
                    </button>
                    {isOpen && (
                      <ul className="space-y-1 border-t border-[#2F3336]/70 px-1.5 py-1.5">
                        {group.engineIds.map((engineId) => {
                          const spec = ARTCRAFT_ATTACHMENT_SPECS[engineId]
                          if (!spec) return null
                          return (
                            <li
                              key={spec.engineId}
                              className="flex items-center justify-between gap-2 rounded bg-[#000000]/40 px-1.5 py-1"
                            >
                              <span className="truncate text-[10px] text-[#EFF3F4]">
                                {ENGINE_DISPLAY_NAMES[spec.engineId] ?? spec.engineId}
                              </span>
                              <span className="shrink-0 font-mono text-[8px] text-[#53585E]">
                                {spec.memoryLimitMb}MB
                              </span>
                            </li>
                          )
                        })}
                      </ul>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          <p className="pt-1 text-[9px] leading-relaxed text-[#53585E]">
            Select a clip on the timeline to edit its transform, compositing and
            audio properties.
          </p>
        </div>
      </section>
    )
  }

  const t = selectedClip.transform
  const patch = (next: Partial<ClipTransform>) => onPatchTransform(selectedClip.id, next)

  return (
    <section className="flex h-full min-h-0 min-w-0 flex-col bg-[#16181C]">
      <div className="shrink-0 border-b border-[#2F3336] px-3 py-1.5">
        <span className="font-mono text-[10px] tracking-[0.12em] text-[#53585E] uppercase">
          Inspector
        </span>
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
        <div className="rounded-md border border-[#2F3336] bg-[#202327]/40 px-2 py-1.5">
          <div className="flex items-center gap-1.5">
            {selectedClip.trackType === 'VIDEO' ? (
              <Film className="h-3 w-3 text-[#FF6B35]" />
            ) : selectedClip.trackType === 'AUDIO' ? (
              <Music className="h-3 w-3 text-[#00BA7C]" />
            ) : (
              <Type className="h-3 w-3 text-[#A855F7]" />
            )}
            <span className="min-w-0 flex-1 truncate text-[11px] font-medium text-[#EFF3F4]">
              {selectedClip.name}
            </span>
            <span
              className="shrink-0 rounded px-1 py-0.5 font-mono text-[8px]"
              style={{
                color: TRACK_COLORS[selectedClip.trackType],
                backgroundColor: `${TRACK_COLORS[selectedClip.trackType]}1A`,
              }}
            >
              {selectedClip.trackId}
            </span>
          </div>
          <p className="mt-1 font-mono text-[9px] text-[#71767B]">
            {selectedClip.startFrame} -{'>'} {selectedClip.startFrame + selectedClip.durationFrames}{' '}
            · {selectedClip.durationFrames}f
          </p>
        </div>

        {selectedClip.trackType === 'CAPTION' && (
          <div>
            <label
              htmlFor="caption-text"
              className="mb-1 block font-mono text-[9px] tracking-[0.12em] text-[#53585E] uppercase"
            >
              Caption text
            </label>
            <textarea
              id="caption-text"
              value={selectedClip.captionText ?? ''}
              onChange={(event) => onPatchCaption(selectedClip.id, event.target.value)}
              rows={2}
              className="w-full resize-none rounded border border-[#2F3336] bg-[#000000] px-1.5 py-1 text-[11px] text-[#EFF3F4] outline-none focus:border-[#A855F7]/60"
            />
          </div>
        )}

        <div className="space-y-1.5">
          <p className="font-mono text-[9px] tracking-[0.12em] text-[#53585E] uppercase">
            Transform
          </p>
          <Row label="X">
            <NumberField value={t.posX} onChange={(v) => patch({ posX: v })} suffix="%" />
          </Row>
          <Row label="Y">
            <NumberField value={t.posY} onChange={(v) => patch({ posY: v })} suffix="%" />
          </Row>
          <Row label="Scale">
            <RangeField value={t.scale} onChange={(v) => patch({ scale: v })} min={25} max={300} />
            <span className="w-9 shrink-0 text-right font-mono text-[9px] text-[#71767B]">
              {t.scale}%
            </span>
          </Row>
          <Row label="Rotate">
            <RangeField
              value={t.rotate}
              onChange={(v) => patch({ rotate: v })}
              min={-180}
              max={180}
            />
            <span className="w-9 shrink-0 text-right font-mono text-[9px] text-[#71767B]">
              {t.rotate}
            </span>
          </Row>
        </div>

        <div className="space-y-1.5">
          <p className="font-mono text-[9px] tracking-[0.12em] text-[#53585E] uppercase">
            Compositing
          </p>
          <Row label="Opacity">
            <RangeField
              value={t.opacity}
              onChange={(v) => patch({ opacity: v })}
              min={0}
              max={100}
            />
            <span className="w-9 shrink-0 text-right font-mono text-[9px] text-[#71767B]">
              {t.opacity}%
            </span>
          </Row>
          <Row label="Blend">
            <select
              value={t.blendMode}
              onChange={(event) => patch({ blendMode: event.target.value as BlendMode })}
              className="h-5 rounded border border-[#2F3336] bg-[#000000] px-1 text-[10px] text-[#EFF3F4] outline-none focus:border-[#FF6B35]/60"
            >
              {BLEND_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {mode}
                </option>
              ))}
            </select>
          </Row>
        </div>

        <div className="space-y-1.5">
          <p className="font-mono text-[9px] tracking-[0.12em] text-[#53585E] uppercase">
            Speed & audio
          </p>
          <Row label="Speed">
            <RangeField
              value={t.speed}
              onChange={(v) => patch({ speed: v })}
              min={0.25}
              max={8}
              step={0.25}
            />
            <span className="w-9 shrink-0 text-right font-mono text-[9px] text-[#71767B]">
              {t.speed}x
            </span>
          </Row>
          <Row label="Volume">
            <RangeField
              value={t.volume}
              onChange={(v) => patch({ volume: v })}
              min={0}
              max={200}
            />
            <span className="w-9 shrink-0 text-right font-mono text-[9px] text-[#71767B]">
              {t.volume}%
            </span>
          </Row>
          <Row label="Mute">
            <button
              type="button"
              onClick={() => patch({ muted: !t.muted })}
              className={`h-5 rounded border px-2 text-[9px] font-medium transition-colors ${
                t.muted
                  ? 'border-[#F91880]/50 bg-[#F91880]/15 text-[#F91880]'
                  : 'border-[#2F3336] text-[#71767B] hover:text-[#EFF3F4]'
              }`}
            >
              {t.muted ? 'Muted' : 'Audible'}
            </button>
          </Row>
        </div>

        {selectedClip.effects.length > 0 && (
          <div>
            <p className="mb-1 font-mono text-[9px] tracking-[0.12em] text-[#53585E] uppercase">
              Effects
            </p>
            <div className="flex flex-wrap gap-1">
              {selectedClip.effects.map((effect) => (
                <span
                  key={effect}
                  className="flex items-center gap-1 rounded-full border border-[#FF6B35]/40 bg-[#FF6B35]/10 px-1.5 py-0.5 text-[9px] text-[#FF6B35]"
                >
                  {effect}
                  <button
                    type="button"
                    onClick={() => onRemoveEffect(selectedClip.id, effect)}
                    aria-label={`Remove ${effect} effect`}
                    className="hover:text-white"
                  >
                    <X className="h-2 w-2" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-1.5 pt-1">
          <button
            type="button"
            onClick={() => onAddKeyframe(selectedClip.id)}
            className="flex h-6 flex-1 items-center justify-center gap-1 rounded border border-[#1D9BF0]/40 bg-[#1D9BF0]/10 text-[9px] font-medium text-[#1D9BF0] hover:bg-[#1D9BF0]/20"
          >
            <Boxes className="h-2.5 w-2.5" />
            Keyframe
          </button>
          <button
            type="button"
            onClick={() => onRemoveEffect(selectedClip.id, '*')}
            className="flex h-6 items-center justify-center gap-1 rounded border border-[#2F3336] px-2 text-[9px] text-[#71767B] hover:border-[#F91880]/40 hover:text-[#F91880]"
          >
            <Trash2 className="h-2.5 w-2.5" />
          </button>
        </div>
      </div>
    </section>
  )
}
