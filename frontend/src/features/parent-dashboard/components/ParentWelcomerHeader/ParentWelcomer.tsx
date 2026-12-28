import { ArrowRight, Clock } from "lucide-react";

export default function ParentWelcomer() {
  return (
    <section
      className="relative overflow-hidden rounded-2xl border border-[#1f4d35]/70
                 bg-gradient-to-r from-[#0d2419] via-[#0f2b1d] to-[#0d1f17]
                 p-5 sm:p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
    >
      {/* subtle green glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full
                   bg-[#00b533]/10 blur-3xl"
      />

      <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        {/* Left */}
        <div className="flex items-center gap-4 sm:gap-5">
          <div
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl
                       border-2 border-[#22c55e]/80 bg-[#0b1f15] text-xl font-bold
                       tracking-wide text-[#4ade80] shadow-[0_0_0_4px_rgba(34,197,94,0.06)]"
          >
            MK
          </div>

          <div className="min-w-0">
            <span
              className="inline-flex items-center rounded-full border border-[#1f4d35]
                         bg-[#0e2a1c]/80 px-3 py-1 text-[11px] sm:text-xs font-medium
                         text-[#4ade80]"
            >
              Web Dasturlash #08 • Frontend • React &amp; Tailwind
            </span>

            <h1 className="mt-2 truncate text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Madina Karimova
            </h1>

            <p className="mt-1 text-sm text-slate-400">
              Guruh mentori:{" "}
              <span className="font-medium text-slate-200">
                Sardorbek Alimov
              </span>
            </p>
          </div>
        </div>

        {/* Right: next lesson */}
        <div
          className="w-full max-w-[320px] shrink-0 rounded-xl border border-white/10
                     bg-[#0c1a14]/70 p-4 backdrop-blur-sm"
        >
          <div className="flex items-start justify-between">
            <span className="text-xs font-medium text-slate-400">
              Keyingi dars
            </span>
            <ArrowRight className="h-4 w-4 text-slate-500" />
          </div>

          <p className="mt-1.5 text-base font-semibold text-white">
            10.2 — Next.js Routing
          </p>

          <div className="mt-2 flex items-center gap-1.5 text-xs text-[#4ade80]">
            <Clock className="h-3.5 w-3.5" />
            <span>Seshanba, 16:30 – 18:30</span>
          </div>
        </div>
      </div>
    </section>
  );
}
