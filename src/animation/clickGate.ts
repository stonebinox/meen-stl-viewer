export const CLICK_DELTA_PX = 4

export function shouldToggleOnClick(opts: {
  delta: number
  measurementEnabled: boolean
  hitIsMesh: boolean
}): boolean {
  return opts.hitIsMesh && !opts.measurementEnabled && opts.delta <= CLICK_DELTA_PX
}
