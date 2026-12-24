// src/features/director-dashboard/components/StudentsByBranchChart.tsx
import { motion, useReducedMotion } from "motion/react";
import NumberFlow from "@number-flow/react";
import { useBranchStudents } from "../hooks/useDirectorData";
import { Card, State, formatNum } from "./shared";

const cardSpring = {
  type: "spring",
  stiffness: 240,
  damping: 24,
  mass: 0.9,
} as const;
const rowSpring = {
  type: "spring",
  stiffness: 220,
  damping: 22,
  mass: 0.9,
} as const;
const barSpring = {
  type: "spring",
  stiffness: 110,
  damping: 20,
  mass: 1,
} as const;

function AnimatedNum({ value }: { value: number }) {
  const reduced = useReducedMotion();
  if (reduced) return <span className="tabular-nums">{formatNum(value)}</span>;

  return (
    <NumberFlow
      value={value}
      locales="uz-UZ"
      format={{ maximumFractionDigits: 0 }}
      transformTiming={{ duration: 700, easing: "cubic-bezier(.22,1,.36,1)" }}
      spinTiming={{ duration: 700, easing: "cubic-bezier(.22,1,.36,1)" }}
      opacityTiming={{ duration: 300, easing: "ease-out" }}
      className="tabular-nums"
    />
  );
}

function AnimatedPct({ value }: { value: number }) {
  const reduced = useReducedMotion();
  if (reduced) return <span className="tabular-nums">{value.toFixed(1)}%</span>;

  return (
    <NumberFlow
      value={value}
      locales="uz-UZ"
      format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }}
      suffix="%"
      transformTiming={{ duration: 700, easing: "cubic-bezier(.22,1,.36,1)" }}
      spinTiming={{ duration: 700, easing: "cubic-bezier(.22,1,.36,1)" }}
      opacityTiming={{ duration: 300, easing: "ease-out" }}
      className="tabular-nums"
    />
  );
}

/* ------------------------------------------------------------------ */
/*  CARD WRAPPER (единый стиль дизайн-системы)                        */
/* ------------------------------------------------------------------ */

function ChartCard({
  title,
  children,
  reduced,
}: {
  title: string;
  children: React.ReactNode;
  reduced: boolean;
}) {
  return (
    <motion.section
      initial={reduced ? false : { opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={cardSpring}
      whileHover={reduced ? undefined : { y: -3 }}
      className="group relative overflow-hidden rounded-[28px]
                 border border-[var(--pdp-card-border)]
                 bg-[var(--pdp-card-bg)] text-[var(--foreground)]
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 px-4 py-5 sm:px-5 sm:py-6
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                 transition-[border-color,box-shadow,transform] duration-500
                 hover:border-[var(--pdp-card-hover-br)]
                 hover:shadow-[var(--pdp-card-hover-sh)]
                 will-change-transform"
    >
      {/* Верхний блик */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px
                   bg-gradient-to-r from-transparent via-white/30 to-transparent
                   dark:via-white/20"
      />

      {/* Shine при hover */}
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

      <h3
        className="relative z-20 mb-3 font-heading text-[16px] font-extrabold
                   tracking-[-0.02em] text-[var(--pdp-stat-fg)]
                   sm:mb-4 sm:text-[18px]"
      >
        {title}
      </h3>

      <div className="relative z-20">{children}</div>
    </motion.section>
  );
}

/* ------------------------------------------------------------------ */
/*  MAIN                                                               */
/* ------------------------------------------------------------------ */

export default function StudentsByBranchChart() {
  const { data, isError, isLoading } = useBranchStudents();
  const reduced = useReducedMotion() ?? false;

  if (isLoading) {
    return <Card title="Filiallar bo‘yicha talabalar" loading />;
  }

  if (!data) return <State error={isError} />;

  const total = data.reduce((s, b) => s + b.students, 0);
  const max = Math.max(1, ...data.map((b) => b.students));

  return (
    <ChartCard title="Filiallar bo‘yicha talabalar" reduced={reduced}>
      <div className="@container">
        <ul className="space-y-3 text-[13px] @4xl:space-y-4 @4xl:text-sm">
          {data.map((b, i) => {
            const pct = total ? (b.students / total) * 100 : 0;
            const widthPct = (b.students / max) * 100;

            return (
              <motion.li
                key={b.branchId}
                className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-2
                           will-change-transform
                           @4xl:grid-cols-[7rem_1fr_6rem] @4xl:gap-3"
                initial={reduced ? false : { opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ ...rowSpring, delay: 0.08 + i * 0.06 }}
                whileHover={reduced ? undefined : { x: 3 }}
              >
                {/* Название филиала */}
                <span
                  className="min-w-0 truncate font-medium
                             text-[var(--pdp-stat-fg)]"
                >
                  {b.branchName}
                </span>

                {/* Прогресс-бар */}
                <motion.div
                  className="relative h-2 overflow-hidden rounded-full
                             bg-[var(--pdp-stat-divider)]
                             shadow-[inset_0_1px_2px_rgba(0,0,0,0.12)]"
                  initial={
                    reduced ? false : { opacity: 0, scaleX: 0.85, originX: 0 }
                  }
                  animate={{ opacity: 1, scaleX: 1 }}
                  transition={{ ...rowSpring, delay: 0.12 + i * 0.06 }}
                >
                  <motion.div
                    className="relative h-full rounded-full
                               bg-gradient-to-r from-[var(--pdp-stat-success)]
                               to-[var(--pdp-stat-accent-fg)]
                               shadow-[0_0_8px_var(--pdp-stat-accent-soft)]"
                    initial={reduced ? { width: `${widthPct}%` } : { width: 0 }}
                    animate={{ width: `${widthPct}%` }}
                    transition={
                      reduced
                        ? { duration: 0 }
                        : { ...barSpring, delay: 0.18 + i * 0.06 }
                    }
                  >
                    {!reduced && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 right-0 w-1/3
                                   bg-gradient-to-r from-transparent
                                   via-white/40 to-transparent"
                      />
                    )}
                  </motion.div>
                </motion.div>

                {/* Число + процент */}
                <span
                  className="whitespace-nowrap text-right font-semibold
                             tabular-nums text-[var(--pdp-stat-fg)]
                             [text-shadow:0_1px_0_rgba(255,255,255,0.12)]"
                >
                  <AnimatedNum value={b.students} />{" "}
                  <span
                    className="text-[11px] font-normal
                               text-[var(--pdp-stat-fg-muted)]
                               @4xl:text-xs"
                  >
                    (<AnimatedPct value={pct} />)
                  </span>
                </span>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </ChartCard>
  );
}
