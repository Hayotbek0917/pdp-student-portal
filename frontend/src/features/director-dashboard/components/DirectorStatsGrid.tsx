// src/features/director-dashboard/components/DirectorStatsGrid.tsx
import { Building2, GraduationCap, Layers, Users } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import { motion, useReducedMotion } from "motion/react";
import NumberFlow from "@number-flow/react";
import { useStats } from "../hooks/useDirectorData";
import { Change, State, formatNum } from "./shared";

const cardSpring = {
  type: "spring",
  stiffness: 260,
  damping: 24,
  mass: 0.9,
} as const;
const iconSpring = {
  type: "spring",
  stiffness: 320,
  damping: 18,
  mass: 0.7,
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

export default function DirectorStatsGrid() {
  const { data, isError, isLoading } = useStats();
  const reduced = useReducedMotion();

  if (isLoading) {
    return (
      <div className="@container">
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 @2xl:grid-cols-3 @4xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <section key={i} className="dd-card flex items-center gap-3">
              <Skeleton circle width={40} height={40} />
              <div className="min-w-0 flex-1">
                <Skeleton width={90} height={12} />
                <div className="my-1">
                  <Skeleton width={70} height={22} />
                </div>
                <Skeleton width={110} height={11} />
              </div>
            </section>
          ))}
        </div>
      </div>
    );
  }

  if (!data) return <State error={isError} />;

  const items = [
    {
      label: "Jami talabalar",
      value: data.totalStudents,
      change: data.studentsChangePct,
      Icon: Users,
    },
    { label: "Faol guruhlar", value: data.totalGroups, Icon: Layers },
    { label: "O‘qituvchilar", value: data.totalTeachers, Icon: GraduationCap },
    { label: "Xodimlar", value: data.totalBranches, Icon: Building2 },
  ];

  return (
    <div className="@container">
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 @2xl:grid-cols-3 @4xl:grid-cols-4">
        {items.map(({ label, value, change, Icon }, i) => (
          <motion.section
            key={label}
            initial={reduced ? false : { opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ ...cardSpring, delay: i * 0.07 }}
            whileHover={reduced ? undefined : { y: -4, scale: 1.015 }}
            whileTap={reduced ? undefined : { scale: 0.985 }}
            className="dd-card group flex items-center gap-3 will-change-transform"
            style={{ transition: "box-shadow .25s ease" }}
          >
            <motion.div
              className="dd-icon shrink-0"
              initial={
                reduced ? false : { opacity: 0, scale: 0.5, rotate: -12 }
              }
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ ...iconSpring, delay: i * 0.07 + 0.08 }}
              whileHover={reduced ? undefined : { scale: 1.1, rotate: 6 }}
            >
              <Icon size={20} />
            </motion.div>

            <div className="min-w-0">
              <motion.p
                className="dd-muted text-xs"
                initial={reduced ? false : { opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ ...cardSpring, delay: i * 0.07 + 0.04 }}
              >
                {label}
              </motion.p>

              <motion.p
                className="text-xl font-bold tabular-nums sm:text-2xl @4xl:text-[28px]"
                initial={reduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...cardSpring, delay: i * 0.07 + 0.1 }}
              >
                <AnimatedNum value={value} />
              </motion.p>

              {change !== undefined && (
                <motion.div
                  initial={reduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...cardSpring, delay: i * 0.07 + 0.14 }}
                >
                  <Change value={change} />
                </motion.div>
              )}
            </div>
          </motion.section>
        ))}
      </div>
    </div>
  );
}
