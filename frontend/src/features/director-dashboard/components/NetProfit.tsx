// src/features/director-dashboard/components/NetProfit.tsx
import { TrendingUp } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import { motion, useReducedMotion } from "motion/react";
import NumberFlow from "@number-flow/react";
import { useIncome, useStats } from "../hooks/useDirectorData";
import { Change, State, formatSum } from "./shared";

const spring = {
  type: "spring",
  stiffness: 280,
  damping: 24,
  mass: 0.85,
} as const;
const soft = { type: "spring", stiffness: 180, damping: 22, mass: 1 } as const;

function AnimatedSum({ value }: { value: number }) {
  const reduced = useReducedMotion();
  if (reduced) return <span className="tabular-nums">{formatSum(value)}</span>;

  return (
    <NumberFlow
      value={value}
      locales="uz-UZ"
      format={{ style: "currency", currency: "UZS", maximumFractionDigits: 0 }}
      transformTiming={{ duration: 800, easing: "cubic-bezier(.22,1,.36,1)" }}
      spinTiming={{ duration: 800, easing: "cubic-bezier(.22,1,.36,1)" }}
      opacityTiming={{ duration: 300, easing: "ease-out" }}
      className="tabular-nums"
    />
  );
}

/* ------------------------------------------------------------------ */
/*  SKELETON                                                           */
/* ------------------------------------------------------------------ */

const skeletonTheme = {
  baseColor: "var(--pdp-card-border)",
  highlightColor: "var(--pdp-card-bg)",
};

function NetProfitSkeleton() {
  return (
    <section className="relative flex items-center gap-3 overflow-hidden rounded-[28px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-4 py-4 sm:gap-4 sm:px-5 sm:py-5">
      <Skeleton circle width={44} height={44} {...skeletonTheme} />
      <div className="min-w-0 flex-1">
        <Skeleton width={80} height={12} {...skeletonTheme} />
        <div className="my-1">
          <Skeleton width="70%" height={26} {...skeletonTheme} />
        </div>
        <Skeleton width="55%" height={12} {...skeletonTheme} />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  CARD                                                               */
/* ------------------------------------------------------------------ */

export default function NetProfit() {
  const income = useIncome();
  const stats = useStats();
  const reduced = useReducedMotion() ?? false;

  const loading = income.isLoading || stats.isLoading;

  if (loading) return <NetProfitSkeleton />;

  if (!income.data || !stats.data)
    return <State error={income.isError || stats.isError} />;

  return (
    <motion.section
      initial={reduced ? false : { opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={spring}
      whileHover={reduced ? undefined : { y: -4, scale: 1.01 }}
      whileTap={reduced ? undefined : { scale: 0.985 }}
      className="@container group relative flex items-center gap-3 overflow-hidden
                 rounded-[28px] border border-[var(--pdp-card-border)]
                 bg-[var(--pdp-card-bg)] text-[var(--foreground)]
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 px-4 py-4 sm:gap-4 sm:px-5 sm:py-5
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                 transition-[border-color,box-shadow,transform] duration-500
                 hover:border-[var(--pdp-card-hover-br)]
                 hover:shadow-[var(--pdp-card-hover-sh)]
                 will-change-transform"
    >
      {/* Верхний блик-линия */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px
                   bg-gradient-to-r from-transparent via-white/30 to-transparent
                   dark:via-white/20"
      />

      {/* Shine-блик при hover */}
      {!reduced && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-1/2 z-10 w-1/2 -skew-x-12
                     -translate-x-full bg-gradient-to-r from-transparent
                     via-[var(--pdp-shine)] to-transparent
                     transition-transform duration-[1100ms] ease-out
                     group-hover:translate-x-[340%]"
        />
      )}

      {/* Иконка */}
      <motion.div
        className="relative z-20 grid size-11 shrink-0 place-items-center rounded-2xl
                   bg-[var(--pdp-stat-accent-soft)] text-[var(--pdp-stat-accent-fg)]
                   origin-center sm:size-12 @4xl:scale-110"
        initial={reduced ? false : { opacity: 0, scale: 0.5, rotate: -15 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ ...spring, delay: 0.06 }}
        whileHover={reduced ? undefined : { scale: 1.12, rotate: 6 }}
      >
        <motion.span
          className="inline-flex"
          animate={reduced ? undefined : { y: [0, -3, 0] }}
          transition={
            reduced
              ? undefined
              : { duration: 2.4, repeat: Infinity, ease: "easeInOut" }
          }
        >
          <TrendingUp className="size-5" aria-hidden />
        </motion.span>
      </motion.div>

      {/* Текст */}
      <div className="relative z-20 min-w-0 flex-1">
        <motion.p
          className="text-[11px] font-semibold uppercase tracking-[0.12em]
                     text-[var(--pdp-stat-fg-muted)] @4xl:text-xs"
          initial={reduced ? false : { opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ ...soft, delay: 0.1 }}
        >
          Sof foyda
        </motion.p>

        <motion.p
          className="my-1 truncate text-xl font-bold tabular-nums
                     tracking-[-0.02em] text-[var(--pdp-stat-fg)]
                     sm:text-2xl @4xl:text-3xl
                     [text-shadow:0_1px_0_rgba(255,255,255,0.12),0_4px_12px_rgba(0,0,0,0.16)]"
          initial={reduced ? false : { opacity: 0, y: 12, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ ...spring, delay: 0.14 }}
        >
          <AnimatedSum value={income.data.net} />
        </motion.p>

        <motion.div
          initial={reduced ? false : { opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ ...soft, delay: 0.2 }}
        >
          <Change value={stats.data.profitChangePct} />
        </motion.div>
      </div>
    </motion.section>
  );
}
