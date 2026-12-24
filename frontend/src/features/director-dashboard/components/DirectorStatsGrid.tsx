// src/features/director-dashboard/components/DirectorStatsGrid.tsx
import { Building2, GraduationCap, Layers, Users } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import { motion, useReducedMotion } from "motion/react";
import NumberFlow from "@number-flow/react";
import { useNavigate } from "react-router-dom";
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

const skeletonTheme = {
  baseColor: "var(--pdp-card-border)",
  highlightColor: "var(--pdp-card-bg)",
};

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
/*  SKELETON                                                           */
/* ------------------------------------------------------------------ */

function StatsSkeleton() {
  return (
    <div className="@container">
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 @2xl:grid-cols-3 @4xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <section
            key={i}
            className="relative flex items-center gap-3 overflow-hidden
                       rounded-[28px] border border-[var(--pdp-card-border)]
                       bg-[var(--pdp-card-bg)] px-4 py-4 sm:px-5 sm:py-5
                       ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 top-0 h-px
                         bg-gradient-to-r from-transparent via-white/30
                         to-transparent dark:via-white/20"
            />
            <Skeleton circle width={40} height={40} {...skeletonTheme} />
            <div className="min-w-0 flex-1">
              <Skeleton width={90} height={12} {...skeletonTheme} />
              <div className="my-1">
                <Skeleton width={70} height={22} {...skeletonTheme} />
              </div>
              <Skeleton width={110} height={11} {...skeletonTheme} />
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  MAIN                                                               */
/* ------------------------------------------------------------------ */

export default function DirectorStatsGrid() {
  const { data, isError, isLoading } = useStats();
  const reduced = useReducedMotion() ?? false;
  const navigate = useNavigate();

  if (isLoading) return <StatsSkeleton />;

  if (!data) return <State error={isError} />;

  const items = [
    {
      label: "Jami talabalar",
      value: data.totalStudents,
      change: data.studentsChangePct,
      Icon: Users,
      link: "/director/students",
    },
    {
      label: "Faol guruhlar",
      value: data.totalGroups,
      Icon: Layers,
      link: "/director/groups",
    },
    {
      label: "O‘qituvchilar",
      value: data.totalTeachers,
      Icon: GraduationCap,
      link: "/director/teachers",
    },
    {
      label: "Xodimlar",
      value: data.totalBranches,
      Icon: Building2,
      link: "/director/staff",
    },
  ];

  return (
    <div className="@container">
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 @2xl:grid-cols-3 @4xl:grid-cols-4">
        {items.map(({ label, value, change, Icon, link }, i) => (
          <motion.section
            key={label}
            initial={
              reduced
                ? false
                : { opacity: 0, y: 18, scale: 0.96, filter: "blur(6px)" }
            }
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            transition={{ ...cardSpring, delay: i * 0.07 }}
            whileHover={
              reduced
                ? undefined
                : {
                    y: -4,
                    scale: 1.015,
                    transition: { type: "spring", stiffness: 350, damping: 24 },
                  }
            }
            whileTap={reduced ? undefined : { scale: 0.985 }}
            className="group relative flex cursor-pointer items-center gap-3
                       overflow-hidden rounded-[28px]
                       border border-[var(--pdp-card-border)]
                       bg-[var(--pdp-card-bg)] text-[var(--foreground)]
                       ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                       px-4 py-4 sm:px-5 sm:py-5
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                       transition-[border-color,box-shadow,transform] duration-500
                       hover:border-[var(--pdp-card-hover-br)]
                       hover:shadow-[var(--pdp-card-hover-sh)]
                       will-change-transform"
            onClick={() => navigate(link)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                navigate(link);
              }
            }}
          >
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

            {/* Верхний блик */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 top-0 h-px
                         bg-gradient-to-r from-transparent via-white/30 to-transparent
                         dark:via-white/20"
            />

            {/* Нижняя виньетка */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 rounded-[inherit]
                         bg-[radial-gradient(120%_120%_at_50%_0%,transparent_60%,rgba(0,0,0,0.18)_100%)]
                         opacity-70"
            />

            {/* Иконка */}
            <motion.div
              className="relative z-20 grid size-10 shrink-0 place-items-center rounded-2xl
                         bg-[var(--pdp-stat-accent-soft)] text-[var(--pdp-stat-accent-fg)]
                         sm:size-11"
              initial={
                reduced ? false : { opacity: 0, scale: 0.5, rotate: -12 }
              }
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ ...iconSpring, delay: i * 0.07 + 0.08 }}
              whileHover={reduced ? undefined : { scale: 1.1, rotate: 6 }}
            >
              <Icon size={20} aria-hidden />
            </motion.div>

            {/* Текст */}
            <div className="relative z-20 min-w-0">
              <motion.p
                className="text-[11px] font-semibold uppercase tracking-[0.12em]
                           text-[var(--pdp-stat-fg-muted)] sm:text-xs"
                initial={reduced ? false : { opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ ...cardSpring, delay: i * 0.07 + 0.04 }}
              >
                {label}
              </motion.p>

              <motion.p
                className="text-xl font-bold tabular-nums tracking-[-0.02em]
                           text-[var(--pdp-stat-fg)] sm:text-2xl @4xl:text-[28px]
                           [text-shadow:0_1px_0_rgba(255,255,255,0.12),0_4px_12px_rgba(0,0,0,0.16)]"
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
