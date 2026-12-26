export type HeroMode = 'animated' | 'still' | 'poster'

export interface DeviceHints {
  reducedMotion: boolean
  saveData: boolean
  /** navigator.deviceMemory in GB; undefined where the browser hides it. */
  memory?: number
  cores?: number
}

/**
 * poster: no WebGL at all, the server-rendered SVG stays.
 * still: one 3D frame, no animation loop.
 */
export function chooseHeroMode(hints: DeviceHints): HeroMode {
  const { reducedMotion, saveData, memory, cores } = hints
  if (saveData) return 'poster'
  if (memory !== undefined && memory <= 2) return 'poster'
  if (cores !== undefined && cores <= 2) return 'poster'
  if (memory !== undefined && memory <= 4 && cores !== undefined && cores <= 4) return 'poster'
  return reducedMotion ? 'still' : 'animated'
}
