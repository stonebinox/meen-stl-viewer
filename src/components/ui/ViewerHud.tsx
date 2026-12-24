import { useState } from 'react'
import Emblem from '../../assets/emblem-light.png'
import { useViewerStore, type EnvironmentPreset } from '../../store/viewerStore'
import { RenderModeToolbar } from './RenderModeToolbar'
import { ViewPresetButtons } from './ViewPresetButtons'
import { ClippingPanel } from './ClippingPanel'
import { MeasurementToolbar } from './MeasurementToolbar'
import { ScreenshotButton } from './ScreenshotButton'
import { RecentFilesPanel } from './RecentFilesPanel'
import { useAnimationStore } from '../../store/animationStore'

const ANIM_LABELS = {
  open: 'Close cap',
  closing: 'Reverse (opening)',
  closed: 'Open cap',
  opening: 'Reverse (closing)',
} as const

// Left sidebar: 256px, Right sidebar: 280px
const LEFT_OFFSET = 256
const RIGHT_OFFSET = 280
const PAD = 16

const ENVIRONMENT_OPTIONS: { label: string; value: EnvironmentPreset }[] = [
  { label: 'Studio', value: 'studio' },
  { label: 'Outdoor', value: 'sunset' },
  { label: 'Warehouse', value: 'warehouse' },
]

export function ViewerHud() {
  const [showRecent, setShowRecent] = useState(false)
  const environmentPreset = useViewerStore((s) => s.environmentPreset)
  const setEnvironmentPreset = useViewerStore((s) => s.setEnvironmentPreset)
  const fitToView = useViewerStore((s) => s.fitToView)
  const resetCamera = useViewerStore((s) => s.resetCamera)
  const hasAnimations = useViewerStore((s) => s.currentModel?.meta.hasAnimations ?? false)
  const animState = useAnimationStore((s) => s.animState)
  const toggleAnimation = useAnimationStore((s) => s.toggleAnimation)

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Top-left: logo + recent files (shifted right of SceneTreePanel) */}
      <div
        className="absolute top-4 pointer-events-auto flex items-center gap-3"
        style={{ left: LEFT_OFFSET + PAD }}
      >
        <img src={Emblem} alt="Meen Motors" className="h-8" />
        <div className="relative">
          <button
            onClick={() => setShowRecent((r) => !r)}
            className="px-2 py-1 text-xs rounded bg-ml-charcoal/80 backdrop-blur-sm text-ml-platinum hover:text-ml-white hover:bg-ml-gunmetal/80 transition-colors"
          >
            Recent
          </button>
          {showRecent && (
            <div className="absolute top-8 left-0 bg-ml-charcoal border border-white/[0.08] rounded-lg shadow-2xl w-72 max-h-80 overflow-y-auto z-50">
              <div className="px-3 py-2 border-b border-white/[0.08] flex items-center justify-between">
                <span className="text-xs font-serif text-ml-gold uppercase tracking-wider">Recent Files</span>
                <button
                  onClick={() => setShowRecent(false)}
                  className="text-ml-silver hover:text-ml-white text-xs"
                >
                  ✕
                </button>
              </div>
              <RecentFilesPanel />
            </div>
          )}
        </div>
      </div>

      {/* Top-right: environment + camera controls (shifted left of ModelInfoPanel) */}
      <div
        className="absolute top-4 pointer-events-auto flex flex-col gap-2 items-end"
        style={{ right: RIGHT_OFFSET + PAD }}
      >
        <div className="flex rounded overflow-hidden bg-ml-charcoal/80 backdrop-blur-sm">
          {ENVIRONMENT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setEnvironmentPreset(opt.value)}
              className={[
                'px-3 py-1.5 text-xs tracking-wide transition-colors',
                environmentPreset === opt.value
                  ? 'bg-ml-gold/20 text-ml-gold'
                  : 'text-ml-platinum hover:text-ml-white',
              ].join(' ')}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <div className="flex gap-1">
          <button
            onClick={fitToView}
            className="px-3 py-1.5 text-xs tracking-wide rounded bg-ml-charcoal/80 backdrop-blur-sm text-ml-platinum hover:text-ml-white hover:bg-ml-gunmetal/80 transition-colors"
          >
            Fit to View
          </button>
          <button
            onClick={resetCamera}
            className="px-3 py-1.5 text-xs tracking-wide rounded bg-ml-charcoal/80 backdrop-blur-sm text-ml-platinum hover:text-ml-white hover:bg-ml-gunmetal/80 transition-colors"
          >
            Reset Camera
          </button>
        </div>
      </div>

      {/* Top-center: animation toggle (only for models with clips) */}
      {hasAnimations && (
        <div
          className="absolute top-4 pointer-events-auto flex flex-col items-center gap-1"
          style={{ left: LEFT_OFFSET + PAD, right: RIGHT_OFFSET + PAD, margin: '0 auto', width: 'fit-content' }}
        >
          <button
            onClick={toggleAnimation}
            className="px-5 py-2.5 text-sm font-medium tracking-wide rounded-lg bg-ml-gold/20 border border-ml-gold text-ml-gold backdrop-blur-sm hover:bg-ml-gold/30 transition-colors"
          >
            {ANIM_LABELS[animState]}
          </button>
          <span className="text-[11px] text-ml-silver bg-ml-charcoal/80 backdrop-blur-sm rounded px-2 py-0.5">
            Click the model or press Space to play its animation
          </span>
        </div>
      )}

      {/* Bottom toolbar: between the two sidebars */}
      <div
        className="absolute bottom-4 pointer-events-auto flex items-end justify-between gap-4"
        style={{ left: LEFT_OFFSET + PAD, right: RIGHT_OFFSET + PAD }}
      >
        {/* Left: shading modes + view presets */}
        <div className="flex flex-col gap-1.5 items-start">
          <div className="bg-ml-charcoal/80 backdrop-blur-sm rounded-lg px-2 py-1.5">
            <RenderModeToolbar />
          </div>
          <div className="bg-ml-charcoal/80 backdrop-blur-sm rounded-lg px-2 py-1.5">
            <ViewPresetButtons />
          </div>
        </div>

        {/* Right: section + measure + export */}
        <div className="flex gap-2 items-end">
          <MeasurementToolbar />
          <ClippingPanel />
          <div className="bg-ml-charcoal/80 backdrop-blur-sm rounded-lg p-3 flex flex-col gap-2 min-w-[160px]">
            <span className="text-xs font-serif text-ml-gold uppercase tracking-wider">Export</span>
            <ScreenshotButton />
          </div>
        </div>
      </div>
    </div>
  )
}
