// ScheduledForToday.tsx
import { motion, useReducedMotion } from "framer-motion";
import { Check, Clock } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

export type ScheduledItem = {
  id: string | number;
  studentName: string;
  /** "14:00 - 15:00" */
  timeRange: string;
  /** "Frontend N32" */
  group: string;
  /** "React Context API" */
  topic: string;
  status: "approved" | "pending";
};

type Props = {
  items: ScheduledItem[];
  onApprove?: (id: ScheduledItem["id"]) => void;
};

const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;

function StatusBadge({
  status,
  reduce,
}: {
  status: ScheduledItem["status"];
  reduce: boolean;
}) {
  const { t } = useTranslation("supportDashboard");
  const approved = status === "approved";

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5
                  text-[11px] font-semibold
                  ${
                    approved
                      ? "bg-[#10b981]/15 text-[#10b981] border border-[#10b981]/30"
                      : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                  }`}
    >
      {approved && (
        <motion.span
          initial={reduce ? false : { scale: 0 }}
          animate={{ scale: 1 }}
          transition={SPRING}
          className="grid place-items-center"
        >
          <Check className="size-3" aria-hidden />
        </motion.span>
      )}
      {t(approved ? "schedule.statusApproved" : "schedule.statusPending")}
    </span>
  );
}

export function ScheduledForToday({ items, onApprove }: Props) {
  const { t } = useTranslation("supportDashboard");
  const reduce = useReducedMotion() ?? false;

  return (
    <section className="min-w-0 rounded-3xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="min-w-0 break-words text-base font-bold text-[var(--foreground)] sm:text-lg">
          {t("schedule.title")}
        </h2>
        <Link
          to="/schedule"
          className="shrink-0 text-sm font-semibold text-[#10b981] transition-[filter] hover:brightness-110"
        >
          {t("schedule.viewAll")} →
        </Link>
      </div>

      <div className="space-y-3">
        {items.map((item, i) => {
          const approved = item.status === "approved";
          return (
            <motion.div
              key={item.id}
              initial={reduce ? false : { opacity: 0, y: 20, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ ...SPRING, delay: Math.min(i, 6) * 0.07 }}
              whileHover={reduce ? undefined : { y: -3 }}
              className="group relative overflow-hidden rounded-2xl
                         border border-[var(--pdp-card-border)]
                         bg-[var(--pdp-card-bg)]
                         p-4 transition-colors duration-300
                         hover:border-[#10b981]/40
                         sm:p-5"
            >
              {/* hover-spotlight */}
              {!reduce && (
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 opacity-0
                             transition-opacity duration-300 group-hover:opacity-10
                             bg-[radial-gradient(280px_circle_at_50%_0%,#10b981,transparent)]"
                />
              )}

              <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="break-words text-sm font-bold text-[var(--foreground)] sm:text-base">
                      {item.studentName}
                    </h3>
                    <StatusBadge status={item.status} reduce={reduce} />
                  </div>

                  <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--pdp-stat-fg-muted)] sm:text-sm">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="size-3.5 shrink-0" aria-hidden />
                      {item.timeRange}
                    </span>
                    <span aria-hidden>•</span>
                    <span>{item.group}</span>
                    <span aria-hidden>•</span>
                    <span className="break-words">{item.topic}</span>
                  </p>
                </div>

                <div className="shrink-0 sm:ml-4">
                  {approved ? (
                    <span
                      className="inline-flex items-center gap-1.5 rounded-xl
                                 bg-[#10b981]/12 px-3 py-2 text-xs font-semibold
                                 text-[#10b981] border border-[#10b981]/30"
                    >
                      <Check className="size-3.5" aria-hidden />
                      {t("schedule.statusApproved")}
                    </span>
                  ) : (
                    <motion.button
                      type="button"
                      onClick={() => onApprove?.(item.id)}
                      whileHover={reduce ? undefined : { y: -2 }}
                      whileTap={{ scale: 0.96 }}
                      transition={{
                        type: "spring",
                        stiffness: 350,
                        damping: 24,
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl
                                 bg-[var(--primary)] px-3.5 py-2 text-xs font-semibold
                                 text-[var(--primary-foreground)]
                                 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_6px_18px_-8px_rgba(16,185,129,0.6)]
                                 transition-[filter] hover:brightness-105"
                    >
                      {t("schedule.approve")}
                    </motion.button>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
