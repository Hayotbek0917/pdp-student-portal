import { Play, Video } from "lucide-react";

export default function ParentPanelHelp() {
  return (
    <section
      className="flex h-full flex-col rounded-2xl border border-white/[0.06]
                 bg-[#111a24] p-5 sm:p-6
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-white sm:text-lg">
            Paneldan qanday foydalaniladi?
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Ota-onalar uchun qisqa video qo'llanma
          </p>
        </div>

        <span
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full
                     border border-[#1f4d35] bg-[#0e2a1c] px-2.5 py-1
                     text-xs font-medium text-[#4ade80]"
        >
          <Video className="h-3.5 w-3.5" />
          3:20
        </span>
      </div>

      {/* Video mock */}
      <div
        className="relative mt-5 flex-1 overflow-hidden rounded-xl
                   border border-white/[0.06] bg-[#0b1219] min-h-[240px]"
      >
        {/* Fake dashboard wireframe */}
        <div className="flex h-full w-full">
          {/* sidebar */}
          <div className="hidden w-16 flex-col gap-2 border-r border-white/[0.04] p-3 sm:flex">
            <div className="h-2 w-8 rounded-full bg-white/10" />
            <div className="h-2 w-10 rounded-full bg-[#22c55e]/40" />
            <div className="h-2 w-8 rounded-full bg-white/10" />
            <div className="h-2 w-9 rounded-full bg-white/10" />
          </div>

          {/* main */}
          <div className="flex-1 p-4">
            {/* top bar */}
            <div className="flex items-center gap-3">
              <div className="h-2 w-2 rounded-full bg-[#22c55e]/70" />
              <div className="h-2 w-28 rounded-full bg-white/10" />
              <div className="ml-auto h-2 w-16 rounded-full bg-white/10" />
            </div>

            {/* 4 cards */}
            <div className="mt-4 grid grid-cols-4 gap-2">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-10 rounded-md border border-white/[0.05] bg-white/[0.03]"
                >
                  <div className="mt-1.5 ml-1.5 h-1.5 w-5 rounded-full bg-[#22c55e]/50" />
                  <div className="mt-1 ml-1.5 h-1.5 w-8 rounded-full bg-white/10" />
                </div>
              ))}
            </div>

            {/* content rows */}
            <div className="mt-4 space-y-2.5">
              <div className="h-2 w-1/2 rounded-full bg-white/10" />
              <div className="h-2 w-3/4 rounded-full bg-white/[0.06]" />
              <div className="h-2 w-2/3 rounded-full bg-white/[0.06]" />
            </div>
          </div>
        </div>

        {/* Overlay play button */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/20">
          <button
            type="button"
            aria-label="Play video"
            className="flex h-16 w-16 items-center justify-center rounded-full
                       bg-[#22c55e] text-black shadow-[0_8px_30px_rgba(34,197,94,0.45)]
                       transition-transform hover:scale-105 active:scale-95"
          >
            <Play className="ml-0.5 h-7 w-7 fill-black" />
          </button>
        </div>

        {/* Duration badge */}
        <span
          className="absolute bottom-3 right-3 rounded-md border border-white/10
                     bg-black/60 px-2 py-0.5 text-[11px] font-medium text-slate-200"
        >
          3:20
        </span>
      </div>
    </section>
  );
}
