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
  createDefaultTransform,
  secondsToFrames,
  type AspectPreset,
  type ClipTransform,
  type EditorClip,
  type EditorTrack,
  type MediaAsset,
} from '../components/editor/types'

export const Route = createFileRoute('/editor')({
  validateSearch: (search: Record<string, unknown>): { template?: string } => ({
    template: typeof search.template === 'string' ? search.template : undefined,
  }),
  component: Editor,
})

const FPS = 30
const DEFAULT_TOTAL_FRAMES = FPS * 60

interface EditorProject {
  tracks: EditorTrack[]
  clips: EditorClip[]
}

const TEMPLATE_ASPECT: Record<string, AspectPreset> = {
  shorts: '9:16',
  reels: '9:16',
  cinema: '16:9',
  youtube: '16:9',
  podcast: '16:9',
  captions: '16:9',
}

function baseTracks(): EditorTrack[] {
  return [
    { id: 'V2', name: 'Overlay', type: 'VIDEO', index: 0, muted: false, locked: false },
    { id: 'V1', name: 'Main Video', type: 'VIDEO', index: 1, muted: false, locked: false },
    { id: 'A1', name: 'Primary Audio', type: 'AUDIO', index: 2, muted: false, locked: false },
    { id: 'A2', name: 'BGM / SFX', type: 'AUDIO', index: 3, muted: false, locked: false },
    { id: 'C1', name: 'Subtitles', type: 'CAPTION', index: 4, muted: false, locked: false },
  ]
}

function baseClips(template?: string): EditorClip[] {
  const hook =
    template === 'shorts' || template === 'reels'
      ? 'Wait for the drop.'
      : 'Three minutes that change the edit.'
  return [
    {
      id: 'clip-open',
      trackId: 'V1',
      trackType: 'VIDEO',
      assetId: null,
      name: 'Opening Shot',
      startFrame: 0,
      durationFrames: FPS * 6,
      transform: createDefaultTransform(),
      effects: [],
    },
    {
      id: 'clip-main',
      trackId: 'V1',
      trackType: 'VIDEO',
      assetId: null,
      name: 'Main Sequence',
      startFrame: FPS * 6,
      durationFrames: FPS * 14,
      transform: createDefaultTransform(),
      effects: [],
    },
    {
      id: 'clip-overlay',
      trackId: 'V2',
      trackType: 'VIDEO',
      assetId: null,
      name: 'Lower Third',
      startFrame: FPS * 8,
      durationFrames: FPS * 5,
      transform: { ...createDefaultTransform(), posY: 32, scale: 60 },
      effects: [],
    },
    {
      id: 'clip-bed',
      trackId: 'A2',
      trackType: 'AUDIO',
      assetId: null,
      name: 'Neon Drift',
      startFrame: 0,
      durationFrames: FPS * 20,
      transform: { ...createDefaultTransform(), volume: 45 },
      effects: [],
    },
    {
      id: 'clip-caption',
      trackId: 'C1',
      trackType: 'CAPTION',
      assetId: null,
      name: 'Caption 1',
      startFrame: FPS * 2,
      durationFrames: FPS * 4,
      transform: createDefaultTransform(),
      captionText: hook,
      effects: [],
    },
  ]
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
  const template = search.template

  const [aspect, setAspect] = useState<AspectPreset>(
    template ? (TEMPLATE_ASPECT[template] ?? '16:9') : '16:9',
  )
  const [projectTitle, setProjectTitle] = useState('Untitled QuantCooks Project')
  const [project, setProject] = useState<EditorProject>(() => ({
    tracks: baseTracks(),
    clips: baseClips(template),
  }))
  const [assets, setAssets] = useState<MediaAsset[]>([])
  const [selectedClipId, setSelectedClipId] = useState<string | null>(null)
  const [playheadFrame, setPlayheadFrame] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [snapEnabled, setSnapEnabled] = useState(true)
  const [rippleEnabled, setRippleEnabled] = useState(false)
  const [proxyMode, setProxyMode] = useState(false)
  const [history, setHistory] = useState<EditorProject[]>([])
  const [future, setFuture] = useState<EditorProject[]>([])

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
        canUndo={history.length > 0}
        canRedo={future.length > 0}
        totalFrames={totalFrames}
        onUndo={undo}
        onRedo={redo}
      />

      <div className="min-h-0 min-w-0 flex-1">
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
