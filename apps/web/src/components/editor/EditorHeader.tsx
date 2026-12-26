import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ArrowLeft,
  Check,
  Download,
  Film,
  FolderKanban,
  Menu,
  Redo2,
  Sparkles,
  Undo2,
  Upload,
  X,
} from 'lucide-react'
import { quantStudioClient } from '../../lib/platform/client'
import { QuantIdAuthControl } from '../auth/QuantIdAuthControl'
import {
  ASPECT_DIMENSIONS,
  EXPORT_PRESETS,
  formatTimecode,
  TRACK_COLORS,
  type AspectPreset,
  type EditorClip,
  type EditorTrack,
  type ExportPlan,
  type ExportPreset,
} from './types'

export interface EditorHeaderProps {
  projectTitle: string
  onProjectTitleChange: (title: string) => void
  fps: number
  aspect: AspectPreset
  clips: readonly EditorClip[]
  tracks?: readonly EditorTrack[]
  savedAt?: string | null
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

function formatSavedTime(iso?: string | null): string {
  if (!iso) return 'Draft'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return 'Saved'
  return `Saved ${d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })}`
}

function slugifyTitle(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'quantcooks-export'
  )
}

function selectWebmMimeType(): string | null {
  if (typeof MediaRecorder === 'undefined') return null
  const candidates = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ]
  for (const mime of candidates) {
    if (typeof MediaRecorder.isTypeSupported !== 'function' || MediaRecorder.isTypeSupported(mime)) {
      return mime
    }
  }
  return null
}

function renderCanvasFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  frame: number,
  fps: number,
  projectTitle: string,
  clips: readonly EditorClip[],
): void {
  // Pure Obsidian canvas backdrop
  ctx.fillStyle = '#000000'
  ctx.fillRect(0, 0, width, height)

  const grad = ctx.createLinearGradient(0, 0, width, height)
  grad.addColorStop(0, '#0B0D10')
  grad.addColorStop(0.5, '#12151B')
  grad.addColorStop(1, '#090A0D')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, width, height)

  // Subtle broadcast safe frame
  ctx.strokeStyle = 'rgba(47, 51, 54, 0.7)'
  ctx.lineWidth = 2
  ctx.strokeRect(24, 24, width - 48, height - 48)

  // Active video/overlay clips covering the frame
  const activeVideos = clips.filter(
    (clip) =>
      clip.trackType === 'VIDEO' &&
      frame >= clip.startFrame &&
      frame < clip.startFrame + clip.durationFrames,
  )

  if (activeVideos.length > 0) {
    activeVideos.forEach((clip, idx) => {
      const t = clip.transform
      ctx.save()
      ctx.globalAlpha = Math.max(0.05, Math.min(1, t.opacity / 100))
      const centerX = width / 2 + (t.posX / 100) * width
      const centerY = height / 2 + (t.posY / 100) * height
      ctx.translate(centerX, centerY)
      ctx.rotate((t.rotate * Math.PI) / 180)
      const scale = Math.max(0.15, t.scale / 100)
      ctx.scale(scale, scale)

      const boxW = idx === 0 ? width * 0.78 : width * 0.56
      const boxH = idx === 0 ? height * 0.56 : height * 0.16
      ctx.fillStyle = idx === 0 ? 'rgba(22, 24, 28, 0.92)' : 'rgba(255, 107, 53, 0.16)'
      ctx.strokeStyle = idx === 0 ? '#2F3336' : '#FF6B35'
      ctx.lineWidth = 2
      ctx.fillRect(-boxW / 2, -boxH / 2, boxW, boxH)
      ctx.strokeRect(-boxW / 2, -boxH / 2, boxW, boxH)

      ctx.fillStyle = '#EFF3F4'
      ctx.font = `700 ${Math.round(height * 0.036)}px system-ui, sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(clip.name, 0, idx === 0 ? -12 : 0)

      if (idx === 0) {
        ctx.fillStyle = '#71767B'
        ctx.font = `500 ${Math.round(height * 0.02)}px monospace`
        const subtitle =
          clip.effects.length > 0
            ? `${clip.trackId} · ${clip.effects.join(', ')}`
            : `${clip.trackId} · ${projectTitle}`
        ctx.fillText(subtitle, 0, Math.round(height * 0.034))
      }
      ctx.restore()
    })
  } else {
    ctx.fillStyle = '#EFF3F4'
    ctx.font = `700 ${Math.round(height * 0.04)}px system-ui, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(projectTitle, width / 2, height / 2)
  }

  // Active caption track
  const activeCaption = clips.find(
    (clip) =>
      clip.trackType === 'CAPTION' &&
      clip.captionText?.trim() &&
      frame >= clip.startFrame &&
      frame < clip.startFrame + clip.durationFrames,
  )
  if (activeCaption?.captionText) {
    const text = activeCaption.captionText.trim()
    ctx.save()
    ctx.font = `700 ${Math.round(height * 0.036)}px system-ui, sans-serif`
    const metrics = ctx.measureText(text)
    const padX = 28
    const boxW = Math.min(width - 80, metrics.width + padX * 2)
    const boxH = Math.round(height * 0.08)
    const x = (width - boxW) / 2
    const y = height - boxH - Math.round(height * 0.08)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.82)'
    ctx.strokeStyle = TRACK_COLORS.CAPTION
    ctx.lineWidth = 2
    ctx.fillRect(x, y, boxW, boxH)
    ctx.strokeRect(x, y, boxW, boxH)
    ctx.fillStyle = '#FFFFFF'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, width / 2, y + boxH / 2, boxW - 24)
    ctx.restore()
  }

  // Top-left header pill & top-right timecode
  ctx.fillStyle = '#FF6B35'
  ctx.font = `600 ${Math.round(height * 0.02)}px monospace`
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillText('QUANTCOOKS', 42, 40)

  ctx.fillStyle = '#EFF3F4'
  ctx.textAlign = 'right'
  ctx.fillText(formatTimecode(frame, fps), width - 42, 40)
}

export function EditorHeader({
  projectTitle,
  onProjectTitleChange,
  fps,
  aspect,
  clips,
  tracks = [],
  savedAt,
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

  const [rendering, setRendering] = useState(false)
  const [renderProgress, setRenderProgress] = useState(0)
  const [renderStatus, setRenderStatus] = useState<string | null>(null)
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)
  const [downloadName, setDownloadName] = useState<string>('quantcooks-export.webm')
  const [downloadedSize, setDownloadedSize] = useState<number | null>(null)

  const cancelRenderRef = useRef(false)
  const recorderRef = useRef<MediaRecorder | null>(null)

  const preset = EXPORT_PRESETS.find((entry) => entry.id === selected) ?? EXPORT_PRESETS[0]!

  const cleanupDownloadUrl = useCallback(() => {
    setDownloadUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return null
    })
  }, [])

  useEffect(() => {
    return () => {
      cancelRenderRef.current = true
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        try {
          recorderRef.current.stop()
        } catch {
          // Ignore recorder stop errors on unmount.
        }
      }
    }
  }, [])

  const openExport = useCallback(() => {
    setPlan(null)
    setRenderStatus(null)
    setRenderProgress(0)
    setDownloadedSize(null)
    cleanupDownloadUrl()
    setExportOpen(true)
  }, [cleanupDownloadUrl])

  const probeLocalEngine = useCallback(() => {
    setStudioOnline(null)
    quantStudioClient
      .getEngineLaunchPlan('quant-film')
      .then(() => setStudioOnline(true))
      .catch(() => setStudioOnline(false))
  }, [])

  const closeExport = useCallback(() => {
    cancelRenderRef.current = true
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      try {
        recorderRef.current.stop()
      } catch {
        // Ignore stop errors.
      }
    }
    setRendering(false)
    setExportOpen(false)
  }, [])

  useEffect(() => {
    if (!exportOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeExport()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [closeExport, exportOpen])

  const runExportPlan = useCallback(async () => {
    setBusy(true)
    const dims = ASPECT_DIMENSIONS[aspect]
    const localEstimate: ExportPlan = {
      preset: selected,
      width: preset.aspect === '9:16' ? 1080 : dims.width,
      height: preset.aspect === '9:16' ? 1920 : dims.height,
      fps,
      videoCodec: preset.videoCodec,
      audioCodec: preset.audioCodec,
      estimatedBytes: estimateBytes(selected, totalFrames, fps),
    }
    setPlan(localEstimate)
    setBusy(false)
  }, [aspect, fps, preset, selected, totalFrames])

  const downloadTimelineJson = useCallback(() => {
    cleanupDownloadUrl()
    const payload = JSON.stringify(
      {
        title: projectTitle,
        aspect,
        fps,
        totalFrames,
        tracks,
        clips,
        exportedAt: new Date().toISOString(),
      },
      null,
      2,
    )
    const blob = new Blob([payload], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const filename = `${slugifyTitle(projectTitle)}.json`
    setDownloadUrl(url)
    setDownloadName(filename)
    setDownloadedSize(blob.size)
    setRenderStatus(`Timeline JSON ready (${formatBytes(blob.size)})`)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()
  }, [aspect, cleanupDownloadUrl, clips, fps, projectTitle, totalFrames, tracks])

  const renderWebm = useCallback(async () => {
    const mimeType = selectWebmMimeType()
    if (
      typeof document === 'undefined' ||
      !mimeType ||
      typeof HTMLCanvasElement === 'undefined' ||
      typeof HTMLCanvasElement.prototype.captureStream !== 'function'
    ) {
      setRenderStatus(
        'MediaRecorder WebM capture is unavailable in this browser. Use Timeline JSON export below.',
      )
      return
    }

    cleanupDownloadUrl()
    cancelRenderRef.current = false
    setRendering(true)
    setRenderProgress(0)
    setDownloadedSize(null)
    setRenderStatus('Preparing browser WebM canvas encoder...')

    const targetAspect = preset.aspect === '9:16' ? '9:16' : aspect
    const width = targetAspect === '9:16' ? 720 : targetAspect === '1:1' ? 720 : 1280
    const height = targetAspect === '9:16' ? 1280 : targetAspect === '1:1' ? 720 : 720

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      setRendering(false)
      setRenderStatus('2D Canvas context unavailable in this browser.')
      return
    }

    const activeSpan = clips.reduce(
      (max, clip) => Math.max(max, clip.startFrame + clip.durationFrames),
      fps * 4,
    )
    const framesToRender = Math.min(Math.max(fps * 2, activeSpan), fps * 15)
    const renderFps = Math.min(30, Math.max(15, fps))

    const stream = canvas.captureStream(renderFps)
    const chunks: BlobPart[] = []
    let recorder: MediaRecorder
    try {
      recorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: 2_500_000,
      })
    } catch {
      recorder = new MediaRecorder(stream)
    }
    recorderRef.current = recorder

    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) chunks.push(event.data)
    }

    const stopped = new Promise<void>((resolve) => {
      recorder.onstop = () => resolve()
    })

    recorder.start(200)
    const frameIntervalMs = Math.round(1000 / renderFps)

    for (let frame = 0; frame < framesToRender; frame++) {
      if (cancelRenderRef.current) break
      renderCanvasFrame(ctx, width, height, frame, fps, projectTitle, clips)
      const pct = Math.round(((frame + 1) / framesToRender) * 100)
      setRenderProgress(pct)
      setRenderStatus(`Rendering frame ${frame + 1} / ${framesToRender} (${pct}%)`)
      await new Promise((resolve) => window.setTimeout(resolve, frameIntervalMs))
    }

    if (recorder.state !== 'inactive') {
      recorder.stop()
    }
    await stopped
    stream.getTracks().forEach((track) => track.stop())
    recorderRef.current = null
    setRendering(false)

    if (cancelRenderRef.current) {
      setRenderStatus('Render cancelled.')
      setRenderProgress(0)
      return
    }

    const blob = new Blob(chunks, { type: mimeType })
    const url = URL.createObjectURL(blob)
    const filename = `${slugifyTitle(projectTitle)}.webm`
    setDownloadUrl(url)
    setDownloadName(filename)
    setDownloadedSize(blob.size)
    setRenderProgress(100)
    setRenderStatus(`Rendered ${filename} (${formatBytes(blob.size)})`)

    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = filename
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
  }, [aspect, cleanupDownloadUrl, clips, fps, preset.aspect, projectTitle])

  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!menuOpen) return
    const onPointerDown = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  const mediaRecorderSupported =
    typeof window !== 'undefined' &&
    typeof MediaRecorder !== 'undefined' &&
    typeof HTMLCanvasElement !== 'undefined' &&
    typeof HTMLCanvasElement.prototype.captureStream === 'function'

  return (
    <header className="relative flex h-14 shrink-0 items-center gap-1 border-b border-[#2F3336] bg-[#000000] px-2 sm:gap-2 md:h-12 md:gap-3 md:px-3">
      <Link
        to="/"
        aria-label="Back to landing page"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-[#71767B] transition-colors hover:bg-[#16181C] hover:text-[#EFF3F4] md:h-7 md:w-7"
      >
        <ArrowLeft className="h-4 w-4" />
      </Link>

      <div className="hidden shrink-0 items-center gap-2 sm:flex">
        <svg viewBox="0 0 28 28" className="h-6 w-6 shrink-0" aria-hidden="true">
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
        <span className="hidden text-[11px] font-semibold tracking-[0.14em] text-[#FF6B35] uppercase sm:inline">
          QuantCooks
        </span>
      </div>

      <div className="hidden h-4 w-px bg-[#2F3336] sm:block" />

      <input
        value={projectTitle}
        onChange={(event) => onProjectTitleChange(event.target.value)}
        aria-label="Project title"
        spellCheck={false}
        className="h-11 min-w-0 flex-1 rounded-md bg-transparent px-2 text-[13px] font-medium text-[#EFF3F4] outline-none focus:bg-[#16181C] focus:ring-1 focus:ring-[#FF6B35]/40 md:h-8 md:w-48 md:flex-none"
      />

      <span className="hidden shrink-0 rounded-full border border-[#2F3336] bg-[#16181C] px-2 py-0.5 font-mono text-[10px] tracking-wide text-[#71767B] lg:inline-flex">
        {aspect} · {fps}fps
      </span>

      <span
        aria-live="polite"
        className="hidden shrink-0 items-center gap-1 rounded-full border border-[#2F3336] bg-[#16181C]/70 px-2 py-0.5 font-mono text-[10px] text-[#71767B] xl:inline-flex"
      >
        <span className={`h-1.5 w-1.5 rounded-full ${savedAt ? 'bg-[#00BA7C]' : 'bg-[#71767B]'}`} />
        <span>{savedAt ? 'Autosaved' : 'Draft'}</span>
        {savedAt && <span className="text-[#53585E]">· {formatSavedTime(savedAt)}</span>}
      </span>

      <div ref={menuRef} className="relative ml-auto flex shrink-0 items-center gap-1 md:gap-1.5">
        <button
          type="button"
          onClick={() => setMenuOpen((value) => !value)}
          aria-label={menuOpen ? 'Close editor menu' : 'Open editor menu'}
          aria-expanded={menuOpen}
          aria-controls="editor-actions-menu"
          className="flex h-11 w-11 items-center justify-center rounded-md border border-[#2F3336] bg-[#16181C] text-[#EFF3F4] md:hidden"
        >
          {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>

        <div
          id="editor-actions-menu"
          className={`${
            menuOpen ? 'flex' : 'hidden'
          } absolute top-[calc(100%+6px)] right-0 z-50 w-60 flex-col gap-1 rounded-xl border border-[#2F3336] bg-[#16181C] p-2 shadow-2xl md:static md:flex md:w-auto md:flex-row md:items-center md:gap-1.5 md:border-0 md:bg-transparent md:p-0 md:shadow-none`}
        >
          <nav aria-label="Studio destinations" className="flex flex-col gap-1 md:flex-row md:items-center md:gap-1.5">
            <Link
              to="/projects"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-11 items-center gap-2 rounded-md border border-[#2F3336] bg-[#202327]/60 px-3 text-xs font-medium text-[#EFF3F4] transition-colors hover:border-[#3E4247] hover:bg-[#202327] md:h-7 md:min-h-0 md:gap-1 md:px-2.5 md:text-[11px]"
            >
              <FolderKanban className="h-4 w-4 text-[#1D9BF0] md:h-3 md:w-3" />
              <span>Projects</span>
            </Link>
            <Link
              to="/create"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-11 items-center gap-2 rounded-md border border-[#2F3336] bg-[#202327]/60 px-3 text-xs font-medium text-[#EFF3F4] transition-colors hover:border-[#FF6B35]/60 hover:bg-[#202327] md:h-7 md:min-h-0 md:gap-1 md:px-2.5 md:text-[11px]"
            >
              <Sparkles className="h-4 w-4 text-[#FF6B35] md:h-3 md:w-3" />
              <span>AI Studio</span>
            </Link>
          </nav>

          <div className="my-0.5 h-px bg-[#2F3336] md:hidden" />

          <div className="flex flex-col gap-1 md:flex-row md:items-center md:gap-1.5">
            <div className="flex min-h-11 items-center md:min-h-0">
              <QuantIdAuthControl compact />
            </div>

            <button
              type="button"
              onClick={() => {
                onUndo()
                setMenuOpen(false)
              }}
              disabled={!canUndo}
              aria-label="Undo"
              title="Undo (Ctrl+Z)"
              className="flex min-h-11 items-center justify-start gap-2 rounded-md px-3 text-xs text-[#EFF3F4] transition-colors hover:bg-[#202327] disabled:opacity-35 md:h-7 md:min-h-0 md:w-7 md:justify-center md:px-0 md:text-[#71767B] md:hover:bg-[#16181C] md:hover:text-[#EFF3F4]"
            >
              <Undo2 className="h-4 w-4" />
              <span className="md:hidden">Undo</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onRedo()
                setMenuOpen(false)
              }}
              disabled={!canRedo}
              aria-label="Redo"
              title="Redo (Ctrl+Y)"
              className="flex min-h-11 items-center justify-start gap-2 rounded-md px-3 text-xs text-[#EFF3F4] transition-colors hover:bg-[#202327] disabled:opacity-35 md:h-7 md:min-h-0 md:w-7 md:justify-center md:px-0 md:text-[#71767B] md:hover:bg-[#16181C] md:hover:text-[#EFF3F4]"
            >
              <Redo2 className="h-4 w-4" />
              <span className="md:hidden">Redo</span>
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={openExport}
          aria-label="Export Video"
          title="Export Video"
          className="flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-md bg-[#FF6B35] px-0 text-[11px] font-semibold text-white transition-colors hover:bg-[#FF8254] md:h-7 md:min-w-0 md:px-3"
        >
          <Upload className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Export Video</span>
        </button>
      </div>

      {exportOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="export-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-xl border border-[#2F3336] bg-[#16181C] p-5">
            <div className="mb-4 flex items-start justify-between gap-2">
              <div>
                <h2 id="export-dialog-title" className="text-sm font-semibold text-[#EFF3F4]">
                  Export Video
                </h2>
                <p className="mt-0.5 text-[11px] text-[#71767B]">
                  In-browser WebM rendering &amp; LGPL-clean timeline export
                </p>
              </div>
              <button
                type="button"
                onClick={closeExport}
                aria-label="Close export dialog"
                className="flex min-h-11 min-w-11 items-center justify-center rounded-md text-[#71767B] hover:bg-[#202327] hover:text-[#EFF3F4] md:h-7 md:min-h-0 md:w-7 md:min-w-0"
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
                  Export plan ready · {plan.width}x{plan.height} · {plan.fps}fps
                </div>
                <div className="mt-1">
                  {plan.videoCodec} + {plan.audioCodec} · est. {formatBytes(plan.estimatedBytes)}
                </div>
              </div>
            )}

            {(rendering || renderStatus) && (
              <div className="mt-3 rounded-lg border border-[#2F3336] bg-[#000000] p-3">
                <div className="flex items-center justify-between font-mono text-[10px] text-[#EFF3F4]">
                  <span>{renderStatus ?? 'Preparing render...'}</span>
                  <span>{renderProgress}%</span>
                </div>
                <progress
                  value={renderProgress}
                  max={100}
                  className="mt-2 h-1.5 w-full overflow-hidden rounded-full accent-[#FF6B35]"
                />
                {downloadUrl && (
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] text-[#00BA7C]">
                      {downloadName}
                      {downloadedSize ? ` · ${formatBytes(downloadedSize)}` : ''}
                    </span>
                    <a
                      href={downloadUrl}
                      download={downloadName}
                      className="inline-flex items-center gap-1 rounded border border-[#00BA7C]/50 bg-[#00BA7C]/15 px-2 py-1 font-mono text-[10px] font-medium text-[#00BA7C] hover:bg-[#00BA7C]/25"
                    >
                      <Download className="h-3 w-3" />
                      Download again
                    </a>
                  </div>
                )}
              </div>
            )}

            <details className="mt-3 rounded-lg border border-[#2F3336] bg-[#0B0D0E] px-3 py-2 text-[11px]">
              <summary className="cursor-pointer font-mono text-[10px] text-[#71767B] hover:text-[#EFF3F4]">
                Engine &amp; Codec Diagnostics
              </summary>
              <div className="mt-2 space-y-1 border-t border-[#2F3336]/60 pt-2 font-mono text-[10px] text-[#71767B]">
                <div>
                  Encoder chain: LGPL-2.1 clean (VP9, AV1, OpenH264, Opus, FLAC, AAC-Free)
                </div>
                <div>
                  Browser MediaRecorder:{' '}
                  <span className={mediaRecorderSupported ? 'text-[#00BA7C]' : 'text-[#F59E0B]'}>
                    {mediaRecorderSupported ? 'Supported' : 'Unavailable'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span>
                    QuantCooks local daemon:{' '}
                    <span className={studioOnline === true ? 'text-[#00BA7C]' : 'text-[#71767B]'}>
                      {studioOnline === null
                        ? 'Standby (using browser WebM render)'
                        : studioOnline
                          ? 'Connected (:4260)'
                          : 'Offline (using local browser render)'}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={probeLocalEngine}
                    className="rounded border border-[#2F3336] px-2 py-0.5 text-[10px] text-[#EFF3F4] hover:border-[#FF6B35]/60"
                  >
                    Check Local Engine (:4260)
                  </button>
                </div>
              </div>
            </details>

            <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={downloadTimelineJson}
                className="min-h-11 rounded-md border border-[#2F3336] px-3 text-[11px] font-medium text-[#71767B] hover:bg-[#202327] hover:text-[#EFF3F4] md:h-7 md:min-h-0"
              >
                Timeline (.json)
              </button>
              <button
                type="button"
                onClick={closeExport}
                className="min-h-11 rounded-md border border-[#2F3336] px-3 text-[11px] font-medium text-[#EFF3F4] hover:bg-[#202327] md:h-7 md:min-h-0"
              >
                {rendering ? 'Cancel' : 'Close'}
              </button>
              <button
                type="button"
                onClick={() => void runExportPlan()}
                disabled={busy || rendering}
                className="min-h-11 rounded-md border border-[#2F3336] bg-[#202327] px-3 text-[11px] font-semibold text-[#EFF3F4] hover:bg-[#2A2E33] disabled:opacity-50 md:h-7 md:min-h-0"
              >
                {busy ? 'Planning...' : 'Plan Export'}
              </button>
              <button
                type="button"
                onClick={() => void renderWebm()}
                disabled={rendering}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-md bg-[#FF6B35] px-3 text-[11px] font-semibold text-white hover:bg-[#FF8254] disabled:opacity-50 md:h-7 md:min-h-0"
              >
                <Film className="h-3.5 w-3.5" />
                <span>{rendering ? `Rendering ${renderProgress}%` : 'Render & Download WebM'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
