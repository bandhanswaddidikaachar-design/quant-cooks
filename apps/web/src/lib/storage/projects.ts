import type {
  AspectPreset,
  EditorClip,
  EditorTrack,
} from '../../components/editor/types';

export const PROJECTS_STORAGE_KEY = 'quantcooks.projects.v1';
export const DEFAULT_PROJECT_FPS = 30;

export interface QuantCooksProjectRecord {
  id: string;
  title: string;
  aspect: AspectPreset;
  fps: number;
  template?: string;
  updatedAt: string;
  tracks: EditorTrack[];
  clips: EditorClip[];
}

export interface CreateProjectOptions {
  aspect?: AspectPreset;
  captionText?: string;
  durationSeconds?: number;
  styleLabel?: string;
  mode?: 'video' | 'image' | 'audio';
}

const TEMPLATE_CONFIG: Readonly<
  Record<string, { readonly title: string; readonly aspect: AspectPreset; readonly hook: string }>
> = {
  youtube: {
    title: 'YouTube 4K Cut',
    aspect: '16:9',
    hook: 'Three minutes that change the edit.',
  },
  youtube_16_9: {
    title: 'YouTube 4K Cut',
    aspect: '16:9',
    hook: 'Three minutes that change the edit.',
  },
  shorts: {
    title: 'Shorts / Reels 9:16',
    aspect: '9:16',
    hook: 'Wait for the drop.',
  },
  shorts_9_16: {
    title: 'Shorts / Reels 9:16',
    aspect: '9:16',
    hook: 'Wait for the drop.',
  },
  reels: {
    title: 'Reels 9:16 Vertical',
    aspect: '9:16',
    hook: 'Wait for the drop.',
  },
  podcast: {
    title: 'Podcast Split Studio',
    aspect: '16:9',
    hook: 'Episode 01 — Sovereign Audio Cut.',
  },
  podcast_split: {
    title: 'Podcast Split Studio',
    aspect: '16:9',
    hook: 'Episode 01 — Sovereign Audio Cut.',
  },
  cinema: {
    title: 'Cinema Grade 4K',
    aspect: '16:9',
    hook: 'Act I — ACES Film Horizon.',
  },
  captions: {
    title: 'Kinetic Captions Cut',
    aspect: '16:9',
    hook: 'Word-accurate kinetic captions.',
  },
  kinetic_captions: {
    title: 'Kinetic Captions Cut',
    aspect: '16:9',
    hook: 'Word-accurate kinetic captions.',
  },
};

export function resolveTemplateAspect(template?: string): AspectPreset {
  if (!template) return '16:9';
  return TEMPLATE_CONFIG[template]?.aspect ?? '16:9';
}

export function createBaseTracks(): EditorTrack[] {
  return [
    { id: 'V2', name: 'Overlay', type: 'VIDEO', index: 0, muted: false, locked: false },
    { id: 'V1', name: 'Main Video', type: 'VIDEO', index: 1, muted: false, locked: false },
    { id: 'A1', name: 'Primary Audio', type: 'AUDIO', index: 2, muted: false, locked: false },
    { id: 'A2', name: 'BGM / SFX', type: 'AUDIO', index: 3, muted: false, locked: false },
    { id: 'C1', name: 'Subtitles', type: 'CAPTION', index: 4, muted: false, locked: false },
  ];
}

// Legacy demo/mock clips that earlier builds seeded into every new project.
// They reference no imported media (assetId: null), so they are stripped on read.
const LEGACY_MOCK_CLIP_IDS = new Set([
  'clip-open',
  'clip-main',
  'clip-overlay',
  'clip-bed',
  'clip-caption',
]);

function stripLegacyMockClips(clips: EditorClip[]): EditorClip[] {
  return clips.filter(
    (clip) => !(clip.assetId === null && LEGACY_MOCK_CLIP_IDS.has(clip.id)),
  );
}

export function createBaseClips(
  _template?: string,
  _options: CreateProjectOptions = {},
): EditorClip[] {
  // Nothing is pre-seeded: new projects start with an empty, real timeline.
  return [];
}

function getStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function cloneRecord(record: QuantCooksProjectRecord): QuantCooksProjectRecord {
  return {
    id: record.id,
    title: record.title,
    aspect: record.aspect,
    fps: record.fps,
    template: record.template,
    updatedAt: record.updatedAt,
    tracks: record.tracks.map((track) => ({ ...track })),
    clips: record.clips.map((clip) => ({
      ...clip,
      transform: { ...clip.transform },
      effects: [...clip.effects],
    })),
  };
}

function readAllRecords(): QuantCooksProjectRecord[] {
  const storage = getStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(PROJECTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is QuantCooksProjectRecord =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as QuantCooksProjectRecord).id === 'string' &&
          typeof (item as QuantCooksProjectRecord).title === 'string' &&
          Array.isArray((item as QuantCooksProjectRecord).tracks) &&
          Array.isArray((item as QuantCooksProjectRecord).clips),
      )
      .map((item) => ({
        ...item,
        clips: stripLegacyMockClips(item.clips),
      }));
  } catch {
    return [];
  }
}

function writeAllRecords(records: readonly QuantCooksProjectRecord[]): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota / private browsing write blocks cleanly.
  }
}

export function generateProjectId(): string {
  return `proj-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function listProjects(): QuantCooksProjectRecord[] {
  return readAllRecords()
    .map(cloneRecord)
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
}

/** The project that /editor opens when the address names none. */
export function latestProjectId(template?: string): string | undefined {
  return listProjects().find((record) => !template || record.template === template)?.id;
}

export function loadProject(id: string): QuantCooksProjectRecord | null {
  if (!id) return null;
  const match = readAllRecords().find((entry) => entry.id === id);
  return match ? cloneRecord(match) : null;
}

export function saveProject(record: QuantCooksProjectRecord): QuantCooksProjectRecord {
  const normalized: QuantCooksProjectRecord = cloneRecord({
    ...record,
    title: record.title.trim() || 'Untitled QuantCooks Project',
    updatedAt: record.updatedAt || new Date().toISOString(),
  });
  const current = readAllRecords();
  const next = current.filter((entry) => entry.id !== normalized.id);
  next.unshift(normalized);
  writeAllRecords(next);
  return cloneRecord(normalized);
}

export function deleteProject(id: string): boolean {
  if (!id) return false;
  const current = readAllRecords();
  const next = current.filter((entry) => entry.id !== id);
  if (next.length === current.length) return false;
  writeAllRecords(next);
  return true;
}

export function duplicateProject(id: string): QuantCooksProjectRecord | null {
  const source = loadProject(id);
  if (!source) return null;
  const copy: QuantCooksProjectRecord = {
    ...cloneRecord(source),
    id: generateProjectId(),
    title: `${source.title} (Copy)`,
    updatedAt: new Date().toISOString(),
  };
  return saveProject(copy);
}

export function createProjectFromTemplate(
  template: string,
  customTitle?: string,
  options: CreateProjectOptions = {},
): QuantCooksProjectRecord {
  const config = TEMPLATE_CONFIG[template];
  const aspect = options.aspect ?? config?.aspect ?? '16:9';
  const title = customTitle?.trim() || config?.title || 'Untitled QuantCooks Project';
  const record: QuantCooksProjectRecord = {
    id: generateProjectId(),
    title,
    aspect,
    fps: DEFAULT_PROJECT_FPS,
    template,
    updatedAt: new Date().toISOString(),
    tracks: createBaseTracks(),
    clips: createBaseClips(template, options),
  };
  return saveProject(record);
}
