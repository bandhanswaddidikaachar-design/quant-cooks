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
const TRACK_LABEL_WIDTH = 128

const TOOL_BUTTON =
  'flex h-11 shrink-0 items-center gap-1.5 rounded border px-3 text-xs font-medium transition-colors md:h-6 md:gap-1 md:px-2 md:text-[9px]'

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
  const isEmpty = clips.length === 0

  return (
    <section className="flex h-full min-h-0 min-w-0 flex-col bg-[#0A0B0D]">
      <div className="flex shrink-0 flex-nowrap items-center gap-1.5 overflow-x-auto border-b border-[#2F3336] bg-[#16181C] px-2 py-1.5 md:flex-wrap md:overflow-visible">
        <span className="mr-1 hidden shrink-0 font-mono text-[10px] tracking-[0.12em] text-[#53585E] uppercase sm:inline">
          Timeline
        </span>

        <button
          type="button"
          onClick={onSplitAtPlayhead}
          title="Split at playhead (S)"
          className={`${TOOL_BUTTON} border-[#2F3336] text-[#EFF3F4] hover:bg-[#202327]`}
        >
          <Scissors className="h-3.5 w-3.5 md:h-2.5 md:w-2.5" />
          Split
        </button>
        <button
          type="button"
          onClick={onDeleteSelected}
          disabled={!selectedClipId}
          title="Delete selected clip"
          className={`${TOOL_BUTTON} border-[#2F3336] text-[#EFF3F4] hover:bg-[#202327] disabled:opacity-40`}
        >
          <Trash2 className="h-3.5 w-3.5 md:h-2.5 md:w-2.5" />
          Delete
        </button>

        <button
          type="button"
          onClick={onToggleRipple}
          title="Ripple delete"
          className={`${TOOL_BUTTON} ${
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
          className={`${TOOL_BUTTON} ${
            snapEnabled
              ? 'border-[#1D9BF0]/50 bg-[#1D9BF0]/15 text-[#1D9BF0]'
              : 'border-[#2F3336] text-[#71767B] hover:text-[#EFF3F4]'
          }`}
        >
          <Magnet className="h-3.5 w-3.5 md:h-2.5 md:w-2.5" />
          Snap
        </button>

        <button
          type="button"
          onClick={onAddCaptionClip}
          className={`${TOOL_BUTTON} border-[#2F3336] text-[#EFF3F4] hover:bg-[#202327]`}
        >
          Add Caption
        </button>

        <div className="ml-auto flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onSetZoom(Math.max(0.5, zoom - 0.25))}
            aria-label="Zoom out timeline"
            className="flex h-11 w-11 items-center justify-center rounded text-[#71767B] hover:bg-[#202327] hover:text-[#EFF3F4] md:h-6 md:w-6"
          >
            <ZoomOut className="h-4 w-4 md:h-3 md:w-3" />
          </button>
          <span className="flex h-11 items-center md:h-auto">
            <input
              type="range"
              min={0.5}
              max={5}
              step={0.25}
              value={zoom}
              onChange={(event) => onSetZoom(Number(event.target.value))}
              aria-label="Timeline zoom"
              className="h-1 w-20 accent-[#FF6B35] md:w-24"
            />
          </span>
          <button
            type="button"
            onClick={() => onSetZoom(Math.min(5, zoom + 0.25))}
            aria-label="Zoom in timeline"
            className="flex h-11 w-11 items-center justify-center rounded text-[#71767B] hover:bg-[#202327] hover:text-[#EFF3F4] md:h-6 md:w-6"
          >
            <ZoomIn className="h-4 w-4 md:h-3 md:w-3" />
          </button>
          <span className="ml-0.5 w-8 shrink-0 text-right font-mono text-[10px] text-[#53585E] md:ml-1 md:text-[9px]">
            {zoom}x
          </span>
        </div>
      </div>

      {isEmpty && (
        <div className="flex shrink-0 items-center gap-2 border-b border-[#2F3336] bg-[#0F1113] px-3 py-2 text-[11px] text-[#71767B]">
          <span className="shrink-0 font-medium text-[#EFF3F4]">Timeline is empty.</span>
          <span className="truncate">Import media to start editing.</span>
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-auto overscroll-contain">
        <div style={{ width: contentWidth }} className="relative">
          <div className="sticky top-0 z-30 flex bg-[#16181C]">
            <div className="sticky left-0 z-40 w-32 shrink-0 border-r border-b border-[#2F3336] bg-[#16181C] px-2 py-1">
              <span className="font-mono text-[10px] text-[#53585E] md:text-[9px]">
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
              style={{ height: 28 }}
            >
              {Array.from({ length: Math.ceil(totalFrames / tickStep) + 1 }, (_, index) => {
                const frame = index * tickStep
                return (
                  <span
                    key={frame}
                    className="absolute top-1.5 font-mono text-[9px] text-[#53585E] md:text-[8px]"
                    style={{ left: frame * pixelsPerFrame }}
                  >
                    {(frame / fps).toFixed(frame % fps === 0 ? 0 : 1)}s
                  </span>
                )
              })}
            </div>
          </div>

          <div
            className="pointer-events-none absolute inset-y-0 z-[35] w-0.5 -translate-x-1/2 bg-[#FF6B35]"
            style={{ left: TRACK_LABEL_WIDTH + playheadFrame * pixelsPerFrame }}
          >
            <div className="absolute top-0 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-[#FF6B35] shadow-[0_0_0_2px_rgba(10,11,13,0.9)]" />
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
