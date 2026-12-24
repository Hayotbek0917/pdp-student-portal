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

export default function BranchAttendanceCard() {
  const { data, isError, isLoading } = useAttendance();
  const reduced = useReducedMotion();

  if (isLoading) {
    return (
      <Card title="Davomat (o‘quv jarayoni)" loading>
        <div className="relative mx-auto size-40 @4xl:size-48">
          <Skeleton circle width="100%" height="100%" />
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <Skeleton width={70} height={28} />
            <Skeleton width={90} height={11} />
          </div>
        </div>
        <ul className="mt-3 grid grid-cols-2 gap-2 text-sm @4xl:mt-4 @4xl:gap-3">
          {Array.from({ length: 2 }).map((_, i) => (
            <li key={i} className="flex items-center gap-2">
              <Skeleton circle width={10} height={10} />
              <Skeleton width={80} height={14} />
              <div className="ml-auto">
                <Skeleton width={36} height={14} />
              </div>
            </li>
          ))}
        </ul>
      </Card>
    );
  }

  if (!data) return <State error={isError} />;

  const present = data.reduce((s, b) => s + b.present, 0);
  const absent = data.reduce((s, b) => s + b.absent, 0);
  const rateNum = present + absent ? (present / (present + absent)) * 100 : 0;
  const slices = [
    { name: "Kelganlar", value: present, fill: "var(--dd-green)" },
    { name: "Kelmaganlar", value: absent, fill: "var(--dd-red)" },
  ];

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={cardSpring}
      whileHover={reduced ? undefined : { y: -3 }}
      className="will-change-transform"
      style={{ transition: "box-shadow .25s ease" }}
    >
      <Card title="Davomat (o‘quv jarayoni)">
        {/* @container на внутренней обёртке — чтобы кольцо масштабировалось от ширины карточки */}
        <div className="@container">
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
                className="text-2xl font-bold tabular-nums sm:text-3xl @4xl:text-[34px]"
                initial={
                  reduced ? false : { opacity: 0, y: 8, filter: "blur(6px)" }
                }
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ ...cardSpring, delay: 0.28 }}
              >
                <AnimatedRate value={rateNum} />
              </motion.span>
              <motion.span
                className="dd-muted text-[11px] @4xl:text-xs"
                initial={reduced ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...rowSpring, delay: 0.36 }}
              >
                Umumiy davomat
              </motion.span>
            </div>
          </motion.div>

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
                  className="size-2 rounded-full @4xl:size-2.5"
                  style={{ background: s.fill }}
                  initial={reduced ? false : { scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ ...rowSpring, delay: 0.24 + i * 0.07 }}
                />
                {s.name}
                <span className="ml-auto font-semibold">
                  <AnimatedNum value={s.value} />
                </span>
              </motion.li>
            ))}
          </ul>
        </div>
      </Card>
    </motion.div>
  );
}
