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

const tick = { fill: "var(--dd-muted)", fontSize: 11 };
const spring = {
  type: "spring",
  stiffness: 240,
  damping: 24,
  mass: 0.9,
} as const;

export default function MonthlyRevenueChart() {
  const { data, isError, isLoading } = useRevenue();
  const reduced = useReducedMotion();

  if (isLoading) {
    return <Card title="Oylik tushum va xarajat" loading />;
  }

  if (!data) return <State error={isError} />;

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={spring}
      whileHover={reduced ? undefined : { y: -3 }}
      className="will-change-transform"
      style={{ transition: "box-shadow .25s ease" }}
    >
      <Card title="Oylik tushum va xarajat">
        <div className="@container">
          <motion.p
            className="dd-muted mb-2 text-[11px] @4xl:text-xs"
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
                <CartesianGrid vertical={false} stroke="var(--dd-border)" />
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
                  cursor={{ fill: "var(--dd-track)", opacity: 0.5 }}
                  formatter={(v) => formatSum(Number(v))}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: 11, paddingTop: 4 }}
                />
                <Bar
                  dataKey="revenue"
                  name="Tushum"
                  fill="var(--dd-green)"
                  radius={[4, 4, 0, 0]}
                  animationDuration={reduced ? 0 : 800}
                  animationEasing="ease-out"
                  animationBegin={reduced ? 0 : 150}
                />
                <Bar
                  dataKey="expenses"
                  name="Xarajat"
                  fill="var(--dd-violet)"
                  radius={[4, 4, 0, 0]}
                  animationDuration={reduced ? 0 : 800}
                  animationEasing="ease-out"
                  animationBegin={reduced ? 0 : 300}
                />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>
      </Card>
    </motion.div>
  );
}
