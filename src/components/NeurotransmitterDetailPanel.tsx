import { ArrowLeft, ArrowRight, BookOpenText, FlaskConical, Maximize2, Minimize2, Sparkles, X } from 'lucide-react';
import { BRAIN_REGION_MAP } from '../data/brainRegions';
import {
  NEUROTRANSMITTERS,
  NEUROTRANSMITTER_CATEGORIES,
  NeurotransmitterInfo,
} from '../data/neurotransmitters';
import { ExplanationDepth } from './RegionDetailPanel';

interface NeurotransmitterDetailPanelProps {
  neurotransmitter: NeurotransmitterInfo | null;
  depth: ExplanationDepth;
  onDepthChange: (depth: ExplanationDepth) => void;
  widePanel: boolean;
  onToggleWidePanel: () => void;
  onClose: () => void;
  onSelectNeurotransmitter: (id: string) => void;
  onOpenRegion: (regionId: string) => void;
}

export default function NeurotransmitterDetailPanel({
  neurotransmitter,
  depth,
  onDepthChange,
  widePanel,
  onToggleWidePanel,
  onClose,
  onSelectNeurotransmitter,
  onOpenRegion,
}: NeurotransmitterDetailPanelProps) {
  if (!neurotransmitter) return null;

  const currentIndex = NEUROTRANSMITTERS.findIndex((nt) => nt.id === neurotransmitter.id);
  const prevNt =
    NEUROTRANSMITTERS[(currentIndex - 1 + NEUROTRANSMITTERS.length) % NEUROTRANSMITTERS.length];
  const nextNt = NEUROTRANSMITTERS[(currentIndex + 1) % NEUROTRANSMITTERS.length];
  const categoryMeta = NEUROTRANSMITTER_CATEGORIES[neurotransmitter.category];
  const isSimple = depth === 'simple';

  const relatedRegions = neurotransmitter.relatedRegionIds
    .map((id) => BRAIN_REGION_MAP[id])
    .filter((region): region is NonNullable<typeof region> => Boolean(region));

  return (
    <aside
      dir="rtl"
      aria-label={`تفاصيل ${neurotransmitter.arabicName}`}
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
                style={{ backgroundColor: neurotransmitter.accentHex }}
                aria-hidden="true"
              />
              <FlaskConical className="h-3.5 w-3.5 shrink-0 text-emerald-400/90" aria-hidden="true" />
              <span>{categoryMeta.labelAr}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-nums text-[11px] text-emerald-300/90" dir="ltr">
                {neurotransmitter.abbreviation}
              </span>
            </div>

            <h2 className="mt-1 font-display text-lg font-bold text-white sm:text-xl">
              {neurotransmitter.arabicName}
            </h2>

            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
              <span dir="ltr" className="font-semibold text-amber-300/95">
                {neurotransmitter.frenchName}
              </span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span dir="ltr" className="font-mono-nums text-[11px] text-slate-400">
                {categoryMeta.labelFr}
              </span>
            </div>

            <p className="mt-1 text-xs text-emerald-300/90">
              {neurotransmitter.effectType}{' '}
              <span dir="ltr" className="text-[11px] text-slate-400">
                ({neurotransmitter.frenchEffectType})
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
              onClick={onClose}
              title="إغلاق اللوحة"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/80 bg-[#141f31] text-slate-300 transition-colors hover:border-slate-500 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Depth Toggle */}
        <div
          className="mt-3 grid grid-cols-2 gap-1 rounded-lg border border-slate-800 bg-[#090e17] p-1"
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

      {/* Content */}
      {isSimple ? (
        <div className="clinical-scroll flex-1 space-y-4 overflow-y-auto px-5 py-4 text-sm leading-relaxed text-slate-200">
          <section className="rounded-lg border border-slate-800 bg-[#111a2a] p-3.5">
            <h3 className="font-display text-xs font-semibold text-emerald-300">
              الفكرة الأساسية · En bref
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-7 text-slate-100">
              {neurotransmitter.simpleSummary}
            </p>
          </section>

          <section>
            <h3 className="font-display text-sm font-semibold text-amber-300">
              الخلاصة في علم النفس العيادي · Psychologie clinique
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-7 text-slate-300">
              {neurotransmitter.simpleClinical}
            </p>
          </section>

          <div className="h-px bg-slate-800/90" />

          <section>
            <h3 className="font-display text-sm font-semibold text-sky-300">
              أبرز المناطق المرتبطة على المجسّم · Régions associées
            </h3>
            <div className="mt-2 divide-y divide-slate-800/70 rounded-lg border border-slate-800 bg-[#0a101b]">
              {relatedRegions.map((reg) => (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => onOpenRegion(reg.id)}
                  className="flex w-full items-center justify-between gap-2 px-3 py-2 text-right transition-colors hover:bg-slate-800/60"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2 w-2 shrink-0 rounded-sm"
                      style={{ backgroundColor: reg.accentHex }}
                      aria-hidden="true"
                    />
                    <span className="truncate text-xs font-semibold text-slate-100">
                      {reg.arabicName}
                    </span>
                  </div>
                  <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                </button>
              ))}
            </div>
          </section>

          <div className="pt-1">
            <button
              type="button"
              onClick={() => onDepthChange('expanded')}
              className="w-full rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-2 text-xs font-semibold text-sky-300 transition-colors hover:bg-sky-500/20"
            >
              عرض الشرح الموسّع (المنشأ، المسارات، الاختلالات، والدواء)
            </button>
          </div>
        </div>
      ) : (
        <div className="clinical-scroll flex-1 space-y-5 overflow-y-auto px-5 py-4 text-sm leading-relaxed text-slate-200">
          <p className="font-medium text-slate-100">{neurotransmitter.simpleSummary}</p>

          <div className="h-px bg-slate-800/90" />

          {/* Origin */}
          <section>
            <h3 className="font-display text-sm font-semibold text-sky-300">
              المنشأ التشريحي الرئيسي · Origine anatomique
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-7 text-slate-300">
              {neurotransmitter.primaryOrigin}
            </p>
          </section>

          {/* Key Pathways */}
          <section>
            <h3 className="font-display text-sm font-semibold text-cyan-300">
              المسارات العصبية الرئيسية · Voies principales
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-7 text-slate-300">
              {neurotransmitter.keyPathways}
            </p>
          </section>

          {/* Physiological Role */}
          <section>
            <h3 className="font-display text-sm font-semibold text-teal-300">
              الوظيفة الفسيولوجية · Rôle physiologique
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-7 text-slate-300">
              {neurotransmitter.physiologicalRole}
            </p>
          </section>

          <div className="h-px bg-slate-800/90" />

          {/* Clinical Psychology */}
          <section>
            <h3 className="font-display text-sm font-semibold text-amber-300">
              الأهمية في علم النفس العيادي · Psychologie clinique
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-7 text-slate-300">
              {neurotransmitter.clinicalPsychology}
            </p>
          </section>

          {/* Imbalance & Disorders */}
          <section>
            <h3 className="font-display text-sm font-semibold text-rose-300">
              دلالات الاختلال والاضطرابات · Déséquilibres & troubles
            </h3>
            <div className="mt-2.5 divide-y divide-slate-800/80 rounded-lg border border-slate-800 bg-[#0a101b]">
              {neurotransmitter.disordersAndImbalance.map((item) => (
                <div key={item.state} className="px-3.5 py-2.5">
                  <div className="font-display text-[13px] font-semibold text-slate-100">
                    {item.state}
                  </div>
                  <p className="mt-0.5 text-xs leading-6 text-slate-400">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Pharmacological classes */}
          <section className="rounded-lg border border-slate-800 bg-[#121c2d] p-3.5">
            <h3 className="font-display text-xs font-semibold text-emerald-300">
              المرجع الدوائي العام (للفهم العيادي) · Psychopharmacologie
            </h3>
            <p className="mt-1 text-xs leading-6 text-slate-300">
              {neurotransmitter.pharmacologicalClasses}
            </p>
          </section>

          <div className="h-px bg-slate-800/90" />

          {/* Jump to related 3D regions */}
          <section>
            <h3 className="font-display text-sm font-semibold text-indigo-300">
              البنى التشريحية المرتبطة (انقر للتركيز ثلاثي الأبعاد) · Régions liées
            </h3>
            <div className="mt-2 divide-y divide-slate-800/70 rounded-lg border border-slate-800 bg-[#0a101b]">
              {relatedRegions.map((reg) => (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => onOpenRegion(reg.id)}
                  className="flex w-full items-center justify-between gap-2 px-3.5 py-2 text-right transition-colors hover:bg-slate-800/60"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-sm"
                      style={{ backgroundColor: reg.accentHex }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="truncate font-display text-xs font-semibold text-slate-100">
                        {reg.arabicName}
                      </div>
                      <div dir="ltr" className="truncate text-right text-[10.5px] text-slate-400">
                        {reg.frenchName}
                      </div>
                    </div>
                  </div>
                  <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Footer Navigation */}
      <div className="flex items-center justify-between border-t border-slate-800 bg-[#0a101b] px-4 py-2.5 text-xs">
        <button
          type="button"
          onClick={() => onSelectNeurotransmitter(prevNt.id)}
          className="flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 font-medium text-slate-300 transition-colors hover:bg-slate-800/70 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <ArrowRight className="h-3.5 w-3.5" />
          <span className="max-w-[135px] truncate">{prevNt.arabicName}</span>
        </button>

        <span className="font-mono-nums text-[11px] text-slate-500">
          {currentIndex + 1} / {NEUROTRANSMITTERS.length}
        </span>

        <button
          type="button"
          onClick={() => onSelectNeurotransmitter(nextNt.id)}
          className="flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 font-medium text-slate-300 transition-colors hover:bg-slate-800/70 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <span className="max-w-[135px] truncate">{nextNt.arabicName}</span>
          <ArrowLeft className="h-3.5 w-3.5" />
        </button>
      </div>
    </aside>
  );
}
