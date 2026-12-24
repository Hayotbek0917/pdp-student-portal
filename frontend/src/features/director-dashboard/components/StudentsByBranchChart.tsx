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

export default function StudentsByBranchChart() {
  const { data, isError, isLoading } = useBranchStudents();
  const reduced = useReducedMotion();

  if (isLoading) {
    return <Card title="Filiallar bo‘yicha talabalar" loading />;
  }

  if (!data) return <State error={isError} />;

  const total = data.reduce((s, b) => s + b.students, 0);
  const max = Math.max(1, ...data.map((b) => b.students));

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={cardSpring}
      whileHover={reduced ? undefined : { y: -3 }}
      className="will-change-transform"
      style={{ transition: "box-shadow .25s ease" }}
    >
      <Card title="Filiallar bo‘yicha talabalar">
        <div className="@container">
          <ul className="space-y-3 text-[13px] @4xl:space-y-4 @4xl:text-sm">
            {data.map((b, i) => {
              const pct = total ? (b.students / total) * 100 : 0;
              const widthPct = (b.students / max) * 100;

              return (
                <motion.li
                  key={b.branchId}
                  className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-2 will-change-transform @4xl:grid-cols-[7rem_1fr_6rem] @4xl:gap-3"
                  initial={reduced ? false : { opacity: 0, x: -14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ ...rowSpring, delay: 0.08 + i * 0.06 }}
                  whileHover={reduced ? undefined : { x: 3 }}
                >
                  <span className="min-w-0 truncate">{b.branchName}</span>

                  <motion.div
                    className="dd-track overflow-hidden rounded-full"
                    initial={
                      reduced ? false : { opacity: 0, scaleX: 0.85, originX: 0 }
                    }
                    animate={{ opacity: 1, scaleX: 1 }}
                    transition={{ ...rowSpring, delay: 0.12 + i * 0.06 }}
                  >
                    <motion.div
                      className="dd-fill"
                      initial={
                        reduced ? { width: `${widthPct}%` } : { width: 0 }
                      }
                      animate={{ width: `${widthPct}%` }}
                      transition={
                        reduced
                          ? { duration: 0 }
                          : { ...barSpring, delay: 0.18 + i * 0.06 }
                      }
                    />
                  </motion.div>

                  <span className="whitespace-nowrap text-right font-semibold tabular-nums">
                    <AnimatedNum value={b.students} />{" "}
                    <span className="dd-muted text-[11px] font-normal @4xl:text-xs">
                      (<AnimatedPct value={pct} />)
                    </span>
                  </span>
                </motion.li>
              );
            })}
          </ul>
        </div>
      </Card>
    </motion.div>
  );
}
