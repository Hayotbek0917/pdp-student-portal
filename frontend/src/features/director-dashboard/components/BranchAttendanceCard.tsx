// src/features/director-dashboard/components/BranchAttendanceCard.tsx
import { Pie, PieChart, ResponsiveContainer } from "recharts";
import Skeleton from "react-loading-skeleton";
import { motion, useReducedMotion } from "motion/react";
import NumberFlow from "@number-flow/react";
import { useAttendance } from "../hooks/useDirectorData";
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

const skeletonTheme = {
  baseColor: "var(--pdp-card-border)",
  highlightColor: "var(--pdp-card-bg)",
};

function AnimatedRate({ value }: { value: number }) {
  const reduced = useReducedMotion();
  if (reduced) return <span className="tabular-nums">{value.toFixed(1)}%</span>;

  return (
    <NumberFlow
      value={value}
      locales="uz-UZ"
      format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }}
      suffix="%"
      transformTiming={{ duration: 800, easing: "cubic-bezier(.22,1,.36,1)" }}
      spinTiming={{ duration: 800, easing: "cubic-bezier(.22,1,.36,1)" }}
      opacityTiming={{ duration: 300, easing: "ease-out" }}
      className="tabular-nums"
    />
  );
}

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

/* ------------------------------------------------------------------ */
/*  CHART CARD (единый стиль дизайн-системы)                           */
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
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px
                   bg-gradient-to-r from-transparent via-white/30 to-transparent
                   dark:via-white/20"
      />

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
/*  SKELETON                                                           */
/* ------------------------------------------------------------------ */

function AttendanceSkeleton() {
  return (
    <section className="relative overflow-hidden rounded-[28px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-4 py-5 sm:px-5 sm:py-6">
      <Skeleton width={180} height={18} {...skeletonTheme} />

      <div className="relative mx-auto mt-4 size-40 @4xl:size-48">
        <Skeleton circle width="100%" height="100%" {...skeletonTheme} />
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <Skeleton width={70} height={28} {...skeletonTheme} />
          <Skeleton width={90} height={11} {...skeletonTheme} />
        </div>
      </div>

      <ul className="mt-3 grid grid-cols-2 gap-2 text-sm @4xl:mt-4 @4xl:gap-3">
        {Array.from({ length: 2 }).map((_, i) => (
          <li key={i} className="flex items-center gap-2">
            <Skeleton circle width={10} height={10} {...skeletonTheme} />
            <Skeleton width={80} height={14} {...skeletonTheme} />
            <div className="ml-auto">
              <Skeleton width={36} height={14} {...skeletonTheme} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  MAIN                                                               */
/* ------------------------------------------------------------------ */

export default function BranchAttendanceCard() {
  const { data, isError, isLoading } = useAttendance();
  const reduced = useReducedMotion() ?? false;

  if (isLoading) return <AttendanceSkeleton />;

  if (!data) return <State error={isError} />;

  const present = data.reduce((s, b) => s + b.present, 0);
  const absent = data.reduce((s, b) => s + b.absent, 0);
  const rateNum = present + absent ? (present / (present + absent)) * 100 : 0;

  // Цвета из дизайн-системы
  const slices = [
    { name: "Kelganlar", value: present, fill: "var(--pdp-stat-success)" },
    { name: "Kelmaganlar", value: absent, fill: "var(--destructive)" },
  ];

  return (
    <ChartCard title="Davomat (o‘quv jarayoni)" reduced={reduced}>
      <div className="@container">
        {/* Пончик */}
        <motion.div
          className="relative mx-auto size-40 sm:size-44 @4xl:size-52"
          initial={reduced ? false : { opacity: 0, scale: 0.85, rotate: -20 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ ...cardSpring, delay: 0.08 }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={slices}
                dataKey="value"
                innerRadius="73%"
                outerRadius="93%"
                startAngle={90}
                endAngle={-270}
                stroke="none"
                animationDuration={reduced ? 0 : 900}
                animationEasing="ease-out"
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <motion.span
              className="text-2xl font-bold tabular-nums tracking-[-0.02em]
                         text-[var(--pdp-stat-fg)] sm:text-3xl @4xl:text-[34px]
                         [text-shadow:0_1px_0_rgba(255,255,255,0.12),0_4px_12px_rgba(0,0,0,0.16)]"
              initial={
                reduced ? false : { opacity: 0, y: 8, filter: "blur(6px)" }
              }
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ ...cardSpring, delay: 0.28 }}
            >
              <AnimatedRate value={rateNum} />
            </motion.span>
            <motion.span
              className="text-[11px] font-semibold uppercase tracking-[0.12em]
                         text-[var(--pdp-stat-fg-muted)] @4xl:text-xs"
              initial={reduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...rowSpring, delay: 0.36 }}
            >
              Umumiy davomat
            </motion.span>
          </div>
        </motion.div>

        {/* Легенда */}
        <ul className="mt-3 grid grid-cols-2 gap-2 text-[13px] @4xl:mt-4 @4xl:gap-3 @4xl:text-sm">
          {slices.map((s, i) => (
            <motion.li
              key={s.name}
              className="flex items-center gap-2 will-change-transform"
              initial={reduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...rowSpring, delay: 0.2 + i * 0.07 }}
              whileHover={reduced ? undefined : { x: 3 }}
            >
              <motion.span
                className="size-2 shrink-0 rounded-full @4xl:size-2.5"
                style={{ background: s.fill }}
                initial={reduced ? false : { scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ ...rowSpring, delay: 0.24 + i * 0.07 }}
              />
              <span className="truncate text-[var(--pdp-stat-fg)]">
                {s.name}
              </span>
              <span
                className="ml-auto shrink-0 font-semibold tabular-nums
                           text-[var(--pdp-stat-fg)]
                           [text-shadow:0_1px_0_rgba(255,255,255,0.12)]"
              >
                <AnimatedNum value={s.value} />
              </span>
            </motion.li>
          ))}
        </ul>
      </div>
    </ChartCard>
  );
}
