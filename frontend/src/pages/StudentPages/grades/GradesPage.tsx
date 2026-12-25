import { useState, useEffect, useRef, useMemo } from "react";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  type Variants,
} from "framer-motion";
import NumberFlow from "@number-flow/react";
import {
  CheckCircle2,
  XCircle,
  MinusCircle,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  type LucideIcon,
  Award,
} from "lucide-react";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { useTranslation } from "react-i18next";

import GradesTable from "../../../shared/ui/Table/GradesTable";
import {
  studentApi,
  type StudentGradesOverview,
} from "../../../shared/api/student.api";

type StatusKey = "present" | "excused" | "absent";

const GRADE_FILTER_MAP: Record<StatusKey, string> = {
  present: "Kelgan",
  excused: "Sababli",
  absent: "Sababsiz",
};

type Stat = {
  id: string;
  labelKey: string;
  value: number;
  trend?: string;
  subtext?: string;
  isLow?: boolean;
  studentName?: string;
};

const CARD =
  "rounded-[28px] border border-[var(--settings-border)] ring-1 ring-inset ring-white/10 dark:ring-white/[0.06] bg-[var(--settings-card)] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]";
const PILL =
  "rounded-[14px] border border-[var(--settings-border)] ring-1 ring-inset ring-white/10 dark:ring-white/[0.06] bg-[var(--settings-card)] px-3 py-2.5 text-sm font-medium sm:px-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(0,0,0,0.10)]";
const MUTED = "text-[var(--settings-text-muted)]";
const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]";
const SPRING = { type: "spring", stiffness: 400, damping: 26 } as const;

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 260, damping: 26 },
  },
};

function Counter({ value, suffix = "%" }: { value: number; suffix?: string }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setShown(value), 250);
    return () => clearTimeout(t);
  }, [value]);
  return <NumberFlow value={shown} suffix={suffix} />;
}

function CircularStatCard({ stat, label }: { stat: Stat; label: string }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (stat.value / 100) * circumference;
  const isNegative = stat.trend?.startsWith("-");
  const accent = stat.isLow ? "#ef4444" : "#00b533";

  return (
    <motion.div
      variants={item}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.985 }}
      transition={SPRING}
      className="group relative flex items-center justify-between gap-6 overflow-hidden
                 rounded-[28px] border border-[var(--settings-border)]
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 bg-[var(--settings-card)] p-6
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                 transition-[box-shadow,transform] duration-300
                 hover:shadow-[var(--pdp-card-hover-sh)]
                 before:pointer-events-none before:absolute before:inset-0
                 before:rounded-[inherit]
                 before:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                 after:pointer-events-none after:absolute after:inset-x-5 after:top-0
                 after:h-px after:bg-gradient-to-r after:from-transparent
                 after:via-white/25 after:to-transparent"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-10"
      >
        <span
          className="absolute inset-y-0 -left-1/2 w-1/2 -translate-x-full -skew-x-12
                     bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                     transition-transform duration-[900ms] ease-out
                     group-hover:translate-x-[340%] motion-reduce:hidden"
        />
        <span
          className="absolute inset-0
                     bg-[radial-gradient(120%_120%_at_50%_0%,transparent_55%,rgba(0,0,0,0.18)_100%)]
                     opacity-70"
        />
      </span>

      <div className="relative z-20 flex size-28 shrink-0 items-center justify-center">
        <svg className="size-full -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="transparent"
            stroke="var(--settings-border)"
            strokeWidth="8"
          />
          <motion.circle
            cx="50"
            cy="50"
            r={radius}
            fill="transparent"
            stroke={accent}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
          />
        </svg>

        <div className="absolute inset-0 flex items-center justify-center">
          <span className="relative flex size-4 items-center justify-center">
            <motion.span
              className="absolute inline-flex size-full rounded-full"
              style={{ backgroundColor: accent }}
              initial={{ opacity: 0.5, scale: 1 }}
              animate={{ opacity: 0, scale: 3.2 }}
              transition={{
                duration: 2,
                ease: "easeOut",
                repeat: Infinity,
                repeatDelay: 0.4,
              }}
            />
            <motion.span
              className="absolute inline-flex size-full rounded-full"
              style={{ backgroundColor: accent }}
              initial={{ opacity: 0.35, scale: 1 }}
              animate={{ opacity: 0, scale: 2.2 }}
              transition={{
                duration: 2,
                ease: "easeOut",
                repeat: Infinity,
                repeatDelay: 0.4,
                delay: 0.5,
              }}
            />
            <span
              className="relative inline-flex size-2.5 rounded-full"
              style={{
                backgroundColor: accent,
                boxShadow: `0 0 12px 2px ${accent}66`,
              }}
            />
          </span>
        </div>
      </div>

      <div className="relative z-20 flex min-w-0 flex-1 flex-col justify-center">
        <p className={`text-sm font-semibold ${MUTED}`}>{label}</p>
        {stat.studentName && (
          <p className="mt-0.5 truncate text-base font-bold text-[var(--settings-text)]">
            {stat.studentName}
          </p>
        )}
        <p
          className={`mt-1 text-4xl font-bold tracking-[-0.03em] tabular-nums ${stat.isLow ? "text-red-500" : "text-[#00b533]"}`}
        >
          <Counter value={stat.value} />
        </p>
        {stat.trend && (
          <p
            className={`mt-1 flex items-center gap-1 text-xs font-semibold ${isNegative ? "text-red-500" : "text-emerald-500"}`}
          >
            {isNegative ? (
              <TrendingDown className="size-3" />
            ) : (
              <TrendingUp className="size-3" />
            )}
            {stat.trend}
          </p>
        )}
      </div>
    </motion.div>
  );
}

function StatCard({
  stat,
  label,
  className = "",
}: {
  stat: Stat;
  label: string;
  className?: string;
}) {
  const Icon = stat.isLow ? XCircle : TrendingUp;

  return (
    <motion.div
      variants={item}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.985 }}
      transition={SPRING}
      className={`group relative flex min-w-0 flex-col justify-between overflow-hidden
                  rounded-[28px] border border-[var(--settings-border)]
                  ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                  p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                  transition-[box-shadow,transform] duration-300
                  hover:shadow-[var(--pdp-card-hover-sh)]
                  before:pointer-events-none before:absolute before:inset-0
                  before:rounded-[inherit]
                  before:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                  after:pointer-events-none after:absolute after:inset-x-5 after:top-0
                  after:h-px after:bg-gradient-to-r after:from-transparent
                  after:via-white/25 after:to-transparent
                  ${stat.isLow ? "bg-red-500/5 dark:bg-red-500/10" : "bg-[var(--settings-card)]"}
                  ${className}`}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-10"
      >
        <span className="absolute inset-y-0 -left-1/2 w-1/2 -translate-x-full -skew-x-12 bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent transition-transform duration-[900ms] ease-out group-hover:translate-x-[340%] motion-reduce:hidden" />
        <span className="absolute inset-0 bg-[radial-gradient(120%_120%_at_50%_0%,transparent_55%,rgba(0,0,0,0.18)_100%)] opacity-70" />
      </span>

      <div className="relative z-20 flex items-center justify-between gap-2">
        <p className={`text-sm font-semibold ${MUTED}`}>{label}</p>
        <motion.span
          initial={{ scale: 0, rotate: -45 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 15,
            delay: 0.35,
          }}
          className="flex shrink-0"
        >
          <Icon
            className={`size-5 ${stat.isLow ? "text-red-500" : "text-[#00b533]"}`}
          />
        </motion.span>
      </div>
      <div className="relative z-20 mt-4">
        <p
          className={`text-3xl font-bold tracking-[-0.03em] tabular-nums sm:text-4xl ${stat.isLow ? "text-red-500" : ""}`}
        >
          <Counter value={stat.value} />
        </p>
        {stat.subtext && (
          <p className={`mt-1 text-xs font-medium ${MUTED}`}>{stat.subtext}</p>
        )}
        {stat.studentName && (
          <p className="mb-0.5 truncate text-base font-bold text-[var(--settings-text)]">
            {stat.studentName}
          </p>
        )}
      </div>
    </motion.div>
  );
}

type Month = { month: number; year: number; day?: number };

function MonthPicker({
  value,
  onChange,
}: {
  value: Month;
  onChange: (v: Month) => void;
}) {
  const { t } = useTranslation("studentGrades");
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(value.year);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const getDaysInMonth = (month: number, year: number) =>
    new Date(year, month + 1, 0).getDate();
  const getFirstDayOfWeek = (month: number, year: number) => {
    const day = new Date(year, month, 1).getDay();
    return day === 0 ? 6 : day - 1;
  };

  const daysInMonth = getDaysInMonth(value.month, viewYear);
  const firstDayOffset = getFirstDayOfWeek(value.month, viewYear);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyDays = Array.from({ length: firstDayOffset }, () => null);

  const handleMonthSelect = (monthIndex: number) => {
    const maxDays = getDaysInMonth(monthIndex, viewYear);
    const newDay = value.day && value.day <= maxDays ? value.day : undefined;
    onChange({ month: monthIndex, year: viewYear, day: newDay });
  };

  const handleDaySelect = (day: number) => {
    onChange({ month: value.month, year: viewYear, day });
    setOpen(false);
  };

  const handleYearChange = (delta: number) => {
    const newYear = viewYear + delta;
    setViewYear(newYear);
    const maxDays = getDaysInMonth(value.month, newYear);
    const newDay = value.day && value.day <= maxDays ? value.day : undefined;
    onChange({ month: value.month, year: newYear, day: newDay });
  };

  const months = useMemo(
    () => MONTH_KEYS.map((k) => t(`calendar.months.${k}`)),
    [t],
  );
  const weekdays = useMemo(
    () => WEEKDAY_KEYS.map((k) => t(`calendar.weekdays.${k}`)),
    [t],
  );

  return (
    <div ref={ref} className="relative">
      <motion.button
        type="button"
        whileTap={{ scale: 0.97 }}
        transition={SPRING}
        onClick={() =>
          setOpen((o) => {
            if (!o) setViewYear(value.year);
            return !o;
          })
        }
        aria-expanded={open}
        className={`${PILL} ${FOCUS} flex w-full cursor-pointer items-center gap-2 transition-colors hover:border-[#00b533]/50`}
      >
        <Calendar className={`size-4 shrink-0 ${MUTED}`} />
        <span className="truncate">
          {months[value.month]} {value.day ? `${value.day}, ` : ""}
          {value.year}
        </span>
        <ChevronDown
          className={`ml-auto size-4 shrink-0 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="absolute right-0 z-50 mt-2 w-[340px] origin-top-right rounded-[24px] border border-[var(--settings-border)] ring-1 ring-inset ring-white/10 dark:ring-white/[0.06] bg-[var(--settings-card)] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_12px_40px_-12px_rgba(0,0,0,0.28)]"
          >
            <div className="flex gap-3">
              <div className="flex h-64 w-20 shrink-0 flex-col overflow-y-auto pr-1 [scrollbar-width:thin]">
                {months.map((m, i) => {
                  const active = i === value.month;
                  return (
                    <motion.button
                      key={m}
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      transition={SPRING}
                      onClick={() => handleMonthSelect(i)}
                      className={`shrink-0 rounded-[10px] py-2 text-xs font-medium transition-colors ${FOCUS} ${active ? "bg-[#00b533]/15 text-[#00b533]" : "hover:bg-[var(--settings-bg)]"}`}
                    >
                      {m.slice(0, 3)}
                    </motion.button>
                  );
                })}
              </div>

              <div className="flex-1">
                <div className="mb-1.5 grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--settings-text-muted)]">
                  {weekdays.map((d) => (
                    <div key={d}>{d}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1.5">
                  {emptyDays.map((_, i) => (
                    <div key={`empty-${i}`} />
                  ))}
                  {days.map((d) => {
                    const isSelected = value.day === d;
                    return (
                      <motion.button
                        key={d}
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        transition={SPRING}
                        onClick={() => handleDaySelect(d)}
                        className={`rounded-[10px] py-1.5 text-sm font-semibold transition-colors ${FOCUS} ${isSelected ? "bg-[#00b533] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(0,181,51,0.28)]" : "hover:bg-[var(--settings-bg)]"}`}
                      >
                        {d}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-[var(--settings-border)] pt-3">
              <button
                type="button"
                aria-label={t("calendar.prevYear")}
                onClick={() => handleYearChange(-1)}
                className={`rounded-[10px] p-2 hover:bg-[var(--settings-bg)] ${FOCUS}`}
              >
                <ChevronLeft className="size-4" />
              </button>
              <span className="text-sm font-bold tabular-nums">
                <NumberFlow value={viewYear} format={{ useGrouping: false }} />
              </span>
              <button
                type="button"
                aria-label={t("calendar.nextYear")}
                onClick={() => handleYearChange(1)}
                className={`rounded-[10px] p-2 hover:bg-[var(--settings-bg)] ${FOCUS}`}
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Sidebar({
  filter,
  onFilter,
  attendanceToday,
}: {
  filter: StatusKey | null;
  onFilter: (s: StatusKey | null) => void;
  attendanceToday?: StatusKey[];
}) {
  const { t } = useTranslation("studentGrades");
  const list = attendanceToday ?? [];
  const count = (s: StatusKey) => list.filter((x) => x === s).length;

  const labels: Record<StatusKey, string> = {
    present: t("attendance.statuses.present"),
    excused: t("attendance.statuses.excused"),
    absent: t("attendance.statuses.absent"),
  };

  return (
    <motion.aside
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      className={`w-full p-4 sm:p-5 ${CARD}`}
    >
      <h2 className="text-sm font-semibold">{t("attendance.title")}</h2>
      <p className="mt-2 text-4xl font-bold tracking-[-0.03em] tabular-nums">
        <Counter value={count("present")} suffix="" />
        <span className={`text-lg ${MUTED}`}> / {list.length}</span>
      </p>
      <div aria-hidden className="mt-3 flex h-2.5 gap-1">
        {STATUSES.map((s, i) => (
          <motion.span
            key={s}
            style={{ flexGrow: count(s), originX: 0 }}
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{
              duration: 0.6,
              delay: 0.2 + i * 0.15,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={`basis-0 rounded-full transition-opacity duration-300 ${TODAY[s].bg} ${filter && filter !== s ? "opacity-30" : ""}`}
          />
        ))}
      </div>
      <div className="mt-3 space-y-1">
        {STATUSES.map((s) => {
          const { icon: Icon, color } = TODAY[s];
          return (
            <motion.button
              key={s}
              type="button"
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.98 }}
              transition={SPRING}
              aria-pressed={filter === s}
              onClick={() => onFilter(filter === s ? null : s)}
              className={`relative flex w-full cursor-pointer items-center gap-2 rounded-[14px] px-3 py-2.5 text-sm font-medium ${FOCUS} hover:bg-[var(--settings-bg)]`}
            >
              {filter === s && (
                <motion.span
                  layoutId="status-highlight"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  className="absolute inset-0 rounded-[14px] bg-[#00b533]/15"
                />
              )}
              <Icon className={`relative size-4 ${color}`} />
              <span className="relative">{labels[s]}</span>
              <span className="relative ml-auto font-bold tabular-nums">
                {count(s)}
              </span>
            </motion.button>
          );
        })}
      </div>
    </motion.aside>
  );
}

const GradesSkeleton = () => (
  <SkeletonTheme
    baseColor="var(--settings-border)"
    highlightColor="var(--settings-card)"
  >
    <div className="space-y-4 sm:space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Skeleton height={140} borderRadius={28} />
        <Skeleton height={140} borderRadius={28} />
        <Skeleton
          height={140}
          borderRadius={28}
          containerClassName="sm:col-span-2 lg:col-span-1"
        />
      </div>
      <Skeleton height={400} borderRadius={28} />
      <Skeleton height={200} borderRadius={28} />
    </div>
  </SkeletonTheme>
);

const TODAY: Record<
  StatusKey,
  { icon: LucideIcon; color: string; bg: string }
> = {
  present: {
    icon: CheckCircle2,
    color: "text-emerald-500",
    bg: "bg-emerald-500",
  },
  excused: { icon: MinusCircle, color: "text-yellow-500", bg: "bg-yellow-500" },
  absent: { icon: XCircle, color: "text-red-500", bg: "bg-red-500" },
};
const STATUSES: StatusKey[] = ["present", "excused", "absent"];

const MONTH_KEYS = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
] as const;

const WEEKDAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

export default function GradesPage() {
  const { t } = useTranslation("studentGrades");
  const [isLoading, setIsLoading] = useState(true);
  const [month, setMonth] = useState<Month>({
    month: new Date().getMonth(),
    year: new Date().getFullYear(),
  });
  const [filter, setFilter] = useState<StatusKey | null>(null);
  const [apiGrades, setApiGrades] = useState<StudentGradesOverview | null>(null);

  useEffect(() => {
    let cancelled = false;
    studentApi
      .getGrades({
        month: month.month + 1,
        year: month.year,
      })
      .then((res) => {
        if (!cancelled) setApiGrades(res);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [month.month, month.year]);

  // Считаем лучший и худший результат + средний по студентам
  const stats = useMemo<Stat[]>(() => {
    if (apiGrades && apiGrades.students.length) {
      const sorted = [...apiGrades.students].sort((a, b) => b.score - a.score);
      const best = sorted[0];
      const worst = sorted[sorted.length - 1];
      const average = Math.round(
        apiGrades.students.reduce((sum, s) => sum + s.score, 0) /
          apiGrades.students.length,
      );
      return [
        { id: "average-grade", labelKey: "stats.averageGrade", value: average },
        {
          id: "highest-result",
          labelKey: "stats.highestResult",
          value: best.score,
          studentName: best.name,
        },
        {
          id: "lowest-result",
          labelKey: "stats.lowestResult",
          value: worst.score,
          studentName: worst.name,
          isLow: true,
        },
      ];
    }
    return [
      { id: "average-grade", labelKey: "stats.averageGrade", value: 0 },
      {
        id: "highest-result",
        labelKey: "stats.highestResult",
        value: 0,
        studentName: "",
      },
      {
        id: "lowest-result",
        labelKey: "stats.lowestResult",
        value: 0,
        studentName: "",
        isLow: true,
      },
    ];
  }, [apiGrades]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen w-full bg-[var(--settings-bg)] p-3 text-[var(--settings-text)] transition-colors duration-300 sm:p-6 lg:p-8">
        <div className="mx-auto w-full max-w-5xl space-y-4 sm:space-y-6">
          <motion.header
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative z-30 flex flex-col gap-3 border-b border-white/20 pb-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-[14px] bg-[#00b533]/10 text-[#00b533] ring-1 ring-inset ring-white/10 dark:ring-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.08)]">
                <Award className="size-5" />
              </span>
              <h1 className="text-2xl font-bold tracking-[-0.02em] sm:text-3xl">
                {t("page.title")}
              </h1>
            </div>

            <div className="grid grid-cols-2 items-center gap-2 sm:flex">
              <span className={`${PILL} truncate`}>{t("group.name")}</span>
              <MonthPicker value={month} onChange={setMonth} />
            </div>
          </motion.header>

          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="skeleton"
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <GradesSkeleton />
              </motion.div>
            ) : (
              <motion.main
                key="content"
                variants={container}
                initial="hidden"
                animate="show"
                className="flex flex-col gap-4 sm:gap-6"
              >
                <motion.div
                  variants={container}
                  className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
                >
                  {stats.map((stat, i) => {
                    const label = t(stat.labelKey);
                    if (stat.id === "average-grade") {
                      return (
                        <CircularStatCard
                          key={stat.id}
                          stat={stat}
                          label={label}
                        />
                      );
                    }
                    return (
                      <StatCard
                        key={stat.id}
                        stat={stat}
                        label={label}
                        className={i === 2 ? "sm:col-span-2 lg:col-span-1" : ""}
                      />
                    );
                  })}
                </motion.div>

                <motion.div
                  variants={item}
                  className={`min-w-0 overflow-hidden ${CARD}`}
                >
                  <div className="p-4 sm:px-6">
                    <h2 className="text-lg font-bold tracking-[-0.01em]">
                      {t("students.title")}
                    </h2>
                  </div>
                  <div className="w-full overflow-x-auto">
                    <GradesTable
                      filter={filter ? GRADE_FILTER_MAP[filter] : null}
                      students={apiGrades?.students}
                    />
                  </div>
                </motion.div>

                <Sidebar
                  filter={filter}
                  onFilter={setFilter}
                  attendanceToday={apiGrades?.attendance_today.map((s) =>
                    s === "Sababli"
                      ? "excused"
                      : s === "Sababsiz"
                        ? "absent"
                        : "present",
                  )}
                />
              </motion.main>
            )}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
