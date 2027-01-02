import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  X,
  CheckCircle2,
  XCircle,
  Loader2,
  Code2,
  ExternalLink,
} from "lucide-react";
import { useTeacherProblemCompletionsQuery } from "../../../../features/teacher-dashboard/models/teacherDashboard.queries";
import { safeUrl } from "../../../../shared/utils/safeUrl";

const EASE = [0.22, 1, 0.36, 1] as const;

type FilterTab = "all" | "solved" | "unsolved";

export default function ProblemCompletionsModal({
  taskId,
  onClose,
}: {
  taskId: number | null;
  onClose: () => void;
}) {
  const reduce = useReducedMotion() ?? false;
  const { data, isLoading, isError } =
    useTeacherProblemCompletionsQuery(taskId);
  const [tab, setTab] = useState<FilterTab>("all");

  useEffect(() => {
    if (!taskId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [taskId, onClose]);

  const students = data?.students ?? [];
  const filtered =
    tab === "solved"
      ? students.filter((s) => s.is_solved)
      : tab === "unsolved"
        ? students.filter((s) => !s.is_solved)
        : students;

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {taskId !== null && (
        <motion.div
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduce ? undefined : { opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Masala bo'yicha o'quvchilar ro'yxati"
            initial={reduce ? false : { opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: 0.18, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-[28px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] shadow-[0_24px_60px_-16px_rgba(0,0,0,0.55)]"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[var(--pdp-card-border)] px-6 py-5">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]">
                  <Code2 className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="truncate font-heading text-lg font-bold text-[var(--foreground)] sm:text-xl">
                    {data?.problem.title ?? "Yuklanmoqda..."}
                  </h2>
                  {data && (
                    <p className="mt-0.5 text-xs text-[var(--pdp-stat-fg-muted)]">
                      {data.problem.course_title} •{" "}
                      <span className="font-semibold text-[#4ade80]">
                        {data.solved_count} yechgan
                      </span>{" "}
                      /{" "}
                      <span className="font-semibold text-red-400">
                        {data.unsolved_count} yechmagan
                      </span>
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                aria-label="Yopish"
                onClick={onClose}
                className="pdp-focus grid size-9 shrink-0 place-items-center rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] text-[var(--pdp-stat-fg-muted)] transition hover:text-[var(--foreground)]"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Filter tabs */}
            {data && (
              <div className="flex flex-wrap items-center gap-2 border-b border-[var(--pdp-card-border)] px-6 py-3">
                {(
                  [
                    { id: "all", label: `Barchasi (${data.total_students})` },
                    {
                      id: "solved",
                      label: `Yechganlar (${data.solved_count})`,
                    },
                    {
                      id: "unsolved",
                      label: `Yechmaganlar (${data.unsolved_count})`,
                    },
                  ] as const
                ).map((t) => {
                  const active = tab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTab(t.id)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? t.id === "unsolved"
                            ? "border-red-500/40 bg-red-500/15 text-red-400"
                            : "border-[var(--pdp-lib-accent-fg)]/40 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]"
                          : "border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] text-[var(--pdp-stat-fg-muted)] hover:text-[var(--foreground)]"
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {isLoading ? (
                <div className="flex items-center justify-center py-12 text-sm text-[var(--pdp-stat-fg-muted)]">
                  <Loader2 className="mr-2 size-5 animate-spin text-[var(--pdp-lib-accent-fg)]" />
                  Ro&apos;yxat yuklanmoqda...
                </div>
              ) : isError ? (
                <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                  O&apos;quvchilar ro&apos;yxatini yuklab bo&apos;lmadi.
                </p>
              ) : filtered.length === 0 ? (
                <p className="py-10 text-center text-sm text-[var(--pdp-stat-fg-muted)]">
                  Bu bo&apos;limda o&apos;quvchi topilmadi.
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {filtered.map((s) => (
                    <li
                      key={s.student_id}
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 ${
                        s.is_solved
                          ? "border-[#00b533]/30 bg-[#00b533]/8"
                          : "border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)]"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`grid size-10 shrink-0 place-items-center rounded-full border text-xs font-bold ${
                            s.is_solved
                              ? "border-[#00b533]/40 bg-[#00b533]/15 text-[#4ade80]"
                              : "border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] text-[var(--pdp-stat-fg-muted)]"
                          }`}
                        >
                          {s.student_initials}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[var(--foreground)]">
                            {s.student_name}
                          </p>
                          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[var(--pdp-stat-fg-muted)]">
                            {s.group_name && <span>{s.group_name}</span>}
                            {s.is_solved && s.solved_at && (
                              <span>
                                •{" "}
                                {new Date(s.solved_at).toLocaleString("uz-UZ", {
                                  day: "2-digit",
                                  month: "2-digit",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            )}
                            {safeUrl(s.solution_url) && (
                              <a
                                href={safeUrl(s.solution_url) ?? undefined}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[#4ade80] hover:underline"
                              >
                                Yechim <ExternalLink className="size-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>

                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                          s.is_solved
                            ? "border-[#00b533]/35 bg-[#00b533]/12 text-[#4ade80]"
                            : "border-red-500/30 bg-red-500/10 text-red-400"
                        }`}
                      >
                        {s.is_solved ? (
                          <>
                            <CheckCircle2 className="size-3.5" />
                            Yechgan
                          </>
                        ) : (
                          <>
                            <XCircle className="size-3.5" />
                            Yechmagan
                          </>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
