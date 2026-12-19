import { memo, useEffect, useRef, type ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { Layers, Users, CalendarDays, UserCheck } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.96 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.7, ease: EASE },
  },
};

interface StatItem {
  id: string;
  label: string;
  value: number;
  suffix?: string;
  icon: ReactNode;
  iconBg: string;
  iconColor: string;
}

const stats: StatItem[] = [
  {
    id: "groups",
    label: "Jami guruhlar",
    value: 3,
    suffix: "ta",
    icon: <Layers className="size-5" />,
    iconBg: "rgba(99,102,241,0.15)",
    iconColor: "#6366f1",
  },
  {
    id: "students",
    label: "Jami o'quvchilar",
    value: 42,
    suffix: "nafar",
    icon: <Users className="size-5" />,
    iconBg: "rgba(34,197,94,0.15)",
    iconColor: "#22c55e",
  },
  {
    id: "lessons",
    label: "Dars jadvali",
    value: 2,
    suffix: "ta dars",
    icon: <CalendarDays className="size-5" />,
    iconBg: "rgba(245,158,11,0.15)",
    iconColor: "#f59e0b",
  },
  {
    id: "attendance",
    label: "Davomat",
    value: 92.4,
    suffix: "%",
    icon: <UserCheck className="size-5" />,
    iconBg: "rgba(34,197,94,0.15)",
    iconColor: "#22c55e",
  },
];

function useCounter(
  ref: React.RefObject<HTMLSpanElement | null>,
  value: number,
  reduce: boolean,
  decimals = 0,
) {
  useEffect(() => {
    if (!ref.current) return;
    const format = (v: number) =>
      decimals > 0 ? v.toFixed(decimals) : Math.round(v).toLocaleString();
    if (reduce) {
      ref.current.textContent = format(value);
      return;
    }
    const duration = 1300;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      if (ref.current) ref.current.textContent = format(value * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, reduce, ref, decimals]);
}

function StatCard({ item, reduce }: { item: StatItem; reduce: boolean }) {
  const valueRef = useRef<HTMLSpanElement>(null);
  const decimals = Number.isInteger(item.value) ? 0 : 1;
  useCounter(valueRef, item.value, reduce, decimals);

  return (
    <motion.div
      variants={cardVariants}
      className={`relative overflow-hidden rounded-[16px] border
                  transition-colors duration-300
                  ${reduce ? "" : "hover:border-[var(--pdp-card-hover-br)]"}`}
      style={{
        backgroundColor: "var(--pdp-card-bg)",
        borderColor: "var(--pdp-card-border)",
        color: "var(--pdp-stat-fg)",
      }}
    >
      <div className="flex items-center gap-3.5 px-4 py-4 sm:gap-4 sm:px-5 sm:py-4">
        <span
          className="grid size-10 shrink-0 place-items-center rounded-[10px]"
          style={{ backgroundColor: item.iconBg, color: item.iconColor }}
        >
          {item.icon}
        </span>

        <div className="min-w-0 flex-1">
          <p
            className="text-[11px] sm:text-[12px] font-medium truncate"
            style={{ color: "var(--pdp-stat-fg-muted)" }}
          >
            {item.label}
          </p>
          <p className="mt-1 flex items-baseline gap-1 font-bold tracking-[-0.02em] leading-none">
            <span
              ref={valueRef}
              className="tabular-nums text-[20px] sm:text-[22px]"
            >
              0
            </span>
            {item.suffix && (
              <span className="text-[13px] sm:text-[14px] font-bold">
                {item.suffix}
              </span>
            )}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

export const TeacherStatsGrid = memo(function TeacherStatsGrid() {
  const reduce = useReducedMotion() ?? false;
  return (
    <motion.section
      variants={listVariants}
      initial={reduce ? false : "hidden"}
      animate="show"
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4"
    >
      {stats.map((item) => (
        <StatCard key={item.id} item={item} reduce={reduce} />
      ))}
    </motion.section>
  );
});
