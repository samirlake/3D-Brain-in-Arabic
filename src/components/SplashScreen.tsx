import { Brain, Play } from 'lucide-react';

interface SplashScreenProps {
  onStart: () => void;
}

export default function SplashScreen({ onStart }: SplashScreenProps) {
  return (
    <div
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="splash-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#080d16]/94 p-4 sm:p-6"
    >
      {/* Subtle radial scientific grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 42%, rgba(56, 189, 248, 0.16), transparent 58%), linear-gradient(rgba(148, 163, 184, 0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(148, 163, 184, 0.06) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 44px 44px, 44px 44px',
        }}
      />

      <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0d1421] shadow-2xl">
        {/* Top accent hairline */}
        <div
          aria-hidden="true"
          className="h-1 w-full bg-gradient-to-l from-sky-400 via-cyan-300 to-amber-400"
        />

        <div className="px-6 py-8 text-center sm:px-10 sm:py-10">
          {/* Emblem */}
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-xl border border-sky-500/35 bg-sky-500/10 text-sky-300">
            <Brain className="h-7 w-7" strokeWidth={1.75} />
          </div>

          {/* Main Title */}
          <h1
            id="splash-title"
            className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
          >
            الأطلس التشريحي العصبي للدماغ
          </h1>

          {/* Target Audience */}
          <p className="mt-2.5 text-base font-semibold text-sky-300 sm:text-lg">
            خاص بطلبة علم النفس
          </p>

          <div className="mx-auto my-6 h-px w-32 bg-slate-800" aria-hidden="true" />

          {/* Academic Credits */}
          <div className="space-y-1.5 text-sm leading-relaxed text-slate-200 sm:text-[15px]">
            <p className="font-medium text-slate-100">
              من تطوير الدكتور طارق سمير لكحل
            </p>
            <p className="text-slate-300">جامعة باتنة 1 الجزائر</p>
            <p className="font-mono-nums pt-1 text-xs font-semibold tracking-widest text-amber-300/90">
              2027
            </p>
          </div>

          {/* Primary Start Action */}
          <div className="mt-8">
            <button
              type="button"
              onClick={onStart}
              autoFocus
              className="inline-flex items-center justify-center gap-2.5 rounded-xl border border-sky-400/60 bg-sky-500 px-8 py-3 font-display text-base font-bold text-slate-950 shadow-lg transition-colors hover:bg-sky-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
            >
              <span>ابدأ</span>
              <Play className="h-4 w-4 fill-current rotate-180" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
