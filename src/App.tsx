import { BookOpen, Brain, Eye, EyeOff, FlaskConical, Search, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import BrainViewport, { CameraPresetRequest, LayerFilter } from './components/BrainViewport';
import ControlDock, { CameraPresetKey } from './components/ControlDock';
import NeurotransmitterDetailPanel from './components/NeurotransmitterDetailPanel';
import RegionDetailPanel, { ExplanationDepth } from './components/RegionDetailPanel';
import SplashScreen from './components/SplashScreen';
import { BRAIN_REGIONS, BRAIN_REGION_MAP, BrainRegionInfo, HemisphereSide } from './data/brainRegions';
import {
  NEUROTRANSMITTERS,
  NEUROTRANSMITTER_CATEGORIES,
  NEUROTRANSMITTER_MAP,
  NeurotransmitterCategory,
} from './data/neurotransmitters';

type GlossaryTab = 'regions' | 'neurotransmitters';
type NtFilterKey = 'all' | 'monoamine' | 'amino_acid' | 'neuropeptide' | 'other';

const NT_FILTER_OPTIONS: Array<{ key: NtFilterKey; label: string }> = [
  { key: 'all', label: 'الكل' },
  { key: 'monoamine', label: 'أحاديات الأمين' },
  { key: 'amino_acid', label: 'أحماض أمينية' },
  { key: 'neuropeptide', label: 'ببتيدات وهرمونات' },
  { key: 'other', label: 'كوليني ومعدِّل' },
];

function matchesNtFilter(cat: NeurotransmitterCategory, filter: NtFilterKey): boolean {
  if (filter === 'all') return true;
  if (filter === 'other') return cat === 'cholinergic' || cat === 'modulator';
  return cat === filter;
}

const PRESET_VIEWS: Record<CameraPresetKey, { position: [number, number, number]; target: [number, number, number] }> = {
  default: { position: [2.7, 1.25, 3.25], target: [0, -0.02, 0] },
  anterior: { position: [0.0, 0.35, 4.15], target: [0, 0.02, 0] },
  lateral: { position: [4.2, 0.25, 0.1], target: [0, -0.02, -0.1] },
  superior: { position: [0.0, 4.25, 0.25], target: [0, 0.0, 0] },
  limbic: { position: [2.15, 0.55, 1.75], target: [0, -0.08, 0.05] },
};

export default function App() {
  const [explodeAmount, setExplodeAmount] = useState<number>(0);
  const [xrayMode, setXrayMode] = useState<boolean>(false);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [layerFilter, setLayerFilter] = useState<LayerFilter>('all');
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null);
  const [selectedSide, setSelectedSide] = useState<HemisphereSide | null>(null);
  const [selectedNtId, setSelectedNtId] = useState<string | null>(null);
  const [hoveredRegionId, setHoveredRegionId] = useState<string | null>(null);
  const [hoveredSide, setHoveredSide] = useState<HemisphereSide | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [indexOpen, setIndexOpen] = useState<boolean>(false);
  const [glossaryTab, setGlossaryTab] = useState<GlossaryTab>('regions');
  const [ntFilter, setNtFilter] = useState<NtFilterKey>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [cameraPreset, setCameraPreset] = useState<CameraPresetRequest | null>(null);
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [detailDepth, setDetailDepth] = useState<ExplanationDepth>('expanded');
  const [wideDetailPanel, setWideDetailPanel] = useState<boolean>(false);

  const selectedRegion = selectedRegionId ? BRAIN_REGION_MAP[selectedRegionId] ?? null : null;
  const selectedNt = selectedNtId ? NEUROTRANSMITTER_MAP[selectedNtId] ?? null : null;
  const anyRightPanelOpen = Boolean(selectedRegion || selectedNt);

  const triggerCameraPreset = useCallback(
    (position: [number, number, number], target: [number, number, number]) => {
      setCameraPreset({
        id: Date.now() + Math.random(),
        position,
        target,
      });
    },
    [],
  );

  const handleSelectCameraPreset = useCallback(
    (key: CameraPresetKey) => {
      const view = PRESET_VIEWS[key];
      if (key === 'limbic' && explodeAmount < 0.35 && !xrayMode) {
        setExplodeAmount(0.65);
      }
      triggerCameraPreset(view.position, view.target);
    },
    [explodeAmount, xrayMode, triggerCameraPreset],
  );

  const resolveDefaultSide = (info: BrainRegionInfo): HemisphereSide => {
    if (info.lateralization?.dominantOnly) return info.lateralization.dominantOnly;
    if (info.lateralization?.right) return 'R';
    if (info.lateralization?.left) return 'L';
    return 'midline';
  };

  const handleSelectRegion = useCallback(
    (regionId: string | null, side?: HemisphereSide | null) => {
      setSelectedRegionId(regionId);
      if (regionId) {
        setSelectedNtId(null);
        const info = BRAIN_REGION_MAP[regionId];
        if (info) {
          setSelectedSide(side ?? resolveDefaultSide(info));
          if (
            (layerFilter === 'deep' && info.category !== 'deep') ||
            ((layerFilter === 'cortex' || layerFilter === 'sensory') && info.category === 'deep')
          ) {
            setLayerFilter('all');
          }
          if (info.category === 'deep' && explodeAmount < 0.25 && !xrayMode) {
            setExplodeAmount(0.65);
          }
        }
      } else {
        setSelectedSide(null);
      }
    },
    [explodeAmount, xrayMode, layerFilter],
  );

  const handleHoverRegion = useCallback(
    (regionId: string | null, side?: HemisphereSide | null) => {
      setHoveredRegionId(regionId);
      setHoveredSide(regionId ? side ?? null : null);
    },
    [],
  );

  const handleSelectNeurotransmitter = useCallback((ntId: string | null) => {
    setSelectedNtId(ntId);
    if (ntId) {
      setSelectedRegionId(null);
      setSelectedSide(null);
    }
  }, []);

  const handleFocusRegionCamera = useCallback(
    (region: BrainRegionInfo, side?: HemisphereSide | null) => {
      if (
        (layerFilter === 'deep' && region.category !== 'deep') ||
        ((layerFilter === 'cortex' || layerFilter === 'sensory') && region.category === 'deep')
      ) {
        setLayerFilter('all');
      }
      if (region.category === 'deep' && explodeAmount < 0.25 && !xrayMode) {
        setExplodeAmount(0.65);
      }
      const pos: [number, number, number] = [...region.cameraFocus.position];
      const tgt: [number, number, number] = [...region.cameraFocus.target];
      const isBilateral = Boolean(region.lateralization && !region.lateralization.dominantOnly);
      if (isBilateral && side) {
        if (side === 'L') {
          pos[0] = -Math.abs(pos[0]);
          tgt[0] = -Math.abs(tgt[0]);
          if (region.id === 'cerebellum') tgt[0] = -0.32;
        } else if (side === 'R') {
          pos[0] = Math.abs(pos[0]);
          tgt[0] = Math.abs(tgt[0]);
          if (region.id === 'cerebellum') tgt[0] = 0.32;
        } else if (side === 'midline') {
          pos[0] = 0;
          tgt[0] = 0;
        }
      }
      triggerCameraPreset(pos, tgt);
    },
    [explodeAmount, xrayMode, layerFilter, triggerCameraPreset],
  );

  const handleChangeSelectedSide = useCallback(
    (side: HemisphereSide) => {
      setSelectedSide(side);
      if (selectedRegion) {
        handleFocusRegionCamera(selectedRegion, side);
      }
    },
    [selectedRegion, handleFocusRegionCamera],
  );

  // Keyboard shortcut 'H' to toggle HUD dock, 'L' to toggle labels, 'Escape' to close panels
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showSplash) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'l' || e.key === 'L') {
        setShowLabels((prev) => !prev);
      } else if (e.key === 'Escape') {
        if (indexOpen) setIndexOpen(false);
        else if (selectedNtId) setSelectedNtId(null);
        else if (selectedRegionId) {
          setSelectedRegionId(null);
          setSelectedSide(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showSplash, indexOpen, selectedNtId, selectedRegionId]);

  const filteredIndexRegions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return BRAIN_REGIONS;
    return BRAIN_REGIONS.filter(
      (r) =>
        r.arabicName.toLowerCase().includes(q) ||
        r.frenchName.toLowerCase().includes(q) ||
        r.latinName.toLowerCase().includes(q) ||
        (r.brodmannArea?.toLowerCase().includes(q) ?? false) ||
        r.summary.toLowerCase().includes(q) ||
        r.neurotransmitters.some((nt) => nt.toLowerCase().includes(q)),
    );
  }, [searchQuery]);

  const filteredNeurotransmittersByQuery = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return NEUROTRANSMITTERS;
    return NEUROTRANSMITTERS.filter(
      (nt) =>
        nt.arabicName.toLowerCase().includes(q) ||
        nt.frenchName.toLowerCase().includes(q) ||
        nt.abbreviation.toLowerCase().includes(q) ||
        nt.simpleSummary.toLowerCase().includes(q) ||
        nt.primaryOrigin.toLowerCase().includes(q) ||
        nt.clinicalPsychology.toLowerCase().includes(q) ||
        nt.matchKeywords.some((kw) => kw.toLowerCase().includes(q)),
    );
  }, [searchQuery]);

  const filteredNeurotransmitters = useMemo(
    () =>
      filteredNeurotransmittersByQuery.filter((nt) =>
        matchesNtFilter(nt.category, ntFilter),
      ),
    [filteredNeurotransmittersByQuery, ntFilter],
  );

  return (
    <main dir="rtl" className="relative h-screen w-screen overflow-hidden bg-[#0b111a] select-none">
      {/* Full-bleed 3D WebGL Brain Viewport */}
      <BrainViewport
        explodeAmount={explodeAmount}
        xrayMode={xrayMode}
        showLabels={showLabels}
        layerFilter={layerFilter}
        selectedRegionId={selectedRegionId}
        selectedSide={selectedSide}
        hoveredRegionId={hoveredRegionId}
        hoveredSide={hoveredSide}
        cameraPreset={cameraPreset}
        rightPanelMode={anyRightPanelOpen ? (wideDetailPanel && detailDepth !== 'simple' ? 'wide' : 'normal') : 'closed'}
        leftPanelOpen={indexOpen}
        dockCollapsed={dockCollapsed}
        onSelectRegion={handleSelectRegion}
        onHoverRegion={handleHoverRegion}
      />

      {/* Minimal Top Navigation / Title Bar */}
      <header className="pointer-events-none fixed top-0 right-0 left-0 z-30 flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="pointer-events-auto flex items-baseline gap-2.5 rounded-lg border border-slate-800/80 bg-[#0d1421]/92 px-3.5 py-2 shadow-lg">
          <h1 className="font-display text-sm font-bold text-white sm:text-base whitespace-nowrap">
            الأطلس التشريحي العصبي للدماغ
          </h1>
          <span className="hidden text-xs text-slate-400 sm:inline" aria-hidden="true">
            ·
          </span>
          <span className="hidden text-xs font-medium text-sky-300 sm:inline whitespace-nowrap">
            علم النفس العيادي
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <span className="hidden rounded-lg border border-slate-800/70 bg-[#0d1421]/88 px-3 py-1.5 text-xs text-slate-400 lg:inline whitespace-nowrap">
            اسحب للتدوير · انقر على أي بنية للوصف السريري
          </span>

          <button
            type="button"
            onClick={() => setShowLabels((v) => !v)}
            aria-pressed={showLabels}
            title="عرض أو إخفاء التسميات (L)"
            className={`flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-3 py-2 text-xs font-semibold shadow-lg transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
              showLabels
                ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/20'
                : 'border-slate-700/80 bg-[#0d1421]/92 text-slate-300 hover:border-slate-500 hover:text-white'
            }`}
          >
            {showLabels ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span>{showLabels ? 'إخفاء التسميات' : 'عرض التسميات'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIndexOpen((v) => !v)}
            aria-expanded={indexOpen}
            className={`flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border px-3.5 py-2 text-xs font-semibold shadow-lg transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
              indexOpen
                ? 'border-sky-500/60 bg-sky-500/20 text-sky-200'
                : 'border-slate-700/80 bg-[#0d1421]/92 text-slate-200 hover:border-slate-500 hover:text-white'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5 text-sky-400" />
            <span>القاموس العصبي</span>
          </button>
        </div>
      </header>

      {/* Bilingual Neural Glossary Popover (Regions + Neurotransmitters) */}
      {indexOpen && (
        <section
          aria-label="القاموس العصبي"
          className="fixed top-16 left-4 z-40 flex max-h-[calc(100vh-11rem)] w-[min(360px,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl border border-slate-700/80 bg-[#0d1421]/96 shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
            <h2 className="font-display text-sm font-bold text-white">
              القاموس العصبي والعيادي
            </h2>
            <button
              type="button"
              onClick={() => setIndexOpen(false)}
              title="إغلاق القاموس"
              className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Tabs: Anatomical Regions vs Neurotransmitters */}
          <div className="border-b border-slate-800 px-3 pt-2.5 pb-2">
            <div
              role="tablist"
              aria-label="أقسام القاموس"
              className="grid grid-cols-2 gap-1 rounded-lg border border-slate-800 bg-[#090e17] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={glossaryTab === 'regions'}
                onClick={() => setGlossaryTab('regions')}
                className={`flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-[11.5px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
                  glossaryTab === 'regions'
                    ? 'border border-sky-500/40 bg-sky-500/20 text-sky-200'
                    : 'border border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Brain className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">البنى التشريحية</span>
                <span className="font-mono-nums text-[10px] opacity-80">
                  ({filteredIndexRegions.length})
                </span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={glossaryTab === 'neurotransmitters'}
                onClick={() => setGlossaryTab('neurotransmitters')}
                className={`flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-[11.5px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-emerald-400 ${
                  glossaryTab === 'neurotransmitters'
                    ? 'border border-emerald-500/40 bg-emerald-500/20 text-emerald-200'
                    : 'border border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <FlaskConical className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">النواقل العصبية</span>
                <span className="font-mono-nums text-[10px] opacity-80">
                  ({filteredNeurotransmittersByQuery.length})
                </span>
              </button>
            </div>
          </div>

          {/* Search Bar & Optional NT Category Chips */}
          <div className="space-y-2 border-b border-slate-800 px-3 py-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  glossaryTab === 'regions'
                    ? 'ابحث عن بنية دماغية أو ناقل...'
                    : 'ابحث عن ناقل عصبي (دوبامين، GABA...)'
                }
                className="w-full rounded-lg border border-slate-700/80 bg-[#090e17] py-1.5 pr-8 pl-8 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  title="مسح البحث"
                  className="absolute top-1/2 left-2 -translate-y-1/2 rounded p-0.5 text-slate-500 hover:text-slate-200"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            {glossaryTab === 'neurotransmitters' && (
              <div
                className="flex flex-wrap gap-1"
                role="group"
                aria-label="تصنيف النواقل العصبية"
              >
                {NT_FILTER_OPTIONS.map((opt) => {
                  const active = ntFilter === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setNtFilter(opt.key)}
                      className={`rounded-md border px-2 py-0.5 text-[10.5px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-emerald-400 ${
                        active
                          ? 'border-emerald-500/45 bg-emerald-500/20 text-emerald-200'
                          : 'border-slate-800 bg-[#090e17] text-slate-400 hover:border-slate-600 hover:text-slate-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Scrollable List */}
          <div className="clinical-scroll flex-1 divide-y divide-slate-800/70 overflow-y-auto">
            {glossaryTab === 'regions' ? (
              <>
                {filteredIndexRegions.map((item) => {
                  const active = selectedRegionId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        const defaultSide = resolveDefaultSide(item);
                        handleSelectRegion(item.id, defaultSide);
                        handleFocusRegionCamera(item, defaultSide);
                        setIndexOpen(false);
                      }}
                      onMouseEnter={() => handleHoverRegion(item.id, null)}
                      onMouseLeave={() => handleHoverRegion(null, null)}
                      className={`flex w-full items-start gap-2.5 px-4 py-2.5 text-right transition-colors ${
                        active ? 'bg-sky-500/15' : 'hover:bg-slate-800/50'
                      }`}
                    >
                      <span
                        className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-sm"
                        style={{ backgroundColor: item.accentHex }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-display text-xs font-semibold text-slate-100">
                            {item.arabicName}
                          </span>
                          <span className="shrink-0 text-[10px] text-slate-500">
                            {item.category === 'cortex'
                              ? 'فص قشري'
                              : item.category === 'sensory'
                                ? 'حسي-حركي'
                                : 'عميق'}
                          </span>
                        </div>
                        <div dir="ltr" className="mt-0.5 truncate text-right text-[11px] font-medium text-amber-300/80">
                          {item.frenchName}
                        </div>
                        <div className="mt-0.5 truncate text-[11px] text-slate-400">
                          {item.systemLabel}
                        </div>
                      </div>
                    </button>
                  );
                })}
                {filteredIndexRegions.length === 0 && (
                  <p className="p-4 text-center text-xs text-slate-500">
                    لا توجد بنى تشريحية مطابقة للبحث.
                  </p>
                )}
              </>
            ) : (
              <>
                {filteredNeurotransmitters.map((nt) => {
                  const active = selectedNtId === nt.id;
                  const cat = NEUROTRANSMITTER_CATEGORIES[nt.category];
                  return (
                    <button
                      key={nt.id}
                      type="button"
                      onClick={() => {
                        handleSelectNeurotransmitter(nt.id);
                        setIndexOpen(false);
                      }}
                      className={`flex w-full items-start gap-2.5 px-4 py-2.5 text-right transition-colors ${
                        active ? 'bg-emerald-500/15' : 'hover:bg-slate-800/50'
                      }`}
                    >
                      <span
                        className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-sm"
                        style={{ backgroundColor: nt.accentHex }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-display text-xs font-semibold text-slate-100">
                            {nt.arabicName}
                          </span>
                          <span
                            dir="ltr"
                            className="font-mono-nums shrink-0 text-[10px] font-medium text-emerald-300/90"
                          >
                            {nt.abbreviation}
                          </span>
                        </div>
                        <div dir="ltr" className="mt-0.5 flex items-center justify-end gap-1.5 truncate text-right text-[11px] font-medium text-amber-300/80">
                          <span className="truncate">{nt.frenchName}</span>
                        </div>
                        <div className="mt-0.5 truncate text-[11px] text-slate-400">
                          {cat.labelAr} · {nt.effectType}
                        </div>
                      </div>
                    </button>
                  );
                })}
                {filteredNeurotransmitters.length === 0 && (
                  <p className="p-4 text-center text-xs text-slate-500">
                    لا توجد نواقل عصبية مطابقة للبحث أو التصنيف.
                  </p>
                )}
              </>
            )}
          </div>
        </section>
      )}

      {/* Detailed Clinical Psychology Region Drawer */}
      <RegionDetailPanel
        region={selectedRegion}
        selectedSide={selectedSide}
        onChangeSide={handleChangeSelectedSide}
        depth={detailDepth}
        onDepthChange={setDetailDepth}
        widePanel={wideDetailPanel}
        onToggleWidePanel={() => setWideDetailPanel((v) => !v)}
        onClose={() => {
          setSelectedRegionId(null);
          setSelectedSide(null);
        }}
        onSelectRegion={(id) => {
          handleSelectRegion(id);
          const next = BRAIN_REGION_MAP[id];
          if (next) handleFocusRegionCamera(next, resolveDefaultSide(next));
        }}
        onSelectNeurotransmitter={(ntId) => handleSelectNeurotransmitter(ntId)}
        onFocusCamera={handleFocusRegionCamera}
      />

      {/* Detailed Neurotransmitter Drawer */}
      <NeurotransmitterDetailPanel
        neurotransmitter={selectedNt}
        depth={detailDepth}
        onDepthChange={setDetailDepth}
        widePanel={wideDetailPanel}
        onToggleWidePanel={() => setWideDetailPanel((v) => !v)}
        onClose={() => setSelectedNtId(null)}
        onSelectNeurotransmitter={(ntId) => handleSelectNeurotransmitter(ntId)}
        onOpenRegion={(regionId) => {
          handleSelectRegion(regionId);
          const next = BRAIN_REGION_MAP[regionId];
          if (next) handleFocusRegionCamera(next, resolveDefaultSide(next));
        }}
      />

      {/* Unified Collapsible Bottom Control Dock */}
      <ControlDock
        collapsed={dockCollapsed}
        onToggleCollapse={() => setDockCollapsed((v) => !v)}
        explodeAmount={explodeAmount}
        onExplodeChange={setExplodeAmount}
        xrayMode={xrayMode}
        onToggleXray={() => setXrayMode((v) => !v)}
        showLabels={showLabels}
        onToggleLabels={() => setShowLabels((v) => !v)}
        layerFilter={layerFilter}
        onLayerFilterChange={setLayerFilter}
        onSelectCameraPreset={handleSelectCameraPreset}
      />

      {showSplash && <SplashScreen onStart={() => setShowSplash(false)} />}
    </main>
  );
}
