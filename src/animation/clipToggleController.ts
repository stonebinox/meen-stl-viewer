import * as THREE from 'three'

export type AnimState = 'open' | 'closing' | 'closed' | 'opening'

export const MAX_DT = 0.25

export function pickPrimaryClip(clips: THREE.AnimationClip[]): THREE.AnimationClip | null {
  if (clips.length === 0) return null
  return clips.find((c) => c.name.toLowerCase() === 'close') ?? clips[0]
}

export interface ClipToggleController {
  readonly state: AnimState
  readonly hasClip: boolean
  toggle: () => void
  update: (dt: number) => void
  dispose: () => void
}

export function createClipToggleController(
  root: THREE.Object3D,
  clips: THREE.AnimationClip[],
  onStateChange?: (state: AnimState) => void
): ClipToggleController {
  const clip = pickPrimaryClip(clips)
  let state: AnimState = 'open'

  if (!clip) {
    return {
      get state() { return state },
      hasClip: false,
      toggle() {},
      update() {},
      dispose() {},
    }
  }

  const mixer = new THREE.AnimationMixer(root)
  const action = mixer.clipAction(clip)
  action.setLoop(THREE.LoopOnce, 1)
  action.clampWhenFinished = true
  action.play()
  action.paused = true
  mixer.update(0)

  function setState(next: AnimState) {
    if (state === next) return
    state = next
    onStateChange?.(next)
  }

  const onFinished = (e: { action?: THREE.AnimationAction; direction?: number }) => {
    if (e.action !== action) return
    setState((e.direction ?? 1) > 0 ? 'closed' : 'open')
  }
  mixer.addEventListener('finished', onFinished as never)

  return {
    get state() { return state },
    hasClip: true,
    toggle() {
      if (state === 'open') {
        action.timeScale = 1
        action.paused = false
        action.play()
        setState('closing')
      } else if (state === 'closed') {
        // Paused at the end by clampWhenFinished: keep time = duration, never reset().
        action.time = clip.duration
        action.timeScale = -1
        action.paused = false
        action.play()
        setState('opening')
      } else {
        action.timeScale = -action.timeScale
        setState(action.timeScale > 0 ? 'closing' : 'opening')
      }
    },
    update(dt: number) {
      mixer.update(dt > MAX_DT ? MAX_DT : dt)
    },
    dispose() {
      mixer.removeEventListener('finished', onFinished as never)
      mixer.stopAllAction()
      mixer.uncacheRoot(root)
    },
  }
}
