import { useCallback, useRef } from 'react'
import { Magnet, Scissors, Trash2, ZoomIn, ZoomOut } from 'lucide-react'
import { TimelineTrack } from './TimelineTrack'
import { formatTimecode, type EditorClip, type EditorTrack } from './types'

export interface MultiTrackTimelineProps {
  tracks: readonly EditorTrack[]
  clips: readonly EditorClip[]
  playheadFrame: number
  totalFrames: number
  fps: number
  zoom: number
  snapEnabled: boolean
  rippleEnabled: boolean
  selectedClipId: string | null
  onSeek: (frame: number) => void
  onSetZoom: (zoom: number) => void
  onToggleSnap: () => void
  onToggleRipple: () => void
  onSplitAtPlayhead: () => void
  onDeleteSelected: () => void
  onAddCaptionClip: () => void
  onSelectClip: (clipId: string) => void
  onMoveClip: (clipId: string, deltaFrames: number) => void
  onTrimClip: (clipId: string, edge: 'start' | 'end', deltaFrames: number) => void
  onToggleMute: (trackId: string) => void
  onToggleLock: (trackId: string) => void
}

const BASE_PIXELS_PER_FRAME = 2.2

export function MultiTrackTimeline({
  tracks,
  clips,
  playheadFrame,
  totalFrames,
  fps,
  zoom,
  snapEnabled,
  rippleEnabled,
  selectedClipId,
  onSeek,
  onSetZoom,
  onToggleSnap,
  onToggleRipple,
  onSplitAtPlayhead,
  onDeleteSelected,
  onAddCaptionClip,
  onSelectClip,
  onMoveClip,
  onTrimClip,
  onToggleMute,
  onToggleLock,
}: MultiTrackTimelineProps) {
  const rulerRef = useRef<HTMLDivElement | null>(null)
  const pixelsPerFrame = BASE_PIXELS_PER_FRAME * zoom
  const contentWidth = Math.max(1200, totalFrames * pixelsPerFrame + 240)

  const seekFromClientX = useCallback(
    (clientX: number) => {
      const node = rulerRef.current
      if (!node) return
      const rect = node.getBoundingClientRect()
      const frame = Math.round((clientX - rect.left) / pixelsPerFrame)
      onSeek(Math.max(0, Math.min(totalFrames, frame)))
    },
    [onSeek, pixelsPerFrame, totalFrames],
  )

  const tickStep = Math.max(1, Math.round(30 / Math.max(0.5, zoom) / 1.5))

  return (
    <section className="flex h-full min-h-0 min-w-0 flex-col bg-[#0A0B0D]">
      <div className="flex shrink-0 flex-wrap items-center gap-1.5 border-b border-[#2F3336] bg-[#16181C] px-2 py-1.5">
        <span className="mr-1 font-mono text-[10px] tracking-[0.12em] text-[#53585E] uppercase">
          Timeline
        </span>

        <button
          type="button"
          onClick={onSplitAtPlayhead}
          title="Split at playhead (S)"
          className="flex h-6 items-center gap-1 rounded border border-[#2F3336] px-2 text-[9px] font-medium text-[#EFF3F4] hover:bg-[#202327]"
        >
          <Scissors className="h-2.5 w-2.5" />
          Split
        </button>
        <button
          type="button"
          onClick={onDeleteSelected}
          disabled={!selectedClipId}
          title="Delete selected clip"
          className="flex h-6 items-center gap-1 rounded border border-[#2F3336] px-2 text-[9px] font-medium text-[#EFF3F4] hover:bg-[#202327] disabled:opacity-40"
        >
          <Trash2 className="h-2.5 w-2.5" />
          Delete
        </button>

        <button
          type="button"
          onClick={onToggleRipple}
          title="Ripple delete"
          className={`flex h-6 items-center gap-1 rounded border px-2 text-[9px] font-medium transition-colors ${
            rippleEnabled
              ? 'border-[#FF6B35]/50 bg-[#FF6B35]/15 text-[#FF6B35]'
              : 'border-[#2F3336] text-[#71767B] hover:text-[#EFF3F4]'
          }`}
        >
          Ripple
        </button>

        <button
          type="button"
          onClick={onToggleSnap}
          title="Magnetic snap"
          className={`flex h-6 items-center gap-1 rounded border px-2 text-[9px] font-medium transition-colors ${
            snapEnabled
              ? 'border-[#1D9BF0]/50 bg-[#1D9BF0]/15 text-[#1D9BF0]'
              : 'border-[#2F3336] text-[#71767B] hover:text-[#EFF3F4]'
          }`}
        >
          <Magnet className="h-2.5 w-2.5" />
          Snap
        </button>

        <button
          type="button"
          onClick={onAddCaptionClip}
          className="flex h-6 items-center gap-1 rounded border border-[#2F3336] px-2 text-[9px] font-medium text-[#EFF3F4] hover:bg-[#202327]"
        >
          Add Caption
        </button>

        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() => onSetZoom(Math.max(0.5, zoom - 0.25))}
            aria-label="Zoom out timeline"
            className="flex h-6 w-6 items-center justify-center rounded text-[#71767B] hover:bg-[#202327] hover:text-[#EFF3F4]"
          >
            <ZoomOut className="h-3 w-3" />
          </button>
          <input
            type="range"
            min={0.5}
            max={5}
            step={0.25}
            value={zoom}
            onChange={(event) => onSetZoom(Number(event.target.value))}
            aria-label="Timeline zoom"
            className="h-1 w-24 accent-[#FF6B35]"
          />
          <button
            type="button"
            onClick={() => onSetZoom(Math.min(5, zoom + 0.25))}
            aria-label="Zoom in timeline"
            className="flex h-6 w-6 items-center justify-center rounded text-[#71767B] hover:bg-[#202327] hover:text-[#EFF3F4]"
          >
            <ZoomIn className="h-3 w-3" />
          </button>
          <span className="ml-1 w-8 shrink-0 text-right font-mono text-[9px] text-[#53585E]">
            {zoom}x
          </span>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto">
        <div style={{ width: contentWidth }} className="relative">
          <div className="sticky top-0 z-20 flex bg-[#16181C]">
            <div className="w-32 shrink-0 border-r border-[#2F3336] px-2 py-1">
              <span className="font-mono text-[9px] text-[#53585E]">
                {formatTimecode(playheadFrame, fps)}
              </span>
            </div>
            <div
              ref={rulerRef}
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture?.(event.pointerId)
                seekFromClientX(event.clientX)
              }}
              onPointerMove={(event) => {
                if (event.buttons === 1) seekFromClientX(event.clientX)
              }}
              className="relative min-w-0 flex-1 cursor-pointer border-b border-[#2F3336] py-1"
              style={{ height: 22 }}
            >
              {Array.from({ length: Math.ceil(totalFrames / tickStep) + 1 }, (_, index) => {
                const frame = index * tickStep
                return (
                  <span
                    key={frame}
                    className="absolute top-0.5 font-mono text-[8px] text-[#53585E]"
                    style={{ left: frame * pixelsPerFrame }}
                  >
                    {(frame / fps).toFixed(frame % fps === 0 ? 0 : 1)}s
                  </span>
                )
              })}
            </div>
          </div>

          <div className="absolute inset-y-0 left-32 z-30 w-px bg-[#FF6B35]" style={{ left: 128 + playheadFrame * pixelsPerFrame }}>
            <div className="absolute -top-0 -left-1 h-2 w-2 rounded-full bg-[#FF6B35]" />
          </div>

          {tracks.map((track) => (
            <TimelineTrack
              key={track.id}
              track={track}
              clips={clips.filter((clip) => clip.trackId === track.id)}
              pixelsPerFrame={pixelsPerFrame}
              selectedClipId={selectedClipId}
              snapEnabled={snapEnabled}
              onSelectClip={onSelectClip}
              onMoveClip={onMoveClip}
              onTrimClip={onTrimClip}
              onToggleMute={onToggleMute}
              onToggleLock={onToggleLock}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
