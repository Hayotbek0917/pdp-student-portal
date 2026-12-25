import { memo, useEffect, useRef, type ReactNode } from "react";
import type { TeacherDashboardData } from "../types/teacherDashboard-types";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type Variants,
} from "framer-motion";
import { Layers, Users, CalendarDays, UserCheck } from "lucide-react";
import { Link } from "react-router-dom";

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
  to: string;
}

const stats: StatItem[] = [
  {
    id: "groups",
    label: "Jami guruhlar",
    value: 0,
    suffix: "ta",
    icon: <Layers className="size-5" />,
    iconBg: "rgba(99,102,241,0.15)",
    iconColor: "#6366f1",
    to: "/teacher/groups",
  },
  {
    id: "students",
    label: "Jami o'quvchilar",
    value: 0,
    suffix: "nafar",
    icon: <Users className="size-5" />,
    iconBg: "rgba(34,197,94,0.15)",
    iconColor: "#22c55e",
    to: "/teacher/attendance",
  },
  {
    id: "lessons",
    label: "Dars jadvali",
    value: 0,
    suffix: "ta dars",
    icon: <CalendarDays className="size-5" />,
    iconBg: "rgba(245,158,11,0.15)",
    iconColor: "#f59e0b",
    to: "/teacher/schedule",
  },
  {
    id: "attendance",
    label: "Davomat",
    value: 0,
    suffix: "%",
    icon: <UserCheck className="size-5" />,
    iconBg: "rgba(34,197,94,0.15)",
    iconColor: "#22c55e",
    to: "/teacher/attendance",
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

  const cardRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const mx = useMotionValue(-300);
  const my = useMotionValue(-300);
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(tiltY, { stiffness: 260, damping: 24 });
  const spotlight = useMotionTemplate`radial-gradient(260px circle at ${mx}px ${my}px, var(--pdp-card-shine), transparent 70%)`;

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const el = cardRef.current;
    if (!el || rafRef.current) return;
    const { clientX, clientY } = e;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const r = el.getBoundingClientRect();
      const x = clientX - r.left;
      const y = clientY - r.top;
      mx.set(x);
      my.set(y);
      tiltY.set((x / r.width - 0.5) * 4);
      tiltX.set(-(y / r.height - 0.5) * 4);
    });
  };

  const handleLeave = () => {
    mx.set(-300);
    my.set(-300);
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <Link
      to={item.to}
      className="block h-full w-full min-w-0 rounded-[22px] outline-none
                 focus-visible:outline-2 focus-visible:outline-offset-2
                 focus-visible:outline-[var(--pdp-card-ring)]"
    >
      <motion.div
        ref={cardRef}
        variants={cardVariants}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        className="group relative h-full overflow-hidden rounded-[22px] p-px
                   transition-[transform,box-shadow,border-color] duration-300 ease-out
                   [transform-style:preserve-3d] [perspective:900px]"
        style={{
          rotateX,
          rotateY,
          transformPerspective: 900,
        }}
      >
        {!reduce && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 grid place-items-center
                       opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          >
            <span
              className="block size-[240%] shrink-0
                         bg-[conic-gradient(from_0deg,transparent_0_68%,var(--pdp-card-accent)_88%,var(--pdp-card-accent)_100%)]
                         animate-[spin_4s_linear_infinite]
                         [animation-play-state:paused] group-hover:[animation-play-state:running]
                         will-change-transform"
            />
          </span>
        )}

        <div
          className="relative flex size-full items-center gap-3.5 overflow-hidden
                     rounded-[21px] px-4 py-4 sm:gap-4 sm:px-5 sm:py-5
                     bg-[var(--pdp-stat-bg)] text-[var(--pdp-stat-fg)]
                     border border-[var(--pdp-stat-border)]
                     shadow-[var(--pdp-stat-shadow)]
                     transition-[border-color,box-shadow] duration-300
                     group-hover:border-[var(--pdp-card-hover-br)]
                     group-hover:shadow-[var(--pdp-card-hover-sh)]
                     sm:min-h-[112px] lg:min-h-[128px]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-12 size-40 rounded-full
                       blur-2xl opacity-50 transition-transform duration-700 ease-out
                       group-hover:scale-125 group-hover:translate-x-2 group-hover:translate-y-2"
            style={{
              background: `radial-gradient(closest-side, ${item.iconColor}33, transparent)`,
            }}
          />

          {!reduce && (
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0
                         mix-blend-soft-light transition-opacity duration-500
                         group-hover:opacity-100"
              style={{ background: spotlight }}
            />
          )}

          {!reduce && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                         -translate-x-full group-hover:translate-x-[320%]
                         transition-transform duration-[900ms] ease-out
                         bg-gradient-to-r from-transparent via-[var(--pdp-card-shine)] to-transparent"
            />
          )}

          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 h-px
                       bg-gradient-to-r from-transparent via-white/40 to-transparent
                       dark:via-white/15"
          />

          <motion.span
            className="relative z-10 grid size-12 shrink-0 place-items-center rounded-[14px]
                       sm:size-14
                       ring-1 ring-inset ring-white/40 dark:ring-white/10
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_6px_16px_-6px_rgba(0,0,0,0.25)]
                       transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]
                       group-hover:scale-110 group-hover:-rotate-6"
            style={{ backgroundColor: item.iconBg, color: item.iconColor }}
            aria-hidden="true"
          >
            <span className="scale-110 sm:scale-125">{item.icon}</span>
          </motion.span>

          <div className="relative z-10 min-w-0 flex-1">
            <p
              className="truncate text-[12px] font-medium sm:text-[13px]
                         text-[var(--pdp-stat-fg-muted)]"
            >
              {item.label}
            </p>
            <p className="mt-1.5 flex items-baseline gap-1.5 font-bold leading-none tracking-[-0.02em]">
              <span
                ref={valueRef}
                className="tabular-nums text-[26px] sm:text-[30px] lg:text-[32px]
                           text-[var(--pdp-stat-fg)]"
              >
                0
              </span>
              {item.suffix && (
                <span
                  className="text-[14px] sm:text-[15px] font-bold
                             text-[var(--pdp-stat-fg-muted)]"
                >
                  {item.suffix}
                </span>
              )}
            </p>
          </div>

          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 bottom-3 size-8 rounded-full
                       border border-[var(--pdp-stat-border)] opacity-60
                       transition-transform duration-500 ease-out
                       group-hover:scale-125 group-hover:rotate-45
                       sm:right-4 sm:bottom-4 sm:size-9"
          >
            <span
              className="absolute inset-0 m-auto size-1.5 rounded-full"
              style={{ backgroundColor: item.iconColor }}
            />
          </span>
        </div>
      </motion.div>
    </Link>
  );
}

export const TeacherStatsGrid = memo(function TeacherStatsGrid({
  data,
}: {
  data?: TeacherDashboardData["stats"];
} = {}) {
  const reduce = useReducedMotion() ?? false;
  const resolvedStats = data
    ? stats.map((item) => {
        if (item.id === "groups") return { ...item, value: data.groups_count };
        if (item.id === "students") return { ...item, value: data.students_count };
        if (item.id === "lessons") return { ...item, value: data.today_lessons_count };
        if (item.id === "attendance") return { ...item, value: data.avg_attendance_percent };
        return item;
      })
    : stats;
  return (
    <motion.section
      variants={listVariants}
      initial={reduce ? false : "hidden"}
      animate="show"
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4"
      aria-label="Statistika"
    >
      {resolvedStats.map((item) => (
        <StatCard key={item.id} item={item} reduce={reduce} />
      ))}
    </motion.section>
  );
});
