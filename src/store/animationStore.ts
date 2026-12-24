import { create } from 'zustand'
import type { AnimState } from '../animation/clipToggleController'

interface AnimationState {
  animState: AnimState
  toggleFn: (() => void) | null
}
interface AnimationActions {
  setAnimState: (s: AnimState) => void
  registerToggle: (fn: (() => void) | null) => void
  toggleAnimation: () => void
}

export const useAnimationStore = create<AnimationState & AnimationActions>()((set, get) => ({
  animState: 'open',
  toggleFn: null,
  setAnimState: (s) => set({ animState: s }),
  registerToggle: (fn) => set({ toggleFn: fn }),
  toggleAnimation: () => get().toggleFn?.(),
}))
