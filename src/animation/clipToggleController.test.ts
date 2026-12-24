import { describe, it, expect, vi } from 'vitest'
import * as THREE from 'three'
import {
  createClipToggleController,
  pickPrimaryClip,
  type AnimState,
} from './clipToggleController'

// Cap moves from y=1 (open) to y=0 (closed) over 1 s.
function makeRig(name = 'Close', duration = 1) {
  const root = new THREE.Group()
  const cap = new THREE.Object3D()
  cap.name = 'cap'
  cap.position.set(0, 1, 0)
  root.add(cap)
  const track = new THREE.VectorKeyframeTrack('cap.position', [0, duration], [0, 1, 0, 0, 0, 0])
  const clip = new THREE.AnimationClip(name, duration, [track])
  return { root, cap, clip }
}

// Steps in 0.05 s increments so the dt spike clamp (0.25 s) never interferes.
function advance(c: { update: (dt: number) => void }, seconds: number) {
  const n = Math.round(seconds / 0.05)
  for (let i = 0; i < n; i++) c.update(0.05)
}

describe('pickPrimaryClip', () => {
  it('returns null for no clips', () => {
    expect(pickPrimaryClip([])).toBeNull()
  })
  it('prefers a clip named Close, case-insensitive', () => {
    const a = new THREE.AnimationClip('Idle', 1, [])
    const b = new THREE.AnimationClip('cLoSe', 1, [])
    expect(pickPrimaryClip([a, b])).toBe(b)
  })
  it('falls back to the first clip', () => {
    const a = new THREE.AnimationClip('Idle', 1, [])
    const b = new THREE.AnimationClip('Spin', 1, [])
    expect(pickPrimaryClip([a, b])).toBe(a)
  })
})

describe('clipToggleController', () => {
  it('starts open with the cap at the time-0 pose', () => {
    const { root, cap, clip } = makeRig()
    const c = createClipToggleController(root, [clip])
    expect(c.state).toBe('open')
    expect(cap.position.y).toBeCloseTo(1)
    c.dispose()
  })

  it('does not move before the first toggle', () => {
    const { root, cap, clip } = makeRig()
    const c = createClipToggleController(root, [clip])
    advance(c, 0.5)
    expect(cap.position.y).toBeCloseTo(1)
    expect(c.state).toBe('open')
    c.dispose()
  })

  it('forward toggle plays to the end and reports closed', () => {
    const { root, cap, clip } = makeRig()
    const states: AnimState[] = []
    const c = createClipToggleController(root, [clip], (s) => states.push(s))
    c.toggle()
    expect(c.state).toBe('closing')
    advance(c, 0.5)
    expect(cap.position.y).toBeCloseTo(0.5)
    advance(c, 0.6)
    expect(cap.position.y).toBeCloseTo(0)
    expect(c.state).toBe('closed')
    advance(c, 1)
    expect(cap.position.y).toBeCloseTo(0)
    expect(states).toEqual(['closing', 'closed'])
    c.dispose()
  })

  it('first reverse from closed starts at clip.duration and reaches 0', () => {
    const { root, cap, clip } = makeRig('Close', 2)
    const c = createClipToggleController(root, [clip])
    c.toggle()
    advance(c, 2.1)
    expect(c.state).toBe('closed')
    expect(cap.position.y).toBeCloseTo(0)

    c.toggle()
    expect(c.state).toBe('opening')
    advance(c, 0.5)
    // Started at t=2 (cap y=0), 0.5 s back -> t=1.5 -> y = 0.25 (y falls 1 to 0 over 2 s). A reset() would give y near 1.
    expect(cap.position.y).toBeCloseTo(0.25)
    advance(c, 2)
    expect(cap.position.y).toBeCloseTo(1)
    expect(c.state).toBe('open')
    c.dispose()
  })

  it('can close again after a full open cycle', () => {
    const { root, cap, clip } = makeRig()
    const c = createClipToggleController(root, [clip])
    c.toggle(); advance(c, 1.1)
    c.toggle(); advance(c, 1.1)
    expect(c.state).toBe('open')
    c.toggle(); advance(c, 0.25)
    expect(c.state).toBe('closing')
    expect(cap.position.y).toBeCloseTo(0.75)
    advance(c, 1)
    expect(c.state).toBe('closed')
    c.dispose()
  })

  it('toggle mid-playback flips direction from the current time', () => {
    const { root, cap, clip } = makeRig()
    const c = createClipToggleController(root, [clip])
    c.toggle()
    advance(c, 0.6)
    expect(cap.position.y).toBeCloseTo(0.4)
    c.toggle()
    expect(c.state).toBe('opening')
    advance(c, 0.2)
    expect(cap.position.y).toBeCloseTo(0.6)
    c.toggle()
    expect(c.state).toBe('closing')
    advance(c, 0.1)
    expect(cap.position.y).toBeCloseTo(0.5)
    c.dispose()
  })

  it('reversing mid-close ends at open', () => {
    const { root, cap, clip } = makeRig()
    const c = createClipToggleController(root, [clip])
    c.toggle()
    advance(c, 0.3)
    c.toggle()
    advance(c, 1)
    expect(c.state).toBe('open')
    expect(cap.position.y).toBeCloseTo(1)
    c.dispose()
  })

  it('clamps only dt spikes above 0.25 s', () => {
    const { root, cap, clip } = makeRig()
    const c = createClipToggleController(root, [clip])
    c.toggle()
    c.update(10)
    expect(cap.position.y).toBeCloseTo(0.75)
    c.update(0.2)
    expect(cap.position.y).toBeCloseTo(0.55)
    c.dispose()
  })

  it('is a no-op for a model without clips', () => {
    const root = new THREE.Group()
    const cb = vi.fn()
    const c = createClipToggleController(root, [], cb)
    expect(c.hasClip).toBe(false)
    c.toggle()
    advance(c, 1)
    expect(c.state).toBe('open')
    expect(cb).not.toHaveBeenCalled()
    expect(() => c.dispose()).not.toThrow()
  })

  it('dispose stops all actions and uncaches the root', () => {
    const { root, cap, clip } = makeRig()
    const stop = vi.spyOn(THREE.AnimationMixer.prototype, 'stopAllAction')
    const uncache = vi.spyOn(THREE.AnimationMixer.prototype, 'uncacheRoot')
    const c = createClipToggleController(root, [clip])
    c.toggle()
    advance(c, 0.5)
    c.dispose()
    expect(stop).toHaveBeenCalledTimes(1)
    expect(uncache).toHaveBeenCalledWith(root)
    stop.mockRestore()
    uncache.mockRestore()
    expect(cap.position.y).toBeGreaterThan(0)
  })
})
