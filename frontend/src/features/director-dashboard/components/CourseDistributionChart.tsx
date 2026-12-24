// src/features/director-dashboard/components/CourseDistributionChart.tsx
import { Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import Skeleton from "react-loading-skeleton";
import { motion, useReducedMotion } from "motion/react";
import NumberFlow from "@number-flow/react";
import { useCourses } from "../hooks/useDirectorData";
import { Card, State, formatNum, tooltipProps } from "./shared";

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

function AnimatedTotal({ value }: { value: number }) {
  const reduced = useReducedMotion();
  if (reduced) return <span className="tabular-nums">{formatNum(value)}</span>;

  return (
    <NumberFlow
      value={value}
      locales="uz-UZ"
      format={{ maximumFractionDigits: 0 }}
      transformTiming={{ duration: 800, easing: "cubic-bezier(.22,1,.36,1)" }}
      spinTiming={{ duration: 800, easing: "cubic-bezier(.22,1,.36,1)" }}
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

export default function CourseDistributionChart() {
  const { data, isError, isLoading } = useCourses();
  const reduced = useReducedMotion();

  if (isLoading) {
    return (
      <Card title="Yo‘nalishlar bo‘yicha taqsimot" loading>
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-4">
          <div className="relative size-40 shrink-0 @4xl:size-48">
            <Skeleton circle width="100%" height="100%" />
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <Skeleton width={70} height={22} />
              <Skeleton width={50} height={11} />
            </div>
          </div>
          <ul className="w-full space-y-1.5 text-[13px] @4xl:space-y-2 @4xl:text-sm">
            {Array.from({ length: 5 }).map((_, i) => (
              <li key={i} className="flex items-center gap-2">
                <Skeleton circle width={10} height={10} />
                <Skeleton width={120} height={14} />
                <div className="ml-auto">
                  <Skeleton width={40} height={14} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Card>
    );
  }

  if (!data) return <State error={isError} />;

  const total = data.reduce((sum, c) => sum + c.students, 0);
  const slices = data.map((c) => ({ ...c, fill: c.color }));

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={cardSpring}
      whileHover={reduced ? undefined : { y: -3 }}
      className="will-change-transform"
      style={{ transition: "box-shadow .25s ease" }}
    >
      <Card title="Yo‘nalishlar bo‘yicha taqsimot">
        <div className="@container">
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-center sm:gap-4">
            {/* Пончик */}
            <motion.div
              className="relative size-40 shrink-0 sm:size-44 @4xl:size-52"
              initial={
                reduced ? false : { opacity: 0, scale: 0.85, rotate: -25 }
              }
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ ...cardSpring, delay: 0.08 }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={slices}
                    dataKey="students"
                    nameKey="courseName"
                    innerRadius="73%"
                    outerRadius="93%"
                    startAngle={90}
                    endAngle={-270}
                    stroke="none"
                    animationDuration={reduced ? 0 : 900}
                    animationEasing="ease-out"
                  />
                  <Tooltip {...tooltipProps} />
                </PieChart>
              </ResponsiveContainer>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <motion.span
                  className="text-xl font-bold tabular-nums sm:text-2xl @4xl:text-3xl"
                  initial={
                    reduced ? false : { opacity: 0, y: 8, filter: "blur(6px)" }
                  }
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ ...cardSpring, delay: 0.28 }}
                >
                  <AnimatedTotal value={total} />
                </motion.span>
                <motion.span
                  className="dd-muted text-[11px] @4xl:text-xs"
                  initial={reduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...rowSpring, delay: 0.36 }}
                >
                  talaba
                </motion.span>
              </div>
            </motion.div>

            {/* Легенда */}
            <ul className="w-full space-y-1.5 text-[13px] @4xl:space-y-2 @4xl:text-sm">
              {slices.map((c, i) => {
                const pct = total ? (c.students / total) * 100 : 0;

                return (
                  <motion.li
                    key={c.courseId}
                    className="flex items-center gap-2 will-change-transform"
                    initial={reduced ? false : { opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ ...rowSpring, delay: 0.14 + i * 0.06 }}
                    whileHover={reduced ? undefined : { x: 3 }}
                  >
                    <motion.span
                      className="size-2 shrink-0 rounded-full @4xl:size-2.5"
                      style={{ background: c.fill }}
                      initial={reduced ? false : { scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ ...rowSpring, delay: 0.18 + i * 0.06 }}
                    />
                    <span className="truncate">{c.courseName}</span>
                    <span className="dd-muted ml-auto shrink-0">
                      <AnimatedPct value={pct} />
                    </span>
                  </motion.li>
                );
              })}
            </ul>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
