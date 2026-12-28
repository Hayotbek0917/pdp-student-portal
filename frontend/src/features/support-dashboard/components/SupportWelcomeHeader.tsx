// SupportWelcomeHeader.tsx
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;

const wrap: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.08 } },
};

const line: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: SPRING },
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
  const { t } = useTranslation("supportDashboard");
  const reduce = useReducedMotion();

  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 170, damping: 19 }}
      className="relative isolate overflow-hidden rounded-3xl
                 border border-[var(--pdp-card-border)]
                 bg-[linear-gradient(120deg,var(--pdp-hw-bg-from)_0%,var(--pdp-hw-bg-to)_55%,var(--pdp-card-bg)_100%)]
                 px-5 py-6 sm:px-7 sm:py-7"
    >
      {/* emerald-свечение как у lead-блока */}
      <span
        aria-hidden
        className="pointer-events-none absolute -left-24 -top-24 -z-10 size-72 rounded-full
                   bg-emerald-400/20 blur-3xl"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-6 top-0 h-px
                   bg-gradient-to-r from-transparent via-white/25 to-transparent"
      />

      <motion.div
        variants={wrap}
        initial={reduce ? false : "hidden"}
        animate="show"
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="min-w-0">
          <motion.span
            variants={line}
            className="inline-flex items-center rounded-full px-3 py-1
                       text-[11px] font-semibold tracking-wide
                       bg-[#10b981]/15 text-[#10b981]
                       border border-[#10b981]/30"
          >
            {dateLabel}
          </motion.span>

          <motion.h1
            variants={line}
            className="mt-3 break-words text-2xl font-extrabold tracking-tight
                       sm:text-3xl lg:text-4xl text-[var(--foreground)]"
          >
            {t("welcome.hello", { name })}
          </motion.h1>

          <motion.p
            variants={line}
            className="mt-1.5 text-sm sm:text-base text-[var(--pdp-stat-fg-muted)]"
          >
            {t("welcome.todayLine", {
              today: todayCount,
              pending: pendingCount,
            })}
          </motion.p>
        </div>

        <motion.button
          type="button"
          variants={line}
          onClick={onAddSlot}
          whileHover={reduce ? undefined : { y: -2 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: "spring", stiffness: 350, damping: 24 }}
          className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-2xl
                     bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold
                     text-[var(--primary-foreground)]
                     shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_8px_24px_-10px_rgba(16,185,129,0.6)]
                     transition-[filter] hover:brightness-105"
        >
          <Plus className="size-4" aria-hidden />
          {t("welcome.addSlot")}
        </motion.button>
      </motion.div>
    </motion.section>
  );
}
