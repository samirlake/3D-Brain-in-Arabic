import { ChevronDown, ChevronUp, Eye, EyeOff, Layers, RotateCcw, Scan } from 'lucide-react';
import { LayerFilter } from './BrainViewport';

export type CameraPresetKey = 'default' | 'anterior' | 'lateral' | 'superior' | 'limbic';

interface ControlDockProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  explodeAmount: number;
  onExplodeChange: (val: number) => void;
  xrayMode: boolean;
  onToggleXray: () => void;
  showLabels: boolean;
  onToggleLabels: () => void;
  layerFilter: LayerFilter;
  onLayerFilterChange: (filter: LayerFilter) => void;
  onSelectCameraPreset: (preset: CameraPresetKey) => void;
}

const CAMERA_PRESETS: Array<{ key: CameraPresetKey; label: string }> = [
  { key: 'default', label: 'افتراضي' },
  { key: 'anterior', label: 'أمامي' },
  { key: 'lateral', label: 'جانبي' },
  { key: 'superior', label: 'علوي' },
  { key: 'limbic', label: 'حوفي عميق' },
];

const LAYER_OPTIONS: Array<{ key: LayerFilter; label: string }> = [
  { key: 'all', label: 'الكل' },
  { key: 'cortex', label: 'الفصوص' },
  { key: 'sensory', label: 'الحسية والحركية' },
  { key: 'deep', label: 'العميقة' },
];

export default function ControlDock({
  collapsed,
  onToggleCollapse,
  explodeAmount,
  onExplodeChange,
  xrayMode,
  onToggleXray,
  showLabels,
  onToggleLabels,
  layerFilter,
  onLayerFilterChange,
  onSelectCameraPreset,
}: ControlDockProps) {
  const explodePercent = Math.round(explodeAmount * 100);

  return (
    <div
      dir="rtl"
      className="pointer-events-none fixed bottom-4 left-1/2 z-30 flex w-[min(980px,95vw)] -translate-x-1/2 flex-col items-center"
    >
      {/* Collapse / Expand Handle */}
      <button
        type="button"
        onClick={onToggleCollapse}
        title="إظهار أو إخفاء أدوات التحكم (H)"
        className="pointer-events-auto mb-1.5 flex items-center gap-1.5 rounded-t-lg rounded-b-md border border-slate-700/80 bg-[#0e1522]/95 px-3 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-slate-500 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
      >
        {collapsed ? (
          <>
            <ChevronUp className="h-3.5 w-3.5 text-sky-400" />
            <span>إظهار أدوات التحكم</span>
          </>
        ) : (
          <>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            <span>إخفاء الأدوات</span>
          </>
        )}
      </button>

      {/* Main Dock Container (solid rgba surface — zero backdrop-filter over WebGL) */}
      <div
        className="pointer-events-auto w-full rounded-xl border border-slate-700/80 bg-[#0e1522]/95 px-4 py-3 shadow-2xl transition-all duration-200"
        style={{
          transform: collapsed ? 'translateY(calc(100% + 28px))' : 'translateY(0)',
          opacity: collapsed ? 0 : 1,
          pointerEvents: collapsed ? 'none' : 'auto',
        }}
      >
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
          {/* 1. Exploded View Slider */}
          <div className="flex min-w-[230px] flex-1 items-center gap-3">
            <div className="flex items-center gap-2 whitespace-nowrap">
              <Layers className="h-4 w-4 shrink-0 text-sky-400" />
              <label
                htmlFor="explode-slider"
                className="font-display text-xs font-semibold text-slate-200"
              >
                التفكيك التشريحي
              </label>
            </div>
            <input
              id="explode-slider"
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={explodeAmount}
              onChange={(e) => onExplodeChange(parseFloat(e.target.value))}
              className="neuro-slider w-full min-w-[110px]"
            />
            <span className="font-mono-nums w-10 shrink-0 text-left text-xs font-medium text-sky-300">
              {explodePercent}%
            </span>
            <button
              type="button"
              onClick={() => onExplodeChange(explodeAmount > 0.4 ? 0 : 0.85)}
              className="whitespace-nowrap shrink-0 rounded-md border border-slate-700 bg-[#152033] px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:border-sky-500/60 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              {explodeAmount > 0.4 ? 'تجميع' : 'تفكيك'}
            </button>
          </div>

          <div className="hidden h-6 w-px bg-slate-800 lg:block" aria-hidden="true" />

          {/* 2. Layer Filter + X-Ray + Labels */}
          <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-start">
            <div
              className="flex items-center gap-0.5 rounded-lg border border-slate-800 bg-[#090e17] p-0.5"
              role="group"
              aria-label="تصفية الطبقات التشريحية"
            >
              {LAYER_OPTIONS.map((opt) => {
                const active = layerFilter === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => onLayerFilterChange(opt.key)}
                    className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
                      active
                        ? 'bg-sky-500/20 text-sky-200 border border-sky-500/40'
                        : 'text-slate-400 hover:text-slate-200 border border-transparent'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onToggleXray}
              aria-pressed={xrayMode}
              className={`flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
                xrayMode
                  ? 'border-sky-500/60 bg-sky-500/20 text-sky-200'
                  : 'border-slate-700/80 bg-[#152033] text-slate-300 hover:border-slate-500 hover:text-white'
              }`}
            >
              <Scan className="h-3.5 w-3.5" />
              <span>شفافية القشرة</span>
            </button>

            <button
              type="button"
              onClick={onToggleLabels}
              aria-pressed={showLabels}
              title="عرض أو إخفاء التسميات (L)"
              className={`flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
                showLabels
                  ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                  : 'border-slate-700/80 bg-[#152033] text-slate-300 hover:border-slate-500 hover:text-white'
              }`}
            >
              {showLabels ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              <span>{showLabels ? 'إخفاء التسميات' : 'عرض التسميات'}</span>
            </button>
          </div>

          <div className="hidden h-6 w-px bg-slate-800 lg:block" aria-hidden="true" />

          {/* 3. Camera Presets */}
          <div className="flex flex-wrap items-center gap-1">
            {CAMERA_PRESETS.map((preset) => (
              <button
                key={preset.key}
                type="button"
                onClick={() => onSelectCameraPreset(preset.key)}
                className="flex items-center gap-1 whitespace-nowrap shrink-0 rounded-md border border-slate-800 bg-[#131c2b] px-2 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-slate-600 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                {preset.key === 'default' && <RotateCcw className="h-3 w-3 text-slate-400" />}
                <span>{preset.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
