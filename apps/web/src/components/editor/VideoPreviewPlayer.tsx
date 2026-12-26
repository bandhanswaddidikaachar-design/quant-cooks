import { useEffect, useMemo, useRef, type CSSProperties } from 'react'
import {
  Maximize2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  StepBack,
  StepForward,
} from 'lucide-react'
import {
  ASPECT_DIMENSIONS,
  TICKS_PER_SECOND,
  formatTimecode,
  framesToTicks,
  type AspectPreset,
  type EditorClip,
  type MediaAsset,
} from './types'

export interface VideoPreviewPlayerProps {
  assets: readonly MediaAsset[]
  clips: readonly EditorClip[]
  playheadFrame: number
  totalFrames: number
  isPlaying: boolean
  fps: number
  aspect: AspectPreset
  proxyMode: boolean
  onTogglePlay: () => void
  onSeek: (frame: number) => void
  onSetAspect: (aspect: AspectPreset) => void
  onToggleProxy: () => void
}

export function VideoPreviewPlayer({
  assets,
  clips,
  playheadFrame,
  totalFrames,
  isPlaying,
  fps,
  aspect,
  proxyMode,
  onTogglePlay,
  onSeek,
  onSetAspect,
  onToggleProxy,
}: VideoPreviewPlayerProps) {
  const stageRef = useRef<HTMLDivElement | null>(null)
  const mediaRef = useRef<HTMLVideoElement | null>(null)

  const assetById = useMemo(() => {
    const map = new Map<string, MediaAsset>()
    for (const asset of assets) map.set(asset.id, asset)
    return map
  }, [assets])

  // Topmost video clip covering the playhead (V2 wins over V1).
  const activeClip = useMemo(() => {
    const covering = clips
      .filter(
        (clip) =>
          clip.trackType === 'VIDEO' &&
          clip.assetId !== null &&
          playheadFrame >= clip.startFrame &&
          playheadFrame < clip.startFrame + clip.durationFrames,
      )
      .sort((a, b) => (a.trackId === 'V2' ? -1 : b.trackId === 'V2' ? 1 : 0))
    return covering[0] ?? null
  }, [clips, playheadFrame])

  const activeCaption = useMemo(() => {
    const caption = clips.find(
      (clip) =>
        clip.trackType === 'CAPTION' &&
        playheadFrame >= clip.startFrame &&
        playheadFrame < clip.startFrame + clip.durationFrames,
    )
    return caption?.captionText?.trim() ? caption : null
  }, [clips, playheadFrame])

  const activeAsset = activeClip?.assetId ? assetById.get(activeClip.assetId) ?? null : null

  // Keep the media element in sync with the playhead and transport state.
  useEffect(() => {
    const el = mediaRef.current
    if (!el || !activeClip || !activeAsset || activeAsset.kind !== 'video') return
    const localSeconds =
      (playheadFrame - activeClip.startFrame) / Math.max(1, fps) * activeClip.transform.speed
    el.volume = Math.min(1, Math.max(0, activeClip.transform.volume / 100))
    if (Math.abs(el.currentTime - localSeconds) > 0.2) {
      el.currentTime = Math.max(0, localSeconds)
    }
    if (isPlaying) {
      void el.play().catch(() => undefined)
    } else {
      el.pause()
    }
  }, [activeAsset, activeClip, fps, isPlaying, playheadFrame])

  const dims = ASPECT_DIMENSIONS[aspect]
  const stageStyle = {
    aspectRatio: aspect === '9:16' ? '9 / 16' : aspect === '1:1' ? '1 / 1' : '16 / 9',
    maxHeight: '100%',
    maxWidth: '100%',
  } as const

  const transform = activeClip?.transform
  const mediaStyle: CSSProperties | undefined = transform
    ? {
        transform: `translate(${transform.posX}%, ${transform.posY}%) scale(${transform.scale / 100}) rotate(${transform.rotate}deg)`,
        opacity: transform.opacity / 100,
        mixBlendMode: transform.blendMode,
      }
    : undefined

  return (
    <section className="flex h-full min-h-0 min-w-0 flex-col bg-[#000000]">
      <div className="flex shrink-0 items-center gap-2 border-b border-[#2F3336] px-3 py-1.5">
        <span className="font-mono text-[10px] tracking-[0.12em] text-[#53585E] uppercase">
          Preview
        </span>
        <span className="rounded border border-[#2F3336] px-1.5 py-0.5 font-mono text-[9px] text-[#71767B]">
          {proxyMode ? 'Proxy 720p' : `${dims.width}x${dims.height}`}
        </span>
        <div className="ml-auto flex items-center gap-0.5">
          {(['16:9', '9:16', '1:1'] as const).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => onSetAspect(preset)}
              className={`rounded px-1.5 py-0.5 font-mono text-[9px] transition-colors ${
                aspect === preset
                  ? 'bg-[#202327] text-[#EFF3F4]'
                  : 'text-[#71767B] hover:text-[#EFF3F4]'
              }`}
            >
              {preset}
            </button>
          ))}
          <button
            type="button"
            onClick={onToggleProxy}
            className="ml-1 rounded px-1.5 py-0.5 font-mono text-[9px] text-[#71767B] transition-colors hover:text-[#EFF3F4]"
          >
            {proxyMode ? 'Native' : 'Proxy'}
          </button>
          <button
            type="button"
            onClick={() => {
              const node = stageRef.current
              if (node && typeof node.requestFullscreen === 'function') {
                void node.requestFullscreen().catch(() => undefined)
              }
            }}
            aria-label="Fullscreen preview"
            className="ml-0.5 flex h-5 w-5 items-center justify-center rounded text-[#71767B] hover:bg-[#16181C] hover:text-[#EFF3F4]"
          >
            <Maximize2 className="h-3 w-3" />
          </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-[#000000] p-3">
        <div
          ref={stageRef}
          style={stageStyle}
          className="relative flex items-center justify-center overflow-hidden bg-[#0A0B0D] ring-1 ring-[#2F3336]"
        >
          {activeAsset && activeAsset.kind === 'video' && (
            <video
              ref={mediaRef}
              src={activeAsset.url}
              style={mediaStyle}
              className="h-full w-full object-contain"
              playsInline
              muted={transform?.muted ?? false}
            />
          )}

          {activeAsset && activeAsset.kind === 'image' && (
            <img
              src={activeAsset.url}
              alt={activeAsset.name}
              style={mediaStyle}
              className="h-full w-full object-contain"
            />
          )}

          {!activeAsset && (
            <div className="flex flex-col items-center gap-1.5 px-4 text-center">
              <span className="font-mono text-[9px] tracking-[0.18em] text-[#53585E] uppercase">
                {clips.length === 0 ? 'No media yet' : 'No clip at playhead'}
              </span>
              <span className="text-[10px] text-[#53585E]">
                {clips.length === 0
                  ? 'Import video, audio or images to start editing'
                  : 'Move the playhead over a clip on the timeline'}
              </span>
            </div>
          )}

          {activeCaption && (
            <div className="pointer-events-none absolute inset-x-4 bottom-6 flex justify-center">
              <span className="rounded-md bg-black/75 px-2.5 py-1 text-center text-[13px] leading-snug font-semibold text-white">
                {activeCaption.captionText}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1 border-t border-[#2F3336] px-2 py-1 md:gap-2 md:px-3 md:py-1.5">
        <button
          type="button"
          onClick={() => onSeek(0)}
          aria-label="Jump to start"
          className="flex h-11 w-11 items-center justify-center rounded text-[#71767B] hover:bg-[#16181C] hover:text-[#EFF3F4] md:h-6 md:w-6"
        >
          <SkipBack className="h-4 w-4 md:h-3.5 md:w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onSeek(Math.max(0, playheadFrame - 1))}
          aria-label="Step one frame back"
          className="flex h-11 w-11 items-center justify-center rounded text-[#71767B] hover:bg-[#16181C] hover:text-[#EFF3F4] md:h-6 md:w-6"
        >
          <StepBack className="h-4 w-4 md:h-3.5 md:w-3.5" />
        </button>
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Pause' : 'Play'}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FF6B35] text-white hover:bg-[#FF8254] md:h-7 md:w-7"
        >
          {isPlaying ? (
            <Pause className="h-4 w-4 md:h-3.5 md:w-3.5" />
          ) : (
            <Play className="ml-0.5 h-4 w-4 md:h-3.5 md:w-3.5" />
          )}
        </button>
        <button
          type="button"
          onClick={() => onSeek(Math.min(totalFrames, playheadFrame + 1))}
          aria-label="Step one frame forward"
          className="flex h-11 w-11 items-center justify-center rounded text-[#71767B] hover:bg-[#16181C] hover:text-[#EFF3F4] md:h-6 md:w-6"
        >
          <StepForward className="h-4 w-4 md:h-3.5 md:w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onSeek(totalFrames)}
          aria-label="Jump to end"
          className="flex h-11 w-11 items-center justify-center rounded text-[#71767B] hover:bg-[#16181C] hover:text-[#EFF3F4] md:h-6 md:w-6"
        >
          <SkipForward className="h-4 w-4 md:h-3.5 md:w-3.5" />
        </button>

        <div className="ml-1 flex min-w-0 items-baseline gap-1.5 font-mono md:ml-2 md:gap-2">
          <span className="text-[11px] font-semibold text-[#EFF3F4]">
            {formatTimecode(playheadFrame, fps)}
          </span>
          <span className="hidden text-[9px] text-[#53585E] sm:inline">
            {framesToTicks(playheadFrame, fps).toLocaleString('en-US')} ticks
          </span>
        </div>

        <span className="ml-auto hidden font-mono text-[9px] text-[#53585E] sm:inline">
          {TICKS_PER_SECOND.toLocaleString('en-US')} ticks/s
        </span>
      </div>
    </section>
  )
}
