import { describe, it, expect } from 'vitest'
import * as THREE from 'three'
import { computeModelStats } from './computeModelStats'

function box() {
  const g = new THREE.Group()
  g.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial()))
  return g
}

describe('computeModelStats hasAnimations', () => {
  it('is false with no clips (default)', () => {
    expect(computeModelStats(box(), 'stl').meta.hasAnimations).toBe(false)
    expect(computeModelStats(box(), 'glb', []).meta.hasAnimations).toBe(false)
  })
  it('is true when clips exist', () => {
    const clip = new THREE.AnimationClip('Close', 1, [])
    expect(computeModelStats(box(), 'glb', [clip]).meta.hasAnimations).toBe(true)
  })
})
