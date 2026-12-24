import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useViewerStore } from '../../store/viewerStore'
import { useAnimationStore } from '../../store/animationStore'
import {
  createClipToggleController,
  type ClipToggleController,
} from '../../animation/clipToggleController'

export function AnimationPlayer() {
  const model = useViewerStore((s) => s.currentModel)
  const controllerRef = useRef<ClipToggleController | null>(null)

  useEffect(() => {
    const { setAnimState, registerToggle } = useAnimationStore.getState()
    setAnimState('open')
    if (!model || model.animations.length === 0) {
      registerToggle(null)
      return
    }
    const controller = createClipToggleController(model.object, model.animations, setAnimState)
    controllerRef.current = controller
    registerToggle(() => controller.toggle())
    return () => {
      controller.dispose()
      controllerRef.current = null
      registerToggle(null)
      setAnimState('open')
    }
  }, [model])

  useFrame((_, dt) => {
    controllerRef.current?.update(dt)
  })

  return null
}
