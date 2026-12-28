import { MessageSquare } from "lucide-react";

export default function ParentTeacherNote() {
  return (
    <section
      className="flex flex-1 flex-col rounded-2xl border border-white/[0.06]
                 bg-[#111a24] p-5 sm:p-6
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]"
    >
      <div className="flex items-center gap-2.5">
        <MessageSquare className="h-4 w-4 text-[#4ade80]" />
        <h2 className="text-base font-semibold text-[#4ade80] sm:text-lg">
          Ustozning so'nggi izohi
        </h2>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
        “Madina guruh yetakchisi. Amaliy loyihalarni juda chiroyli va toza kod
        bilan bajarmoqda.”
      </p>

      <div className="mt-auto pt-8">
        <div className="h-px w-full bg-white/[0.06]" />
        <p className="mt-3 text-xs text-slate-500">— Sardorbek Alimov</p>
      </div>
    </section>
  );
}
