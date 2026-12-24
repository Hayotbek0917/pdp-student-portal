// src/features/director-dashboard/components/MonthlyRevenueChart.tsx
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { motion, useReducedMotion } from "motion/react";
import { useRevenue } from "../hooks/useDirectorData";
import { Card, State, formatSum, tooltipProps } from "./shared";

const spring = {
  type: "spring",
  stiffness: 240,
  damping: 24,
  mass: 0.9,
} as const;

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
      transition={spring}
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

export default function MonthlyRevenueChart() {
  const { data, isError, isLoading } = useRevenue();
  const reduced = useReducedMotion() ?? false;

  if (isLoading) {
    return <Card title="Oylik tushum va xarajat" loading />;
  }

  if (!data) return <State error={isError} />;

  // Тики и сетка теперь читают CSS-переменные дизайн-системы
  const tick = {
    fill: "var(--pdp-stat-fg-muted)",
    fontSize: 11,
  };

  return (
    <ChartCard title="Oylik tushum va xarajat" reduced={reduced}>
      <div className="@container">
        <motion.p
          className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em]
                     text-[var(--pdp-stat-fg-muted)] @4xl:text-xs"
          initial={reduced ? false : { opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ ...spring, delay: 0.08 }}
        >
          mln so‘m
        </motion.p>

        <motion.div
          className="h-56 @4xl:h-64"
          initial={reduced ? false : { opacity: 0, scaleY: 0.92, originY: 1 }}
          animate={{ opacity: 1, scaleY: 1 }}
          transition={{ ...spring, delay: 0.12 }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ left: -8, right: 8, top: 4 }}>
              <CartesianGrid
                vertical={false}
                stroke="var(--pdp-card-border)"
                strokeDasharray="0"
              />
              <XAxis
                dataKey="month"
                tick={tick}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={tick}
                axisLine={false}
                tickLine={false}
                width={36}
                tickFormatter={(v: number) => `${v / 1_000_000}`}
              />
              <Tooltip
                {...tooltipProps}
                cursor={{
                  fill: "var(--pdp-stat-accent-soft)",
                  opacity: 0.5,
                }}
                formatter={(v) => formatSum(Number(v))}
              />
              <Legend
                iconType="circle"
                iconSize={8}
                wrapperStyle={{
                  fontSize: 11,
                  paddingTop: 4,
                  color: "var(--pdp-stat-fg-muted)",
                }}
              />
              <Bar
                dataKey="revenue"
                name="Tushum"
                fill="var(--pdp-stat-success)"
                radius={[6, 6, 0, 0]}
                animationDuration={reduced ? 0 : 800}
                animationEasing="ease-out"
                animationBegin={reduced ? 0 : 150}
              />
              <Bar
                dataKey="expenses"
                name="Xarajat"
                fill="var(--pdp-card-accent)"
                radius={[6, 6, 0, 0]}
                animationDuration={reduced ? 0 : 800}
                animationEasing="ease-out"
                animationBegin={reduced ? 0 : 300}
              />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
    </ChartCard>
  );
}
