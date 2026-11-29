import { useRef } from 'react'
import type { EditorClip, EditorTrack } from './types'
import { TRACK_COLORS } from './types'

export interface TimelineTrackProps {
  track: EditorTrack
  clips: readonly EditorClip[]
  pixelsPerFrame: number
  selectedClipId: string | null
  snapEnabled: boolean
  onSelectClip: (clipId: string) => void
  onMoveClip: (clipId: string, deltaFrames: number) => void
  onTrimClip: (clipId: string, edge: 'start' | 'end', deltaFrames: number) => void
  onToggleMute: (trackId: string) => void
  onToggleLock: (trackId: string) => void
}

const TRACK_HEIGHT = 44

export function TimelineTrack({
  track,
  clips,
  pixelsPerFrame,
  selectedClipId,
  snapEnabled,
  onSelectClip,
  onMoveClip,
  onTrimClip,
  onToggleMute,
  onToggleLock,
}: TimelineTrackProps) {
  const dragRef = useRef<{
    clipId: string
    mode: 'move' | 'start' | 'end'
    originX: number
    applied: number
  } | null>(null)

  const color = TRACK_COLORS[track.type]

  const beginDrag = (
    event: React.PointerEvent<HTMLElement>,
    clipId: string,
    mode: 'move' | 'start' | 'end',
  ) => {
    if (track.locked) return
    event.stopPropagation()
    event.preventDefault()
    dragRef.current = { clipId, mode, originX: event.clientX, applied: 0 }
    onSelectClip(clipId)
    const target = event.currentTarget
    target.setPointerCapture?.(event.pointerId)
  }

  const handleMove = (event: React.PointerEvent<HTMLElement>) => {
    const drag = dragRef.current
    if (!drag) return
    const deltaPx = event.clientX - drag.originX
    let deltaFrames = Math.round(deltaPx / Math.max(0.5, pixelsPerFrame))
    if (snapEnabled && Math.abs(deltaFrames) < 3) deltaFrames = 0
    const delta = deltaFrames - drag.applied
    if (delta === 0) return
    drag.applied = deltaFrames
    if (drag.mode === 'move') onMoveClip(drag.clipId, delta)
    else onTrimClip(drag.clipId, drag.mode, delta)
  }

  const endDrag = (event: React.PointerEvent<HTMLElement>) => {
    if (!dragRef.current) return
    dragRef.current = null
    event.currentTarget.releasePointerCapture?.(event.pointerId)
  }

  return (
    <div className="flex border-b border-[#1A1C1F] last:border-b-0">
      <div
        className="flex w-32 shrink-0 items-center gap-1 border-r border-[#2F3336] bg-[#16181C] px-2"
        style={{ height: TRACK_HEIGHT }}
      >
        <span
          className="h-4 w-0.5 shrink-0 rounded-full"
          style={{ backgroundColor: color }}
        />
        <span className="min-w-0 flex-1 truncate font-mono text-[9px] text-[#71767B]">
          {track.id}
        </span>
        <button
          type="button"
          onClick={() => onToggleMute(track.id)}
          aria-label={`${track.muted ? 'Unmute' : 'Mute'} ${track.id}`}
          className={`flex h-4 w-4 items-center justify-center rounded text-[8px] font-bold transition-colors ${
            track.muted ? 'bg-[#F91880]/20 text-[#F91880]' : 'text-[#53585E] hover:text-[#EFF3F4]'
          }`}
        >
          M
        </button>
        <button
          type="button"
          onClick={() => onToggleLock(track.id)}
          aria-label={`${track.locked ? 'Unlock' : 'Lock'} ${track.id}`}
          className={`flex h-4 w-4 items-center justify-center rounded text-[8px] font-bold transition-colors ${
            track.locked ? 'bg-[#1D9BF0]/20 text-[#1D9BF0]' : 'text-[#53585E] hover:text-[#EFF3F4]'
          }`}
        >
          L
        </button>
      </div>

      <div
        className="relative min-w-0 flex-1 overflow-hidden bg-[#0A0B0D]"
        style={{ height: TRACK_HEIGHT }}
        onPointerMove={handleMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {clips.map((clip) => {
          const left = clip.startFrame * pixelsPerFrame
          const width = Math.max(6, clip.durationFrames * pixelsPerFrame)
          const isSelected = clip.id === selectedClipId
          return (
            <div
              key={clip.id}
              onPointerDown={(event) => beginDrag(event, clip.id, 'move')}
              style={{
                left,
                width,
                backgroundColor: `${color}26`,
                borderColor: isSelected ? '#EFF3F4' : `${color}66`,
              }}
              className={`absolute inset-y-1 cursor-grab overflow-hidden rounded border select-none ${
                isSelected ? 'ring-2 ring-[#EFF3F4]/70' : ''
              } ${track.locked ? 'cursor-not-allowed opacity-60' : ''}`}
            >
              <div
                className="h-1 w-full shrink-0"
                style={{ backgroundColor: color }}
              />
              <div className="px-1 py-0.5">
                <p className="truncate text-[9px] leading-tight font-medium text-[#EFF3F4]">
                  {clip.name}
                </p>
                <p className="truncate font-mono text-[8px] leading-tight text-[#71767B]">
                  {clip.captionText
                    ? clip.captionText
                    : `${clip.durationFrames}f`}
                </p>
              </div>

              <div
                onPointerDown={(event) => beginDrag(event, clip.id, 'start')}
                className="absolute inset-y-0 left-0 w-1.5 cursor-ew-resize"
                style={{ backgroundColor: `${color}99` }}
              />
              <div
                onPointerDown={(event) => beginDrag(event, clip.id, 'end')}
                className="absolute inset-y-0 right-0 w-1.5 cursor-ew-resize"
                style={{ backgroundColor: `${color}99` }}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}
