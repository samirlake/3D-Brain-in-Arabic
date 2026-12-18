import { ArrowLeft, ArrowRight, BookOpenText, Crosshair, FlaskConical, Maximize2, Minimize2, Sparkles, X } from 'lucide-react';
import { BRAIN_REGIONS, BrainRegionInfo, HemisphereSide } from '../data/brainRegions';
import { findNeurotransmitterForText } from '../data/neurotransmitters';

export type ExplanationDepth = 'simple' | 'expanded';

interface RegionDetailPanelProps {
  region: BrainRegionInfo | null;
  selectedSide: HemisphereSide | null;
  onChangeSide: (side: HemisphereSide) => void;
  depth: ExplanationDepth;
  onDepthChange: (depth: ExplanationDepth) => void;
  widePanel: boolean;
  onToggleWidePanel: () => void;
  onClose: () => void;
  onSelectRegion: (regionId: string) => void;
  onSelectNeurotransmitter: (ntId: string) => void;
  onFocusCamera: (region: BrainRegionInfo, side?: HemisphereSide | null) => void;
}

export default function RegionDetailPanel({
  region,
  selectedSide,
  onChangeSide,
  depth,
  onDepthChange,
  widePanel,
  onToggleWidePanel,
  onClose,
  onSelectRegion,
  onSelectNeurotransmitter,
  onFocusCamera,
}: RegionDetailPanelProps) {

  if (!region) return null;

  const currentIndex = BRAIN_REGIONS.findIndex((r) => r.id === region.id);
  const prevRegion = BRAIN_REGIONS[(currentIndex - 1 + BRAIN_REGIONS.length) % BRAIN_REGIONS.length];
  const nextRegion = BRAIN_REGIONS[(currentIndex + 1) % BRAIN_REGIONS.length];

  const isSimple = depth === 'simple';
  const lat = region.lateralization;
  const isBilateral = Boolean(lat && !lat.dominantOnly && (lat.right || lat.left));
  const effectiveSide: HemisphereSide | null = lat?.dominantOnly
    ? lat.dominantOnly
    : isBilateral
      ? selectedSide === 'L' || (selectedSide === 'midline' && lat?.midline)
        ? selectedSide
        : 'R'
      : null;
  const activeLatNote =
    effectiveSide === 'R'
      ? lat?.right
      : effectiveSide === 'L'
        ? lat?.left
        : effectiveSide === 'midline'
          ? lat?.midline
          : undefined;

  return (
    <aside
      dir="rtl"
      aria-label={`تفاصيل ${region.arabicName}`}
      className={`fixed top-16 right-4 bottom-24 z-30 flex flex-col overflow-hidden rounded-xl border border-slate-700/80 bg-[#0d1421]/96 shadow-2xl transition-[width] duration-200 ${
        widePanel && !isSimple
          ? 'w-[min(520px,calc(100vw-2rem))]'
          : 'w-[min(410px,calc(100vw-2rem))]'
      }`}
    >
      {/* Header */}
      <div className="border-b border-slate-800 px-5 py-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
              <span
                className="inline-block h-2.5 w-2.5 shrink-0 rounded-sm"
                style={{ backgroundColor: region.accentHex }}
                aria-hidden="true"
              />
              <span>
                {region.category === 'cortex'
                  ? 'الفصوص القشرية'
                  : region.category === 'sensory'
                    ? 'المناطق الحسية والحركية واللغوية'
                    : 'البنى العميقة والجهاز الحوفي'}
              </span>
              {region.brodmannArea && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-nums text-[11px] text-sky-400/90" dir="ltr">
                    {region.brodmannArea}
                  </span>
                </>
              )}
            </div>

            <h2 className="mt-1 font-display text-lg font-bold text-white sm:text-xl">
              {region.arabicName}
              {effectiveSide === 'R' && isBilateral && (
                <span className="mr-1.5 text-sm font-semibold text-sky-300">· الأيمن</span>
              )}
              {effectiveSide === 'L' && isBilateral && (
                <span className="mr-1.5 text-sm font-semibold text-sky-300">· الأيسر</span>
              )}
              {effectiveSide === 'midline' && isBilateral && (
                <span className="mr-1.5 text-sm font-semibold text-sky-300">· الدودة</span>
              )}
            </h2>
            {lat?.dominantOnly === 'L' && (
              <p className="mt-0.5 text-[11px] font-medium text-emerald-300/90">
                مقتصرة على النصف الأيسر المهيمن · Hémisphère gauche dominant
              </p>
            )}

            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
              <span dir="ltr" className="font-semibold text-amber-300/95">
                {region.frenchName}
              </span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span dir="ltr" className="font-mono-nums text-[11px] text-slate-400">
                {region.latinName}
              </span>
            </div>

            <p className="mt-1 text-xs text-sky-300/90">
              {region.systemLabel}{' '}
              <span dir="ltr" className="text-[11px] text-slate-400">
                ({region.frenchSystemLabel})
              </span>
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {!isSimple && (
              <button
                type="button"
                onClick={onToggleWidePanel}
                title={widePanel ? 'تصغير عرض اللوحة' : 'توسيع عرض اللوحة للقراءة'}
                className="hidden h-8 w-8 items-center justify-center rounded-lg border border-slate-700/80 bg-[#141f31] text-slate-300 transition-colors hover:border-sky-500/60 hover:text-sky-300 focus-visible:outline-2 focus-visible:outline-sky-400 sm:flex"
              >
                {widePanel ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              </button>
            )}
            <button
              type="button"
              onClick={() => onFocusCamera(region, effectiveSide)}
              title="تقريب الكاميرا على هذه البنية"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/80 bg-[#141f31] text-slate-300 transition-colors hover:border-sky-500/60 hover:text-sky-300 focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <Crosshair className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              title="إغلاق اللوحة"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/80 bg-[#141f31] text-slate-300 transition-colors hover:border-slate-500 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Hemisphere / Vermis Switcher for Bilateral Cortical & Cerebellar Regions */}
        {isBilateral && lat && (
          <div
            className={`mt-3 grid gap-1 rounded-lg border border-slate-800 bg-[#090e17] p-1 ${
              lat.midline ? 'grid-cols-3' : 'grid-cols-2'
            }`}
            role="group"
            aria-label="اختيار نصف الكرة الدماغية"
          >
            <button
              type="button"
              onClick={() => onChangeSide('R')}
              aria-pressed={effectiveSide === 'R'}
              className={`rounded-md px-2 py-1 text-[11.5px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 ${
                effectiveSide === 'R'
                  ? 'border border-amber-500/50 bg-amber-500/20 text-amber-200'
                  : 'border border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              النصف الأيمن
            </button>
            <button
              type="button"
              onClick={() => onChangeSide('L')}
              aria-pressed={effectiveSide === 'L'}
              className={`rounded-md px-2 py-1 text-[11.5px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 ${
                effectiveSide === 'L'
                  ? 'border border-amber-500/50 bg-amber-500/20 text-amber-200'
                  : 'border border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              النصف الأيسر
            </button>
            {lat.midline && (
              <button
                type="button"
                onClick={() => onChangeSide('midline')}
                aria-pressed={effectiveSide === 'midline'}
                className={`rounded-md px-2 py-1 text-[11.5px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 ${
                  effectiveSide === 'midline'
                    ? 'border border-amber-500/50 bg-amber-500/20 text-amber-200'
                    : 'border border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                الدودة
              </button>
            )}
          </div>
        )}

        {/* Depth Toggle: Simplified vs Enriched Expanded Explanation */}
        <div
          className="mt-2.5 grid grid-cols-2 gap-1 rounded-lg border border-slate-800 bg-[#090e17] p-1"
          role="group"
          aria-label="مستوى الشرح"
        >
          <button
            type="button"
            onClick={() => onDepthChange('simple')}
            aria-pressed={isSimple}
            className={`flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
              isSimple
                ? 'border border-emerald-500/40 bg-emerald-500/20 text-emerald-200'
                : 'border border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpenText className="h-3.5 w-3.5" />
            <span>شرح مبسط</span>
          </button>
          <button
            type="button"
            onClick={() => onDepthChange('expanded')}
            aria-pressed={!isSimple}
            className={`flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
              !isSimple
                ? 'border border-sky-500/40 bg-sky-500/20 text-sky-200'
                : 'border border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>شرح موسّع ومُثرى</span>
          </button>
        </div>
      </div>

      {/* Scrollable Clinical & Anatomical Content */}
      {isSimple ? (
        <div className="clinical-scroll flex-1 space-y-4 overflow-y-auto px-5 py-4 text-sm leading-relaxed text-slate-200">
          {activeLatNote && (
            <section className="rounded-lg border border-amber-500/35 bg-amber-500/10 p-3">
              <h3 className="font-display text-xs font-semibold text-amber-300">
                {activeLatNote.title}
              </h3>
              <p className="mt-1 text-[12.5px] leading-6 text-slate-200">
                {activeLatNote.description}
              </p>
            </section>
          )}

          <section className="rounded-lg border border-slate-800 bg-[#111a2a] p-3.5">
            <h3 className="font-display text-xs font-semibold text-sky-300">
              الفكرة الأساسية · En bref
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-7 text-slate-100">{region.simpleSummary}</p>
          </section>

          <section>
            <h3 className="font-display text-sm font-semibold text-amber-300">
              الخلاصة في علم النفس العيادي · Psychologie clinique
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-7 text-slate-300">{region.simpleClinical}</p>
          </section>

          <div className="h-px bg-slate-800/90" />

          <section>
            <h3 className="font-display text-sm font-semibold text-rose-300">
              أبرز الاضطرابات المرتبطة · Troubles associés
            </h3>
            <ul className="mt-2 space-y-1.5 text-[13px] text-slate-300">
              {region.associatedDisorders.map((disorder) => (
                <li key={disorder.name} className="flex items-baseline gap-2">
                  <span className="text-rose-400" aria-hidden="true">
                    •
                  </span>
                  <span className="font-medium text-slate-200">{disorder.name}</span>
                </li>
              ))}
            </ul>
          </section>

          <div className="pt-1">
            <button
              type="button"
              onClick={() => onDepthChange('expanded')}
              className="w-full rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-2 text-xs font-semibold text-sky-300 transition-colors hover:bg-sky-500/20"
            >
              عرض الشرح الموسّع (التشريح، السبل العصبية، والاختبارات العيادية)
            </button>
          </div>
        </div>
      ) : (
        <div className="clinical-scroll flex-1 space-y-5 overflow-y-auto px-5 py-4 text-sm leading-relaxed text-slate-200">
          {activeLatNote && (
            <section className="rounded-lg border border-amber-500/35 bg-amber-500/10 p-3.5">
              <h3 className="font-display text-xs font-semibold text-amber-300">
                التخصص النصفي المحدَّد · {activeLatNote.title}
              </h3>
              <p className="mt-1 text-[13px] leading-6 text-slate-200">
                {activeLatNote.description}
              </p>
            </section>
          )}

          {/* Summary */}
          <p className="font-medium text-slate-100">{region.summary}</p>

          <div className="h-px bg-slate-800/90" />

          {/* Neuroanatomy & Physiology */}
          <section>
            <h3 className="font-display text-sm font-semibold text-sky-300">
              التشريح والوظيفة الفسيولوجية · Neuroanatomie
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-7 text-slate-300">
              {region.anatomyAndFunction}
            </p>
          </section>

          {/* Neural Pathways & Connections */}
          <section>
            <h3 className="font-display text-sm font-semibold text-cyan-300">
              الروابط والسبل العصبية · Connexions et faisceaux
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-7 text-slate-300">
              {region.pathwaysAndConnections}
            </p>
          </section>

          <div className="h-px bg-slate-800/90" />

          {/* Clinical Psychology Significance */}
          <section>
            <h3 className="font-display text-sm font-semibold text-amber-300">
              الأهمية في علم النفس العيادي · Psychologie clinique
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-7 text-slate-300">
              {region.clinicalPsychology}
            </p>
          </section>

          {/* Neuropsychological Assessment */}
          <section>
            <h3 className="font-display text-sm font-semibold text-indigo-300">
              التقييم النيوروسيكولوجي والعيادي · Évaluation clinique
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-7 text-slate-300">
              {region.clinicalAssessment}
            </p>
          </section>

          {/* Therapeutic Implications */}
          <section>
            <h3 className="font-display text-sm font-semibold text-teal-300">
              التطبيقات العلاجية النفسية · Implications thérapeutiques
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-7 text-slate-300">
              {region.therapeuticImplications}
            </p>
          </section>

          <div className="h-px bg-slate-800/90" />

          {/* Associated Clinical Disorders */}
          <section>
            <h3 className="font-display text-sm font-semibold text-rose-300">
              الاضطرابات السريرية المرتبطة · Troubles associés
            </h3>
            <div className="mt-2.5 divide-y divide-slate-800/80 rounded-lg border border-slate-800 bg-[#0a101b]">
              {region.associatedDisorders.map((disorder) => (
                <div key={disorder.name} className="px-3.5 py-2.5">
                  <div className="font-display text-[13px] font-semibold text-slate-100">
                    {disorder.name}
                  </div>
                  <p className="mt-0.5 text-xs leading-6 text-slate-400">
                    {disorder.mechanism}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <div className="h-px bg-slate-800/90" />

          {/* Key Neurotransmitters */}
          <section>
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-semibold text-emerald-300">
                النواقل العصبية والمسارات الرئيسية · Neurotransmetteurs
              </h3>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500">
              انقر على أي ناقل عصبي لعرض بطاقته في القاموس.
            </p>
            <ul className="mt-2 space-y-1.5 text-[13px] text-slate-300">
              {region.neurotransmitters.map((nt) => {
                const matched = findNeurotransmitterForText(nt);
                if (!matched) {
                  return (
                    <li key={nt} className="flex items-baseline gap-2 px-1 py-0.5">
                      <span className="text-slate-500" aria-hidden="true">
                        •
                      </span>
                      <span>{nt}</span>
                    </li>
                  );
                }
                return (
                  <li key={nt}>
                    <button
                      type="button"
                      onClick={() => onSelectNeurotransmitter(matched.id)}
                      className="group flex w-full items-center justify-between gap-2 rounded-lg border border-slate-800/90 bg-[#0a101b] px-3 py-2 text-right transition-colors hover:border-emerald-500/45 hover:bg-emerald-500/10 focus-visible:outline-2 focus-visible:outline-emerald-400"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <FlaskConical
                          className="h-3.5 w-3.5 shrink-0 text-emerald-400/80 transition-colors group-hover:text-emerald-300"
                          aria-hidden="true"
                        />
                        <span className="truncate text-[12.5px] font-medium text-slate-200 group-hover:text-white">
                          {nt}
                        </span>
                      </span>
                      <ArrowLeft
                        className="h-3.5 w-3.5 shrink-0 text-slate-500 transition-colors group-hover:text-emerald-300"
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Clinical Case Note */}
          <section className="rounded-lg border border-slate-800 bg-[#121c2d] p-3.5">
            <h3 className="font-display text-xs font-semibold text-sky-300">
              ملاحظة سريرية لطلبة علم النفس · Note clinique
            </h3>
            <p className="mt-1 text-xs leading-6 text-slate-300">
              {region.clinicalCaseNote}
            </p>
          </section>
        </div>
      )}

      {/* Footer Navigation between structures */}
      <div className="flex items-center justify-between border-t border-slate-800 bg-[#0a101b] px-4 py-2.5 text-xs">
        <button
          type="button"
          onClick={() => onSelectRegion(prevRegion.id)}
          className="flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 font-medium text-slate-300 transition-colors hover:bg-slate-800/70 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <ArrowRight className="h-3.5 w-3.5" />
          <span className="max-w-[135px] truncate">{prevRegion.arabicName}</span>
        </button>

        <span className="font-mono-nums text-[11px] text-slate-500">
          {currentIndex + 1} / {BRAIN_REGIONS.length}
        </span>

        <button
          type="button"
          onClick={() => onSelectRegion(nextRegion.id)}
          className="flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 font-medium text-slate-300 transition-colors hover:bg-slate-800/70 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <span className="max-w-[135px] truncate">{nextRegion.arabicName}</span>
          <ArrowLeft className="h-3.5 w-3.5" />
        </button>
      </div>
    </aside>
  );
}
