/**
 * QuantCooks Editor — Core Types & Frame/Tick Arithmetic
 *
 * MediaTime is integer ticks at 120,000 ticks/second (evenly divisible by
 * 23.976, 24, 25, 29.97, 30, 50, 60, 120 and 240 fps), matching the
 * QuantStudio TimelineStudioEngine contract.
 */

export const TICKS_PER_SECOND = 120_000;

export type TrackType = 'VIDEO' | 'AUDIO' | 'CAPTION';
export type AspectPreset = '16:9' | '9:16' | '1:1';
export type BlendMode = 'normal' | 'screen' | 'multiply' | 'overlay';
export type ExportPreset =
  | 'youtube-4k'
  | 'shorts-916'
  | 'prores-422'
  | 'web-mp4';
export type MediaKind = 'video' | 'audio' | 'image';

export interface MediaAsset {
  readonly id: string;
  readonly name: string;
  readonly kind: MediaKind;
  readonly url: string;
  readonly durationSeconds: number;
  readonly width?: number;
  readonly height?: number;
  readonly bytes?: number;
}

export interface ClipTransform {
  posX: number;
  posY: number;
  scale: number;
  rotate: number;
  opacity: number;
  blendMode: BlendMode;
  speed: number;
  volume: number;
  muted: boolean;
}

export interface EditorClip {
  readonly id: string;
  readonly trackId: string;
  readonly trackType: TrackType;
  readonly assetId: string | null;
  readonly name: string;
  startFrame: number;
  durationFrames: number;
  transform: ClipTransform;
  captionText?: string;
  readonly effects: string[];
}

export interface EditorTrack {
  readonly id: string;
  readonly name: string;
  readonly type: TrackType;
  readonly index: number;
  muted: boolean;
  locked: boolean;
}

export interface ExportPlan {
  readonly preset: ExportPreset;
  readonly width: number;
  readonly height: number;
  readonly fps: number;
  readonly videoCodec: 'vp9' | 'av1' | 'openh264' | 'prores';
  readonly audioCodec: 'opus' | 'aac' | 'flac';
  readonly estimatedBytes: number;
}

export const ASPECT_DIMENSIONS: Record<
  AspectPreset,
  { width: number; height: number }
> = {
  '16:9': { width: 3840, height: 2160 },
  '9:16': { width: 1080, height: 1920 },
  '1:1': { width: 1440, height: 1440 },
};

export const EXPORT_PRESETS: ReadonlyArray<{
  readonly id: ExportPreset;
  readonly title: string;
  readonly subtitle: string;
  readonly aspect: AspectPreset;
  readonly videoCodec: ExportPlan['videoCodec'];
  readonly audioCodec: ExportPlan['audioCodec'];
}> = [
  {
    id: 'youtube-4k',
    title: 'YouTube 4K',
    subtitle: '3840 x 2160 · 30fps · VP9 / AV1 · Rec.709',
    aspect: '16:9',
    videoCodec: 'vp9',
    audioCodec: 'opus',
  },
  {
    id: 'shorts-916',
    title: 'Shorts / Reels 9:16',
    subtitle: '1080 x 1920 · 30fps · H.264 · Opus',
    aspect: '9:16',
    videoCodec: 'openh264',
    audioCodec: 'opus',
  },
  {
    id: 'prores-422',
    title: 'ProRes 422',
    subtitle: '1920 x 1080 · 30fps · ProRes · FLAC',
    aspect: '16:9',
    videoCodec: 'prores',
    audioCodec: 'flac',
  },
  {
    id: 'web-mp4',
    title: 'H.264 Web MP4',
    subtitle: '1280 x 720 · 30fps · H.264 · AAC',
    aspect: '16:9',
    videoCodec: 'openh264',
    audioCodec: 'aac',
  },
];

/** Frame index -> 120,000-tick MediaTime. Exact integer arithmetic. */
export function framesToTicks(frame: number, fps: number): number {
  if (!Number.isFinite(frame) || !Number.isFinite(fps) || fps <= 0) return 0;
  return Math.round((frame * TICKS_PER_SECOND) / fps);
}

/** 120,000-tick MediaTime -> frame index. */
export function ticksToFrames(ticks: number, fps: number): number {
  if (!Number.isFinite(ticks) || !Number.isFinite(fps) || fps <= 0) return 0;
  return Math.floor((ticks * fps) / TICKS_PER_SECOND);
}

/** Frame index -> HH:MM:SS:FF timecode. */
export function formatTimecode(frame: number, fps: number): string {
  const safeFps = fps > 0 ? Math.round(fps) : 30;
  const safeFrame = Math.max(0, Math.floor(frame));
  const totalSeconds = Math.floor(safeFrame / safeFps);
  const frames = safeFrame % safeFps;
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const hours = Math.floor(totalSeconds / 3600);
  const pad = (value: number, size = 2) => String(value).padStart(size, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}:${pad(frames)}`;
}

export function secondsToFrames(seconds: number, fps: number): number {
  if (!Number.isFinite(seconds) || fps <= 0) return 0;
  return Math.max(1, Math.round(seconds * fps));
}

export function createDefaultTransform(): ClipTransform {
  return {
    posX: 0,
    posY: 0,
    scale: 100,
    rotate: 0,
    opacity: 100,
    blendMode: 'normal',
    speed: 1,
    volume: 100,
    muted: false,
  };
}

export const TRACK_COLORS: Record<TrackType, string> = {
  VIDEO: '#FF6B35',
  AUDIO: '#00BA7C',
  CAPTION: '#A855F7',
};
