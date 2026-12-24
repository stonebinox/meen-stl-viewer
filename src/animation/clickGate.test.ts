import { describe, it, expect } from 'vitest'
import { shouldToggleOnClick } from './clickGate'

const base = { delta: 0, measurementEnabled: false, hitIsMesh: true }

describe('shouldToggleOnClick', () => {
  it('toggles on a still click on a mesh', () => {
    expect(shouldToggleOnClick(base)).toBe(true)
    expect(shouldToggleOnClick({ ...base, delta: 4 })).toBe(true)
  })
  it('ignores drags beyond 4 px', () => {
    expect(shouldToggleOnClick({ ...base, delta: 4.5 })).toBe(false)
  })
  it('ignores clicks while measuring', () => {
    expect(shouldToggleOnClick({ ...base, measurementEnabled: true })).toBe(false)
  })
  it('ignores non-mesh hits', () => {
    expect(shouldToggleOnClick({ ...base, hitIsMesh: false })).toBe(false)
  })
})
