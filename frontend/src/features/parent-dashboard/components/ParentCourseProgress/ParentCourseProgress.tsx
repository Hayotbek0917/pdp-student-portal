export default function ParentCourseProgress() {
  const percent = 82;

  return (
    <section
      className="rounded-2xl border border-white/[0.06] bg-[#111a24]
                 p-5 sm:p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-white sm:text-lg">
          Kurs progressi
        </h2>
        <span className="text-lg font-bold text-[#4ade80] sm:text-xl">
          {percent}%
        </span>
      </div>

      <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#22c55e] to-[#4ade80]
                     shadow-[0_0_12px_rgba(74,222,128,0.5)] transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>

      <p className="mt-4 text-sm text-slate-400">
        Joriy mavzu:{" "}
        <span className="font-semibold text-slate-200">
          10.2 — Next.js Routing
        </span>
      </p>
    </section>
  );
}
