// SupportStatsandGrids.tsx
import { useCallback, type ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import {
  Users,
  CalendarCheck,
  CheckCircle2,
  MessageCircle,
} from "lucide-react";
import NumberFlow from "@number-flow/react";
import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";

const EASE = [0.22, 1, 0.36, 1] as const;

const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.06 } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.96, filter: "blur(6px)" },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: EASE },
  },
};

type StatCardProps = {
  icon: ReactNode;
  iconClass: string;
  value: number;
  label: string;
  valueClass?: string;
  reduce: boolean;
  accentColor: string;
};

function StatCard({
  icon,
  iconClass,
  value,
  label,
  valueClass = "text-[var(--pdp-stat-fg)]",
  reduce,
  accentColor,
}: StatCardProps) {
  const handleMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--y", `${e.clientY - rect.top}px`);
  }, []);

  return (
    <motion.div
      variants={cardVariants}
      whileHover={reduce ? undefined : { y: -4 }}
      onMouseMove={handleMove}
      style={{ ["--x" as string]: "50%", ["--y" as string]: "50%" }}
      className="group relative min-w-0 overflow-hidden rounded-3xl
                 border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)]
                 px-4 py-5 sm:px-5 sm:py-6
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_2px_12px_rgba(0,0,0,0.06)]
                 transition-[border-color,box-shadow] duration-500
                 hover:border-[var(--pdp-card-hover-br)]
                 hover:shadow-[var(--pdp-card-hover-sh)]"
    >
      {/* shine-блик на hover */}
      {!reduce && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 -left-1/2 z-10 w-1/2 -skew-x-12
                     -translate-x-full bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                     transition-transform duration-[1100ms] ease-out group-hover:translate-x-[340%]"
        />
      )}

      {/* cursor spotlight */}
      {!reduce && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 z-0 opacity-0
                     transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: `radial-gradient(180px circle at var(--x) var(--y), ${accentColor}, transparent 65%)`,
          }}
        />
      )}

      <div className="relative z-20 flex items-center gap-4">
        <motion.span
          initial={reduce ? false : { scale: 0, rotate: -18 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ ...SPRING, delay: 0.15 }}
          className={`grid size-11 shrink-0 place-items-center rounded-2xl sm:size-12 ${iconClass}`}
          aria-hidden
        >
          {icon}
        </motion.span>

        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-[var(--pdp-stat-fg-muted)]">
            {label}
          </p>
          <p
            className={`mt-0.5 tabular-nums text-2xl font-extrabold leading-none tracking-[-0.02em] sm:text-3xl ${valueClass}`}
          >
            <NumberFlow
              value={value}
              format={{ useGrouping: true }}
              willChange
            />
          </p>
        </div>
      </div>
    </motion.div>
  );
}

type Props = {
  totalStudents: number;
  todayVisitors: number;
  approved: number;
  chats: number;
};

export function SupportStatsandGrids({
  totalStudents,
  todayVisitors,
  approved,
  chats,
}: Props) {
  const { t, ready } = useLazyTranslation("supportDashboard");
  const reduce = useReducedMotion() ?? false;

  if (!ready) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-[92px] rounded-3xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] animate-pulse"
          />
        ))}
      </div>
    );
  }

  return (
    <motion.div
      variants={listVariants}
      initial={reduce ? false : "hidden"}
      animate="show"
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5"
    >
      <StatCard
        reduce={reduce}
        icon={<Users className="size-5 sm:size-6" aria-hidden />}
        iconClass="bg-indigo-500/12 text-indigo-400 ring-1 ring-inset ring-white/10"
        value={totalStudents}
        label={t("stats.totalStudents")}
        accentColor="rgba(99,102,241,0.14)"
      />
      <StatCard
        reduce={reduce}
        icon={<CalendarCheck className="size-5 sm:size-6" aria-hidden />}
        iconClass="bg-[#10b981]/12 text-[#10b981] ring-1 ring-inset ring-white/10"
        value={todayVisitors}
        label={t("stats.todayVisitors")}
        accentColor="rgba(16,185,129,0.14)"
      />
      <StatCard
        reduce={reduce}
        icon={<CheckCircle2 className="size-5 sm:size-6" aria-hidden />}
        iconClass="bg-[#10b981]/12 text-[#10b981] ring-1 ring-inset ring-white/10"
        value={approved}
        label={t("stats.approved")}
        valueClass="text-[#10b981]"
        accentColor="rgba(16,185,129,0.14)"
      />
      <StatCard
        reduce={reduce}
        icon={<MessageCircle className="size-5 sm:size-6" aria-hidden />}
        iconClass="bg-amber-500/12 text-amber-400 ring-1 ring-inset ring-white/10"
        value={chats}
        label={t("stats.chats")}
        accentColor="rgba(245,158,11,0.14)"
      />
    </motion.div>
  );
}
