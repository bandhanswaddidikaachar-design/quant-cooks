import { requireSignIn } from '../lib/auth/gate'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '#/components/ui/resizable.tsx'
import { EditorHeader } from '../components/editor/EditorHeader'
import { MediaBrowser } from '../components/editor/MediaBrowser'
import { VideoPreviewPlayer } from '../components/editor/VideoPreviewPlayer'
import { InspectorPanel } from '../components/editor/InspectorPanel'
import { MultiTrackTimeline } from '../components/editor/MultiTrackTimeline'
import { artcraftBridge } from '../lib/engine/artcraft-bridge'
import { quantStudioClient } from '../lib/platform/client'
import {
  DEFAULT_PROJECT_FPS,
  createBaseTracks,
  generateProjectId,
  latestProjectId,
  loadProject,
  resolveTemplateAspect,
  saveProject,
} from '../lib/storage/projects'
import {
  createDefaultTransform,
  secondsToFrames,
  type AspectPreset,
  type ClipTransform,
  type EditorClip,
  type EditorTrack,
  type MediaAsset,
} from '../components/editor/types'

export const Route = createFileRoute('/editor')({
  beforeLoad: ({ location }) => requireSignIn(location.href),
  validateSearch: (search: Record<string, unknown>): { project?: string; template?: string } => ({
    project: typeof search.project === 'string' ? search.project : undefined,
    template: typeof search.template === 'string' ? search.template : undefined,
  }),
  component: Editor,
})

const FPS = DEFAULT_PROJECT_FPS
const DEFAULT_TOTAL_FRAMES = FPS * 30

interface EditorProject {
  tracks: EditorTrack[]
  clips: EditorClip[]
}

function cloneProject(project: EditorProject): EditorProject {
  return {
    tracks: project.tracks.map((track) => ({ ...track })),
    clips: project.clips.map((clip) => ({
      ...clip,
      transform: { ...clip.transform },
      effects: [...clip.effects],
    })),
  }
}

function Editor() {
  const search = Route.useSearch()
  const requestedProjectId = search.project
  const template = search.template

  const [projectId, setProjectId] = useState<string>(requestedProjectId ?? '')
  const [savedAt, setSavedAt] = useState<string | null>(null)
  const hydratedRef = useRef(false)
  const [aspect, setAspect] = useState<AspectPreset>(resolveTemplateAspect(template))
  const [projectTitle, setProjectTitle] = useState('Untitled QuantCooks Project')
  const [project, setProject] = useState<EditorProject>(() => ({
    tracks: createBaseTracks(),
    clips: [],
  }))
  const [assets, setAssets] = useState<MediaAsset[]>([])
  const [selectedClipId, setSelectedClipId] = useState<string | null>(null)
  const [playheadFrame, setPlayheadFrame] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [snapEnabled, setSnapEnabled] = useState(true)
  const [rippleEnabled, setRippleEnabled] = useState(false)
  const [proxyMode, setProxyMode] = useState(false)
  const [mobilePane, setMobilePane] = useState<'stage' | 'media' | 'inspector'>('stage')
  const [history, setHistory] = useState<EditorProject[]>([])
  const [future, setFuture] = useState<EditorProject[]>([])

  // Client-only hydration from localStorage so SSR stays deterministic.
  useEffect(() => {
    // A reload or a bare /editor link reopens the latest project instead of adding one.
    const wantedId = requestedProjectId ?? latestProjectId(template)
    if (wantedId) {
      const existing = loadProject(wantedId)
      if (existing) {
        setProjectId(existing.id)
        setProjectTitle(existing.title)
        setAspect(existing.aspect)
        setProject({ tracks: existing.tracks, clips: existing.clips })
        setSavedAt(existing.updatedAt)
        hydratedRef.current = true
        return
      }
      setProjectId(wantedId)
    } else if (!projectId) {
      setProjectId(generateProjectId())
    }
    hydratedRef.current = true
  }, [requestedProjectId])

  // Debounced autosave to quantcooks.projects.v1 in localStorage.
  useEffect(() => {
    if (!hydratedRef.current || !projectId) return
    const timer = window.setTimeout(() => {
      const stamp = new Date().toISOString()
      saveProject({
        id: projectId,
        title: projectTitle,
        aspect,
        fps: FPS,
        template: template ?? loadProject(projectId)?.template,
        updatedAt: stamp,
        tracks: project.tracks,
        clips: project.clips,
      })
      setSavedAt(stamp)
    }, 500)
    return () => window.clearTimeout(timer)
  }, [aspect, project, projectId, projectTitle, template])

  const totalFrames = useMemo(() => {
    const end = project.clips.reduce(
      (max, clip) => Math.max(max, clip.startFrame + clip.durationFrames),
      DEFAULT_TOTAL_FRAMES,
    )
    return end + FPS * 2
  }, [project.clips])

  const selectedClip = useMemo(
    () => project.clips.find((clip) => clip.id === selectedClipId) ?? null,
    [project.clips, selectedClipId],
  )

  /** Commit a mutation with an undo checkpoint. */
  const mutate = useCallback(
    (updater: (draft: EditorProject) => void) => {
      setProject((current) => {
        setHistory((stack) => [...stack.slice(-49), cloneProject(current)])
        setFuture([])
        const draft = cloneProject(current)
        updater(draft)
        return draft
      })
    },
    [],
  )

  const undo = useCallback(() => {
    setHistory((stack) => {
      if (stack.length === 0) return stack
      const previous = stack[stack.length - 1]!
      setProject((current) => {
        setFuture((redo) => [...redo, cloneProject(current)])
        return previous
      })
      return stack.slice(0, -1)
    })
  }, [])

  const redo = useCallback(() => {
    setFuture((stack) => {
      if (stack.length === 0) return stack
      const next = stack[stack.length - 1]!
      setProject((current) => {
        setHistory((undoStack) => [...undoStack.slice(-49), cloneProject(current)])
        return next
      })
      return stack.slice(0, -1)
    })
  }, [])

  const togglePlay = useCallback(() => setIsPlaying((value) => !value), [])

  const seek = useCallback(
    (frame: number) => setPlayheadFrame(Math.max(0, Math.min(totalFrames, frame))),
    [totalFrames],
  )

  // Playback clock.
  const rafRef = useRef<number | null>(null)
  const lastTickRef = useRef<number>(0)
  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
      lastTickRef.current = 0
      return
    }
    const tick = (now: number) => {
      if (lastTickRef.current === 0) lastTickRef.current = now
      const elapsed = (now - lastTickRef.current) / 1000
      if (elapsed >= 1 / FPS) {
        lastTickRef.current = now
        setPlayheadFrame((frame) => {
          const next = frame + Math.max(1, Math.round(elapsed * FPS))
          if (next >= totalFrames) {
            setIsPlaying(false)
            return totalFrames
          }
          return next
        })
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
      lastTickRef.current = 0
    }
  }, [isPlaying, totalFrames])

  // Engine + backend warm-up.
  useEffect(() => {
    void artcraftBridge.attachAllEngines()
    quantStudioClient.getBaseUrl()
  }, [])

  const addCaptionClip = useCallback(() => {
    mutate((draft) => {
      draft.clips.push({
        id: `clip-${Date.now()}`,
        trackId: 'C1',
        trackType: 'CAPTION',
        assetId: null,
        name: `Caption ${draft.clips.filter((clip) => clip.trackType === 'CAPTION').length + 1}`,
        startFrame: playheadFrame,
        durationFrames: FPS * 3,
        transform: createDefaultTransform(),
        captionText: 'New caption',
        effects: [],
      })
    })
  }, [mutate, playheadFrame])

  const splitAtPlayhead = useCallback(() => {
    mutate((draft) => {
      const index = draft.clips.findIndex((clip) => clip.id === selectedClipId)
      const target = index >= 0 ? draft.clips[index] : undefined
      if (!target) return
      const offset = playheadFrame - target.startFrame
      if (offset <= 0 || offset >= target.durationFrames) return
      const tail: EditorClip = {
        ...target,
        id: `${target.id}-b${Date.now().toString(36)}`,
        startFrame: playheadFrame,
        durationFrames: target.durationFrames - offset,
        transform: { ...target.transform },
        effects: [...target.effects],
      }
      target.durationFrames = offset
      draft.clips.push(tail)
    })
  }, [mutate, playheadFrame, selectedClipId])

  const deleteSelected = useCallback(() => {
    if (!selectedClipId) return
    mutate((draft) => {
      draft.clips = draft.clips.filter((clip) => clip.id !== selectedClipId)
    })
    setSelectedClipId(null)
  }, [mutate, selectedClipId])

  const moveClip = useCallback(
    (clipId: string, deltaFrames: number) => {
      mutate((draft) => {
        const clip = draft.clips.find((entry) => entry.id === clipId)
        if (!clip) return
        clip.startFrame = Math.max(0, clip.startFrame + deltaFrames)
      })
    },
    [mutate],
  )

  const trimClip = useCallback(
    (clipId: string, edge: 'start' | 'end', deltaFrames: number) => {
      mutate((draft) => {
        const clip = draft.clips.find((entry) => entry.id === clipId)
        if (!clip) return
        if (edge === 'start') {
          const nextStart = Math.max(0, clip.startFrame + deltaFrames)
          const shift = nextStart - clip.startFrame
          clip.startFrame = nextStart
          clip.durationFrames = Math.max(2, clip.durationFrames - shift)
        } else {
          clip.durationFrames = Math.max(2, clip.durationFrames + deltaFrames)
        }
      })
    },
    [mutate],
  )

  const patchTransform = useCallback(
    (clipId: string, patch: Partial<ClipTransform>) => {
      mutate((draft) => {
        const clip = draft.clips.find((entry) => entry.id === clipId)
        if (clip) clip.transform = { ...clip.transform, ...patch }
      })
    },
    [mutate],
  )

  const patchCaption = useCallback(
    (clipId: string, text: string) => {
      mutate((draft) => {
        const clip = draft.clips.find((entry) => entry.id === clipId)
        if (clip) clip.captionText = text
      })
    },
    [mutate],
  )

  const applyEffect = useCallback(
    (effectId: string, label: string) => {
      if (!selectedClipId) return
      mutate((draft) => {
        const clip = draft.clips.find((entry) => entry.id === selectedClipId)
        if (clip && !clip.effects.includes(label)) clip.effects.push(label)
      })
      void artcraftBridge.sendCommand('quant-motion', effectId, { clipId: selectedClipId })
    },
    [mutate, selectedClipId],
  )

  const removeEffect = useCallback(
    (clipId: string, effect: string) => {
      mutate((draft) => {
        const clip = draft.clips.find((entry) => entry.id === clipId)
        if (!clip) return
        const next =
          effect === '*'
            ? []
            : clip.effects.filter((entry) => entry !== effect)
        clip.effects.splice(0, clip.effects.length, ...next)
      })
    },
    [mutate],
  )

  const addKeyframe = useCallback(
    (clipId: string) => {
      void artcraftBridge.sendCommand('quant-motion', 'add-keyframe', {
        clipId,
        frame: playheadFrame,
      })
    },
    [playheadFrame],
  )

  const importAsset = useCallback((asset: MediaAsset) => {
    setAssets((current) => [...current, asset])
  }, [])

  const removeAsset = useCallback((assetId: string) => {
    setAssets((current) => {
      const target = current.find((asset) => asset.id === assetId)
      if (target) URL.revokeObjectURL(target.url)
      return current.filter((asset) => asset.id !== assetId)
    })
  }, [])

  const addAssetToTimeline = useCallback(
    (asset: MediaAsset) => {
      const trackId = asset.kind === 'audio' ? 'A1' : 'V1'
      const trackType = asset.kind === 'audio' ? 'AUDIO' : 'VIDEO'
      mutate((draft) => {
        draft.clips.push({
          id: `clip-${Date.now()}`,
          trackId,
          trackType,
          assetId: asset.id,
          name: asset.name,
          startFrame: playheadFrame,
          durationFrames: secondsToFrames(asset.durationSeconds, FPS),
          transform: createDefaultTransform(),
          effects: [],
        })
      })
    },
    [mutate, playheadFrame],
  )

  const addTitle = useCallback(
    (preset: string) => {
      const label =
        preset === 'kinetic-caption'
          ? 'Kinetic Caption'
          : preset === 'lower-third'
            ? 'Lower Third'
            : 'Bold Hook'
      mutate((draft) => {
        draft.clips.push({
          id: `clip-${Date.now()}`,
          trackId: preset === 'lower-third' ? 'V2' : 'C1',
          trackType: preset === 'lower-third' ? 'VIDEO' : 'CAPTION',
          assetId: null,
          name: label,
          startFrame: playheadFrame,
          durationFrames: FPS * 4,
          transform: createDefaultTransform(),
          captionText: preset === 'lower-third' ? undefined : label,
          effects: [],
        })
      })
    },
    [mutate, playheadFrame],
  )

  const toggleTrackMute = useCallback(
    (trackId: string) => {
      mutate((draft) => {
        const track = draft.tracks.find((entry) => entry.id === trackId)
        if (track) track.muted = !track.muted
      })
    },
    [mutate],
  )

  const toggleTrackLock = useCallback(
    (trackId: string) => {
      mutate((draft) => {
        const track = draft.tracks.find((entry) => entry.id === trackId)
        if (track) track.locked = !track.locked
      })
    },
    [mutate],
  )

  // Keyboard shortcuts.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return
      }
      const meta = event.ctrlKey || event.metaKey
      if (meta && event.key.toLowerCase() === 'z') {
        event.preventDefault()
        if (event.shiftKey) redo()
        else undo()
        return
      }
      if (meta && event.key.toLowerCase() === 'y') {
        event.preventDefault()
        redo()
        return
      }
      if (event.code === 'Space') {
        event.preventDefault()
        togglePlay()
        return
      }
      if (event.key.toLowerCase() === 's' && !meta) {
        event.preventDefault()
        splitAtPlayhead()
        return
      }
      if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault()
        deleteSelected()
        return
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        seek(playheadFrame - 1)
        return
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        seek(playheadFrame + 1)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [deleteSelected, playheadFrame, redo, seek, splitAtPlayhead, togglePlay, undo])

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#000000] text-[#EFF3F4]">
      <EditorHeader
        projectTitle={projectTitle}
        onProjectTitleChange={setProjectTitle}
        fps={FPS}
        aspect={aspect}
        clips={project.clips}
        tracks={project.tracks}
        savedAt={savedAt}
        canUndo={history.length > 0}
        canRedo={future.length > 0}
        totalFrames={totalFrames}
        onUndo={undo}
        onRedo={redo}
      />

      <nav
        aria-label="Editor panels"
        className="flex shrink-0 border-b border-[#2F3336] bg-[#0B0D0E] px-2 py-1.5 gap-1.5 md:hidden"
      >
        {(
          [
            ['stage', 'Stage & Timeline'],
            ['media', 'Media & Apps'],
            ['inspector', 'Inspector'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setMobilePane(id)}
            aria-pressed={mobilePane === id}
            className={`min-h-11 flex-1 rounded-lg border px-2 text-xs font-semibold transition-colors ${
              mobilePane === id
                ? 'border-[#FF6B35] bg-[#FF6B35]/15 text-[#EFF3F4]'
                : 'border-[#2F3336] bg-[#16181C] text-[#71767B]'
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col md:hidden">
        {mobilePane === 'stage' && (
          <>
            <div className="min-h-0 flex-[4] overflow-hidden border-b border-[#2F3336]">
              <VideoPreviewPlayer
                assets={assets}
                clips={project.clips}
                playheadFrame={playheadFrame}
                totalFrames={totalFrames}
                isPlaying={isPlaying}
                fps={FPS}
                aspect={aspect}
                proxyMode={proxyMode}
                onTogglePlay={togglePlay}
                onSeek={seek}
                onSetAspect={setAspect}
                onToggleProxy={() => setProxyMode((value) => !value)}
              />
            </div>
            <div className="min-h-0 flex-[5] overflow-hidden">
              <MultiTrackTimeline
                tracks={project.tracks}
                clips={project.clips}
                playheadFrame={playheadFrame}
                totalFrames={totalFrames}
                fps={FPS}
                zoom={zoom}
                snapEnabled={snapEnabled}
                rippleEnabled={rippleEnabled}
                selectedClipId={selectedClipId}
                onSeek={seek}
                onSetZoom={setZoom}
                onToggleSnap={() => setSnapEnabled((value) => !value)}
                onToggleRipple={() => setRippleEnabled((value) => !value)}
                onSplitAtPlayhead={splitAtPlayhead}
                onDeleteSelected={deleteSelected}
                onAddCaptionClip={addCaptionClip}
                onSelectClip={setSelectedClipId}
                onMoveClip={moveClip}
                onTrimClip={trimClip}
                onToggleMute={toggleTrackMute}
                onToggleLock={toggleTrackLock}
              />
            </div>
          </>
        )}
        {mobilePane === 'media' && (
          <div className="min-h-0 flex-1 overflow-auto">
            <MediaBrowser
              assets={assets}
              selectedClipId={selectedClipId}
              onImportAsset={importAsset}
              onRemoveAsset={removeAsset}
              onAddAssetToTimeline={addAssetToTimeline}
              onApplyEffect={applyEffect}
              onAddTitle={addTitle}
            />
          </div>
        )}
        {mobilePane === 'inspector' && (
          <div className="min-h-0 flex-1 overflow-auto">
            <InspectorPanel
              selectedClip={selectedClip}
              fps={FPS}
              aspect={aspect}
              totalFrames={totalFrames}
              onPatchTransform={patchTransform}
              onPatchCaption={patchCaption}
              onRemoveEffect={removeEffect}
              onAddKeyframe={addKeyframe}
            />
          </div>
        )}
      </div>

      <div className="hidden min-h-0 min-w-0 flex-1 md:block">
        <ResizablePanelGroup orientation="vertical" className="h-full w-full">
          <ResizablePanel defaultSize="62%" minSize="30%" className="min-h-0 min-w-0">
            <ResizablePanelGroup orientation="horizontal" className="h-full w-full">
              <ResizablePanel defaultSize="24%" minSize="16%" maxSize="42%" className="min-h-0 min-w-0">
                <MediaBrowser
                  assets={assets}
                  selectedClipId={selectedClipId}
                  onImportAsset={importAsset}
                  onRemoveAsset={removeAsset}
                  onAddAssetToTimeline={addAssetToTimeline}
                  onApplyEffect={applyEffect}
                  onAddTitle={addTitle}
                />
              </ResizablePanel>
              <ResizableHandle withHandle />
              <ResizablePanel defaultSize="50%" minSize="28%" className="min-h-0 min-w-0">
                <VideoPreviewPlayer
                  assets={assets}
                  clips={project.clips}
                  playheadFrame={playheadFrame}
                  totalFrames={totalFrames}
                  isPlaying={isPlaying}
                  fps={FPS}
                  aspect={aspect}
                  proxyMode={proxyMode}
                  onTogglePlay={togglePlay}
                  onSeek={seek}
                  onSetAspect={setAspect}
                  onToggleProxy={() => setProxyMode((value) => !value)}
                />
              </ResizablePanel>
              <ResizableHandle withHandle />
              <ResizablePanel defaultSize="26%" minSize="16%" maxSize="42%" className="min-h-0 min-w-0">
                <InspectorPanel
                  selectedClip={selectedClip}
                  fps={FPS}
                  aspect={aspect}
                  totalFrames={totalFrames}
                  onPatchTransform={patchTransform}
                  onPatchCaption={patchCaption}
                  onRemoveEffect={removeEffect}
                  onAddKeyframe={addKeyframe}
                />
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize="38%" minSize="18%" className="min-h-0 min-w-0">
            <MultiTrackTimeline
              tracks={project.tracks}
              clips={project.clips}
              playheadFrame={playheadFrame}
              totalFrames={totalFrames}
              fps={FPS}
              zoom={zoom}
              snapEnabled={snapEnabled}
              rippleEnabled={rippleEnabled}
              selectedClipId={selectedClipId}
              onSeek={seek}
              onSetZoom={setZoom}
              onToggleSnap={() => setSnapEnabled((value) => !value)}
              onToggleRipple={() => setRippleEnabled((value) => !value)}
              onSplitAtPlayhead={splitAtPlayhead}
              onDeleteSelected={deleteSelected}
              onAddCaptionClip={addCaptionClip}
              onSelectClip={setSelectedClipId}
              onMoveClip={moveClip}
              onTrimClip={trimClip}
              onToggleMute={toggleTrackMute}
              onToggleLock={toggleTrackLock}
            />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  )
}
