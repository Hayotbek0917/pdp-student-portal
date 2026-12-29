// SupportWelcomeHeader.tsx
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { Plus, Sparkles } from "lucide-react";
import NumberFlow from "@number-flow/react";
import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";

const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;

const wrap: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.08 } },
};

const line: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: SPRING },
};

const blurLine: Variants = {
  hidden: { opacity: 0, y: 18, filter: "blur(10px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: SPRING,
  },
};

type Props = {
  /** "Dushanba, 28-Dekabr" */
  dateLabel: string;
  /** "Jasurbek Abdullayev" */
  name: string;
  todayCount: number;
  pendingCount: number;
  onAddSlot?: () => void;
};

export function SupportWelcomeHeader({
  dateLabel,
  name,
  todayCount,
  pendingCount,
  onAddSlot,
}: Props) {
  const { t, ready } = useLazyTranslation("supportDashboard");
  const reduce = useReducedMotion();

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--y", `${e.clientY - rect.top}px`);
  };

  if (!ready) {
    return (
      <section
        className="relative isolate overflow-hidden rounded-3xl
                          border border-[var(--pdp-card-border)]
                          bg-[var(--pdp-card-bg)] px-5 py-6 sm:px-7 sm:py-7"
      >
        <div className="h-14 w-14 rounded-2xl bg-[var(--pdp-card-border)]/40 animate-pulse mb-3" />
        <div className="h-8 w-64 max-w-full rounded-lg bg-[var(--pdp-card-border)]/40 animate-pulse mb-2" />
        <div className="h-4 w-40 rounded bg-[var(--pdp-card-border)]/40 animate-pulse" />
      </section>
    );
  }

  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 170, damping: 19 }}
      onMouseMove={handleMove}
      style={{ ["--x" as string]: "50%", ["--y" as string]: "50%" }}
      className="group relative isolate overflow-hidden rounded-3xl
                 border border-[var(--pdp-card-border)]
                 bg-[linear-gradient(120deg,var(--pdp-hw-bg-from)_0%,var(--pdp-hw-bg-to)_55%,var(--pdp-card-bg)_100%)]
                 px-5 py-6 sm:px-7 sm:py-7"
    >
      {/* emerald-свечение как у lead-блока */}
      <motion.span
        aria-hidden
        className="pointer-events-none absolute -left-24 -top-24 -z-10 size-72 rounded-full
                   bg-emerald-400/20 blur-3xl"
        animate={
          reduce
            ? undefined
            : { scale: [1, 1.15, 1], opacity: [0.6, 0.85, 0.6] }
        }
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-6 top-0 h-px
                   bg-gradient-to-r from-transparent via-white/25 to-transparent"
      />

      {/* cursor spotlight */}
      {!reduce && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 opacity-0
                     transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background:
              "radial-gradient(320px circle at var(--x) var(--y), rgba(16,185,129,0.12), transparent 65%)",
          }}
        />
      )}

      <motion.div
        variants={wrap}
        initial={reduce ? false : "hidden"}
        animate="show"
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="min-w-0">
          {/* Icon 56px with pulsing ring */}
          <motion.div variants={line} className="mb-3 flex items-center gap-3">
            <div className="relative inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--pdp-card-bg)] ring-1 ring-[var(--pdp-card-border)]">
              <motion.span
                aria-hidden
                className="absolute inset-0 rounded-2xl ring-2 ring-[#10b981]/40"
                animate={
                  reduce
                    ? undefined
                    : { scale: [1, 1.18, 1], opacity: [0.6, 0, 0.6] }
                }
                transition={{
                  duration: 2.4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
              <Sparkles className="h-7 w-7 text-[#10b981]" aria-hidden />
            </div>

            <motion.span
              variants={line}
              className="inline-flex items-center rounded-full px-3 py-1
                         text-[11px] font-semibold tracking-wide
                         bg-[#10b981]/15 text-[#10b981]
                         border border-[#10b981]/30"
            >
              {dateLabel}
            </motion.span>
          </motion.div>

          <motion.h1
            variants={blurLine}
            className="break-words text-2xl font-extrabold tracking-tight
                       sm:text-3xl lg:text-4xl text-[var(--foreground)]"
          >
            {t("welcome.hello", { name })}
          </motion.h1>

          <motion.p
            variants={blurLine}
            className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm sm:text-base text-[var(--pdp-stat-fg-muted)]"
          >
            <span className="inline-flex items-center gap-1">
              <span className="font-semibold text-[var(--foreground)] tabular-nums">
                <NumberFlow value={todayCount} />
              </span>
              <span aria-hidden>•</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="font-semibold text-amber-400 tabular-nums">
                <NumberFlow value={pendingCount} />
              </span>
            </span>
            <span className="sr-only">
              {t("welcome.todayLine", {
                today: todayCount,
                pending: pendingCount,
              })}
            </span>
          </motion.p>
        </div>

        <motion.button
          type="button"
          variants={line}
          onClick={onAddSlot}
          whileHover={reduce ? undefined : { y: -2, scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: "spring", stiffness: 350, damping: 24 }}
          className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-2xl
                     bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold
                     text-[var(--primary-foreground)]
                     shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_8px_24px_-10px_rgba(16,185,129,0.6)]
                     transition-[filter] hover:brightness-105
                     focus-visible:outline-none focus-visible:ring-2
                     focus-visible:ring-[var(--primary)]
                     focus-visible:ring-offset-2
                     focus-visible:ring-offset-[var(--pdp-card-bg)]"
        >
          <motion.span
            aria-hidden
            className="inline-flex"
            animate={reduce ? undefined : { rotate: [0, 90, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            <Plus className="size-4" />
          </motion.span>
          {t("welcome.addSlot")}
        </motion.button>
      </motion.div>
    </motion.section>
  );
}
