// ScheduledForToday.tsx
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import { Check, Clock, CalendarDays, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import NumberFlow from "@number-flow/react";
import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";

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
  const { t, ready } = useLazyTranslation("supportDashboard");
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
          initial={reduce ? false : { scale: 0, rotate: -90 }}
          animate={{ scale: 1, rotate: 0 }}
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
  const { t, ready } = useLazyTranslation("supportDashboard");
  const reduce = useReducedMotion() ?? false;

  const pendingCount = items.filter((i) => i.status === "pending").length;
  const approvedCount = items.length - pendingCount;
  const progress = items.length > 0 ? approvedCount / items.length : 0;
  const ringCircumference = 2 * Math.PI * 18;
  const ringOffset = ringCircumference * (1 - progress);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--y", `${e.clientY - rect.top}px`);
  };

  if (!ready) {
    return (
      <section className="min-w-0 rounded-3xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] p-4 sm:p-6">
        <div className="h-6 w-48 rounded bg-[var(--pdp-card-border)]/40 animate-pulse mb-4" />
        <div className="h-[72px] rounded-2xl bg-[var(--pdp-card-border)]/30 animate-pulse mb-4" />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-[84px] rounded-2xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] animate-pulse"
            />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="min-w-0 rounded-3xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] p-4 sm:p-6">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <motion.span
            initial={reduce ? false : { scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={SPRING}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--primary)]/10 text-[var(--primary)]"
            aria-hidden
          >
            <CalendarDays className="size-5" />
          </motion.span>
          <h2 className="min-w-0 break-words text-base font-bold text-[var(--foreground)] sm:text-lg">
            {t("schedule.title")}
          </h2>
        </div>
        <Link
          to="/schedule"
          className="group/link inline-flex shrink-0 items-center gap-1 rounded-xl px-2 py-1 text-sm font-semibold text-[#10b981] transition-[filter] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10b981] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--pdp-card-bg)]"
        >
          {t("schedule.viewAll")}
          <motion.span
            aria-hidden
            className="inline-flex"
            whileHover={reduce ? undefined : { x: 3 }}
            transition={SPRING}
          >
            <ArrowRight className="size-4" />
          </motion.span>
        </Link>
      </div>

      {/* Progress ring + counters */}
      <div className="mb-4 flex items-center gap-4 rounded-2xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] p-3 sm:p-4">
        <div className="relative grid h-12 w-12 shrink-0 place-items-center">
          <svg viewBox="0 0 44 44" className="h-12 w-12 -rotate-90" aria-hidden>
            <circle
              cx="22"
              cy="22"
              r="18"
              fill="none"
              stroke="var(--pdp-card-border)"
              strokeWidth="4"
            />
            <motion.circle
              cx="22"
              cy="22"
              r="18"
              fill="none"
              stroke="#10b981"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={ringCircumference}
              initial={reduce ? false : { strokeDashoffset: ringCircumference }}
              animate={{ strokeDashoffset: ringOffset }}
              transition={{ ...SPRING, delay: 0.15 }}
            />
          </svg>
          <span className="absolute text-[11px] font-bold tabular-nums text-[var(--foreground)]">
            <NumberFlow value={Math.round(progress * 100)} />%
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-[var(--pdp-stat-fg-muted)]">
            {t("schedule.progressLabel", { defaultValue: "Approved today" })}
          </p>
          <p className="mt-0.5 flex items-baseline gap-1 text-sm font-semibold text-[var(--foreground)]">
            <span className="tabular-nums">
              <NumberFlow value={approvedCount} />
            </span>
            <span className="text-[var(--pdp-stat-fg-muted)]">/</span>
            <span className="tabular-nums text-[var(--pdp-stat-fg-muted)]">
              <NumberFlow value={items.length} />
            </span>
          </p>
        </div>
        {pendingCount > 0 && (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-400">
            <motion.span
              aria-hidden
              className="h-1.5 w-1.5 rounded-full bg-amber-500"
              animate={
                reduce
                  ? undefined
                  : { scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }
              }
              transition={{
                duration: 1.6,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
            <NumberFlow value={pendingCount} />
          </span>
        )}
      </div>

      {/* Items */}
      <ul className="space-y-3">
        <AnimatePresence initial={false} mode="popLayout">
          {items.map((item, i) => {
            const approved = item.status === "approved";
            return (
              <motion.li
                key={item.id}
                layout
                initial={reduce ? false : { opacity: 0, y: 20, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  reduce
                    ? undefined
                    : {
                        opacity: 0,
                        x: -28,
                        scale: 0.96,
                        transition: { duration: 0.2 },
                      }
                }
                transition={{ ...SPRING, delay: Math.min(i, 6) * 0.07 }}
                whileHover={reduce ? undefined : { y: -4 }}
                onMouseMove={(e) =>
                  handleMove(e as unknown as React.MouseEvent<HTMLDivElement>)
                }
                style={{ ["--x" as string]: "50%", ["--y" as string]: "50%" }}
                className="group relative list-none overflow-hidden rounded-2xl
                           border border-[var(--pdp-card-border)]
                           bg-[var(--pdp-card-bg)]
                           p-4 transition-[border-color,box-shadow] duration-300
                           hover:border-[#10b981]/40
                           hover:shadow-[0_12px_32px_-14px_rgba(16,185,129,0.45)]
                           sm:p-5"
              >
                {/* cursor spotlight */}
                {!reduce && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 opacity-0
                               transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                      background:
                        "radial-gradient(200px circle at var(--x) var(--y), rgba(16,185,129,0.14), transparent 65%)",
                    }}
                  />
                )}

                {/* left status bar */}
                <motion.span
                  aria-hidden
                  className={`absolute inset-y-0 left-0 w-1 ${
                    approved ? "bg-[#10b981]" : "bg-amber-500"
                  }`}
                  initial={reduce ? false : { scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ ...SPRING, delay: 0.1 + Math.min(i, 6) * 0.07 }}
                  style={{ transformOrigin: "top" }}
                />

                <div className="relative flex flex-col gap-3 pl-2 sm:flex-row sm:items-center sm:justify-between">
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
                      <motion.span
                        layout
                        initial={reduce ? false : { scale: 0.85, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={SPRING}
                        className="inline-flex items-center gap-1.5 rounded-xl
                                   bg-[#10b981]/12 px-3 py-2 text-xs font-semibold
                                   text-[#10b981] border border-[#10b981]/30"
                      >
                        <Check className="size-3.5" aria-hidden />
                        {t("schedule.statusApproved")}
                      </motion.span>
                    ) : (
                      <motion.button
                        type="button"
                        onClick={() => onApprove?.(item.id)}
                        whileHover={reduce ? undefined : { y: -2, scale: 1.02 }}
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
                                   transition-[filter] hover:brightness-105
                                   focus-visible:outline-none focus-visible:ring-2
                                   focus-visible:ring-[var(--primary)]
                                   focus-visible:ring-offset-2
                                   focus-visible:ring-offset-[var(--pdp-card-bg)]"
                      >
                        {t("schedule.approve")}
                      </motion.button>
                    )}
                  </div>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </section>
  );
}
