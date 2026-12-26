/**
 * The 17 QuantCooks tools. This file is the only place availability lives:
 * a button appears on the site only when `web` or `downloads.<os>` holds a URL.
 * Fill a URL in only after that build has been opened or installed and checked.
 * No imports here, so `node --test` can load the file directly.
 */

export type Platform = 'windows' | 'macos' | 'linux' | 'android' | 'ios'

export const PLATFORMS: ReadonlyArray<{ id: Platform; label: string }> = [
  { id: 'windows', label: 'Windows' },
  { id: 'macos', label: 'macOS' },
  { id: 'linux', label: 'Linux' },
  { id: 'android', label: 'Android' },
  { id: 'ios', label: 'iPhone and iPad' },
]

export type ToolGroup = 'Picture' | 'Video and sound' | 'Design' | 'Office' | '3D and build'

export const GROUPS: ReadonlyArray<ToolGroup> = [
  'Video and sound',
  'Picture',
  'Design',
  'Office',
  '3D and build',
]

export interface Tool {
  slug: string
  name: string
  job: string
  about: string
  group: ToolGroup
  color: string
  /** SVG path data on a 24x24 grid, drawn as a stroke. */
  glyph: string
  web: string | null
  /** Shown beside the browser button when what opens needs explaining. */
  webNote?: string
  downloads: Partial<Record<Platform, string>>
}

export const TOOLS: ReadonlyArray<Tool> = [
  {
    slug: 'film',
    name: 'Quant Video',
    job: 'Video editor',
    about: 'Cut on a multi-track timeline, caption, and export from your browser.',
    group: 'Video and sound',
    color: '#ff6b35',
    glyph: 'M3 5h18v14H3zM3 10h18M7 5l2 5M12 5l2 5M17 5l2 5M10 13v4l4-2z',
    web: '/editor',
    webNote: 'Opens the current QuantCooks editor. The new Quant Video build is not ready yet.',
    downloads: {},
  },
  {
    slug: 'motion',
    name: 'Quant Motion',
    job: 'Motion graphics and effects',
    about: 'Animate titles, composite layers and build visual effects.',
    group: 'Video and sound',
    color: '#c56bff',
    glyph: 'M4 18C8 4 14 4 20 14M4 18h.01M20 14h.01M12 7.5h.01M7 21h10',
    web: null,
    downloads: {},
  },
  {
    slug: 'animate',
    name: 'Quant Animate',
    job: '2D animation',
    about: 'Draw frame by frame or tween shapes into moving scenes.',
    group: 'Video and sound',
    color: '#ff5d8f',
    glyph: 'M3 8h10v10H3zM7 5h10v10M11 3h10v10',
    web: null,
    downloads: {},
  },
  {
    slug: 'sound',
    name: 'Quant Sound',
    job: 'Audio studio',
    about: 'Record, edit and mix tracks.',
    group: 'Video and sound',
    color: '#ffc247',
    glyph: 'M3 12h2M7 8v8M11 4v16M15 7v10M19 10v4M21 12h.01',
    web: null,
    downloads: {},
  },
  {
    slug: 'photo',
    name: 'Quant Photo',
    job: 'Image editor',
    about: 'Edit pictures with layers, masks and adjustments.',
    group: 'Picture',
    color: '#2fb6ff',
    glyph: 'M4 4h16v16H4zM4 16l5-5 4 4 3-3 4 4M15 8.5h.01',
    web: null,
    downloads: {},
  },
  {
    slug: 'raw',
    name: 'Quant Raw',
    job: 'Photo library and raw developer',
    about: 'Sort a shoot and develop raw files without touching the originals.',
    group: 'Picture',
    color: '#5fd4c4',
    glyph: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 3l4 8M21 12l-9 1M16 20l-5-7M8 20l1-9M3 12l9-1M8 4l5 7',
    web: null,
    downloads: {},
  },
  {
    slug: 'vector',
    name: 'Quant Vector',
    job: 'Vector illustration',
    about: 'Draw logos and artwork that stay sharp at any size.',
    group: 'Picture',
    color: '#ff8fce',
    glyph: 'M4 19C4 10 10 5 20 5M3 18h2v2H3zM19 4h2v2h-2zM9 9l-5-3M9 9l6 1M8 8h2v2H8z',
    web: null,
    downloads: {},
  },
  {
    slug: 'layout',
    name: 'Quant Layout',
    job: 'Page layout and publishing',
    about: 'Set magazines, books and brochures, ready for print.',
    group: 'Design',
    color: '#f2a65a',
    glyph: 'M4 3h16v18H4zM4 9h16M11 9v12M14 13h3M14 16h3',
    web: null,
    downloads: {},
  },
  {
    slug: 'interface',
    name: 'Quant Interface',
    job: 'Interface design',
    about: 'Design screens and click through them as a prototype.',
    group: 'Design',
    color: '#8c7bff',
    glyph: 'M3 4h18v16H3zM3 8h18M6 11h5v6H6zM14 11h4M14 14h4',
    web: null,
    downloads: {},
  },
  {
    slug: 'write',
    name: 'Quant Write',
    job: 'Word processor',
    about: 'Write and format documents.',
    group: 'Office',
    color: '#4c8dff',
    glyph: 'M6 3h9l4 4v14H6zM15 3v4h4M9 11h7M9 14h7M9 17h4',
    web: null,
    downloads: {},
  },
  {
    slug: 'sheets',
    name: 'Quant Sheets',
    job: 'Spreadsheets',
    about: 'Work with tables, formulas and charts.',
    group: 'Office',
    color: '#3ddc84',
    glyph: 'M4 4h16v16H4zM4 9h16M4 14h16M10 4v16M15 4v16',
    web: null,
    downloads: {},
  },
  {
    slug: 'slides',
    name: 'Quant Slides',
    job: 'Presentations',
    about: 'Build a deck and present it.',
    group: 'Office',
    color: '#ff7a59',
    glyph: 'M3 4h18v12H3zM12 16v4M8 21l4-3 4 3M7 12V9M11 12V8M15 12v-2',
    web: null,
    downloads: {},
  },
  {
    slug: 'pdf',
    name: 'Quant PDF',
    job: 'PDF workbench',
    about: 'Read, combine, split and protect PDF files.',
    group: 'Office',
    color: '#ff5252',
    glyph: 'M5 3h10l4 4v14H5zM15 3v4h4M8 16c3 0 5-8 3.500-8S11 15 16 14',
    web: null,
    downloads: {},
  },
  {
    slug: 'cad',
    name: 'Quant CAD',
    job: 'Drafting and CAD',
    about: 'Draw dimensioned plans and technical parts.',
    group: '3D and build',
    color: '#7dd3fc',
    glyph: 'M4 20V6l14 14zM7 17v-4l4 4zM4 3h16M4 2v2M20 2v2',
    web: null,
    downloads: {},
  },
  {
    slug: 'texture',
    name: 'Quant Texture',
    job: '3D texture painting',
    about: 'Paint colour and surface detail straight onto 3D models.',
    group: '3D and build',
    color: '#b7e34a',
    glyph: 'M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9',
    web: null,
    downloads: {},
  },
  {
    slug: 'material',
    name: 'Quant Material',
    job: 'Procedural materials',
    about: 'Connect nodes to make materials you can reuse.',
    group: '3D and build',
    color: '#e0a3ff',
    glyph: 'M3 5h6v5H3zM3 15h6v5H3zM15 9h6v6h-6zM9 7.500c4 0 2 4.500 6 4.500M9 17.500c4 0 2-4.500 6-4.500',
    web: null,
    downloads: {},
  },
  {
    slug: 'builder',
    name: 'Quant Builder',
    job: 'Software explorer and maker',
    about: 'Study how software behaves and build your own version of it.',
    group: '3D and build',
    color: '#9fb4c7',
    glyph: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',
    web: null,
    downloads: {},
  },
]

/** Old or alternative paths that should land on a tool. */
export const ALIASES: Readonly<Record<string, string>> = {
  video: 'film',
  image: 'photo',
  audio: 'sound',
  docs: 'write',
}

export function findTool(slug: string): Tool | undefined {
  return TOOLS.find((tool) => tool.slug === slug)
}

export function availabilityLabel(tool: Tool): string {
  if (tool.web) return 'Open in browser'
  if (Object.keys(tool.downloads).length > 0) return 'Download'
  return 'Not available yet'
}
