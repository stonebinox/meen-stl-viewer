import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import type { ThreeEvent } from '@react-three/fiber'
import { useViewerStore } from '../../store/viewerStore'
import { useMeasurementStore } from '../../store/measurementStore'
import { useAnimationStore } from '../../store/animationStore'
import { shouldToggleOnClick } from '../../animation/clickGate'
import { AnimationPlayer } from './AnimationPlayer'

export function SceneModel() {
  const model = useViewerStore((s) => s.currentModel)
  const groupRef = useRef<THREE.Group>(null)

  useEffect(() => {
    if (model && groupRef.current) {
      while (groupRef.current.children.length) {
        groupRef.current.remove(groupRef.current.children[0])
      }
      groupRef.current.add(model.object)
    }
  }, [model])

  function handleClick(e: ThreeEvent<MouseEvent>) {
    const ok = shouldToggleOnClick({
      delta: e.delta,
      measurementEnabled: useMeasurementStore.getState().enabled,
      hitIsMesh: !!(e.object as THREE.Mesh).isMesh,
    })
    if (ok) useAnimationStore.getState().toggleAnimation()
  }

  return (
    <>
      <group ref={groupRef} onClick={handleClick} />
      <AnimationPlayer />
    </>
  )
}
