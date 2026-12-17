import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import {
  Award,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Circle,
  TrendingDown,
  TrendingUp,
  UserCheck,
  XCircle,
  Users,
  AlertCircle,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "../../../shared/utils/cn";

/* ───────────────────────── presets ───────────────────────── */

const SPRING = { type: "spring", stiffness: 380, damping: 26 } as const;
const SOFT_SPRING = { type: "spring", stiffness: 240, damping: 24 } as const;

/* ───────────────────────── helpers ───────────────────────── */

function AnimatedNumber({
  value,
  suffix = "",
  prefix = "",
}: {
  value: number;
  suffix?: string;
  prefix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 80, damping: 20 });
  const text = useTransform(
    spring,
    (v) => `${prefix}${Math.round(Number(v))}${suffix}`,
  );
  useEffect(() => {
    if (inView) mv.set(value);
  }, [inView, value, mv]);
  return <motion.span ref={ref}>{text}</motion.span>;
}

/* ───────────────────────── data ───────────────────────── */

type AttendanceStatus = "present" | "excused" | "absent";

interface Student {
  id: string;
  name: string;
  initial: string;
  mastery: number;
  grade: number;
  status: AttendanceStatus;
}

const STUDENTS: Student[] = [
  {
    id: "s1",
    name: "Madina Tursunova",
    initial: "M",
    mastery: 96,
    grade: 96,
    status: "present",
  },
  {
    id: "s2",
    name: "Javohir Aliyev",
    initial: "J",
    mastery: 94,
    grade: 94,
    status: "present",
  },
  {
    id: "s3",
    name: "Azizbek Karimov",
    initial: "A",
    mastery: 92,
    grade: 92,
    status: "present",
  },
  {
    id: "s4",
    name: "Shahnoza Sobirova",
    initial: "S",
    mastery: 88,
    grade: 88,
    status: "excused",
  },
  {
    id: "s5",
    name: "Bekzod Umarov",
    initial: "B",
    mastery: 82,
    grade: 82,
    status: "present",
  },
  {
    id: "s6",
    name: "Diyor Rustamov",
    initial: "D",
    mastery: 78,
    grade: 78,
    status: "absent",
  },
  {
    id: "s7",
    name: "Kamola Nurmatova",
    initial: "K",
    mastery: 75,
    grade: 75,
    status: "excused",
  },
  {
    id: "s8",
    name: "Sardor To'rayev",
    initial: "S",
    mastery: 70,
    grade: 70,
    status: "present",
  },
];

const STATUS_META: Record<
  AttendanceStatus,
  { label: string; icon: typeof CheckCircle2; tone: "green" | "amber" | "red" }
> = {
  present: { label: "Kelgan", icon: CheckCircle2, tone: "green" },
  excused: { label: "Sababli", icon: AlertCircle, tone: "amber" },
  absent: { label: "Sababsiz", icon: XCircle, tone: "red" },
};

const FILTERS = [
  { key: "all", label: "Barchasi" },
  { key: "present", label: "Kelgan" },
  { key: "excused", label: "Sababli" },
  { key: "absent", label: "Sababsiz" },
] as const;
type FilterKey = (typeof FILTERS)[number]["key"];

const STATUS_ORDER: AttendanceStatus[] = ["present", "excused", "absent"];

/* ───────────────────────── page ───────────────────────── */

const TeacherAttendancePage = () => {
  const { t } = useTranslation();
  const reduce = useReducedMotion() ?? false;

  const [statuses, setStatuses] = useState<Record<string, AttendanceStatus>>(
    () => Object.fromEntries(STUDENTS.map((s) => [s.id, s.status])),
  );
  const [filter, setFilter] = useState<FilterKey>("all");

  const counts = useMemo(() => {
    const c: Record<AttendanceStatus, number> = {
      present: 0,
      excused: 0,
      absent: 0,
    };
    Object.values(statuses).forEach((s) => {
      c[s]++;
    });
    return c;
  }, [statuses]);

  const total = STUDENTS.length;
  const presentPct = Math.round((counts.present / total) * 100);
  const excusedPct = Math.round((counts.excused / total) * 100);
  const absentPct = 100 - presentPct - excusedPct;

  const filtered = useMemo(() => {
    if (filter === "all") return STUDENTS;
    return STUDENTS.filter((s) => statuses[s.id] === filter);
  }, [filter, statuses]);

  const container = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: reduce ? 0 : 0.05,
        delayChildren: reduce ? 0 : 0.03,
      },
    },
  };

  const fadeUp = {
    hidden: reduce
      ? { opacity: 1 }
      : { opacity: 0, y: 14, filter: "blur(6px)" },
    show: { opacity: 1, y: 0, filter: "blur(0px)", transition: SOFT_SPRING },
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="mx-auto flex w-full max-w-[1560px] flex-col gap-5 px-4 pb-12 pt-4
                 sm:gap-6 sm:px-6 lg:px-8"
    >
      {/* ═══════════ HEADER ═══════════ */}
      <motion.header
        variants={fadeUp}
        className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#00b533]/30 bg-[#00b533]/10 text-[#26ae4d]">
            <UserCheck className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-2xl font-bold leading-tight tracking-tight text-[var(--foreground)] sm:text-3xl">
              {t("teacher.attendance.title", "Davomat va Baholar")}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SelectChip icon={Users} label="Frontend N32" />
          <SelectChip icon={Calendar} label="Dekabr 2026" />
        </div>
      </motion.header>

      {/* ═══════════ SUMMARY CARDS ═══════════ */}
      <motion.section
        variants={fadeUp}
        className="grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        {/* avg */}
        <motion.div
          whileHover={reduce ? undefined : { y: -3 }}
          transition={SPRING}
          className="relative flex items-center gap-4 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]/70 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_-20px_rgba(0,0,0,0.7)] sm:p-5"
        >
          <RingProgress value={84} reduce={reduce} />
          <div>
            <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--muted-foreground)]">
              O'rtacha Baho
            </div>
            <div className="mt-1 text-2xl font-bold text-[#26ae4d] tabular-nums sm:text-3xl">
              <AnimatedNumber value={84} suffix="%" />
            </div>
            <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#26ae4d]">
              <TrendingUp className="h-3 w-3" />
              +2.4%
            </div>
          </div>
        </motion.div>

        {/* max */}
        <motion.div
          whileHover={reduce ? undefined : { y: -3 }}
          transition={SPRING}
          className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]/70 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_-20px_rgba(0,0,0,0.7)] sm:p-5"
        >
          <div className="flex items-start justify-between">
            <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--muted-foreground)]">
              Eng yuqori natija
            </div>
            <TrendingUp className="h-4 w-4 text-[#26ae4d]" />
          </div>
          <div>
            <div className="mt-1 text-2xl font-bold text-[var(--foreground)] tabular-nums sm:text-3xl">
              <AnimatedNumber value={96} suffix="%" />
            </div>
            <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#26ae4d]">
              <TrendingUp className="h-3 w-3" />
              +1.2%
            </div>
          </div>
        </motion.div>

        {/* min */}
        <motion.div
          whileHover={reduce ? undefined : { y: -3 }}
          transition={SPRING}
          className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-red-400/25 bg-red-500/[0.04] p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_-20px_rgba(0,0,0,0.7)] sm:p-5"
        >
          <div className="flex items-start justify-between">
            <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--muted-foreground)]">
              Eng past natija
            </div>
            <XCircle className="h-4 w-4 text-red-400" />
          </div>
          <div>
            <div className="mt-1 text-2xl font-bold text-red-400 tabular-nums sm:text-3xl">
              <AnimatedNumber value={70} suffix="%" />
            </div>
            <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-red-400">
              <TrendingDown className="h-3 w-3" />
              -1.2%
            </div>
          </div>
        </motion.div>
      </motion.section>

      {/* ═══════════ STUDENTS TABLE ═══════════ */}
      <motion.section
        variants={fadeUp}
        className="rounded-2xl border border-[var(--border)] bg-[var(--card)]/70 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_-20px_rgba(0,0,0,0.7)] sm:p-5"
      >
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-[17px]">
              {t("teacher.attendance.studentsTitle", "Talabalar")}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
              {t(
                "teacher.attendance.studentsSubtitle",
                "Har bir talaba uchun davomat holatini tanlang",
              )}
            </p>
          </div>

          <div className="flex items-center gap-1 self-start rounded-xl border border-[var(--border)] bg-[var(--background)]/40 p-1">
            {FILTERS.map((f) => {
              const active = filter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFilter(f.key)}
                  className={cn(
                    "relative rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors sm:text-xs",
                    active
                      ? "text-[#26ae4d]"
                      : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="att-filter-pill"
                      transition={SPRING}
                      className="absolute inset-0 rounded-lg bg-[#00b533]/12 ring-1 ring-inset ring-[#00b533]/30"
                    />
                  )}
                  <span className="relative z-10">{f.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* table head */}
        <div className="hidden grid-cols-[32px_minmax(180px,1.4fr)_minmax(120px,1fr)_100px_minmax(280px,1.4fr)] items-center gap-3 border-b border-[var(--border)] px-2 pb-2.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)] lg:grid">
          <span>#</span>
          <span>Talaba</span>
          <span>O'zlashtirish</span>
          <span>Baho (%)</span>
          <span>Holat</span>
        </div>

        {/* rows */}
        <ul className="mt-1 flex flex-col">
          <AnimatePresence mode="popLayout">
            {filtered.length > 0 ? (
              filtered.map((s, i) => (
                <StudentRow
                  key={s.id}
                  student={s}
                  index={i}
                  reduce={reduce}
                  currentStatus={statuses[s.id]}
                  onChange={(next) =>
                    setStatuses((prev) => ({ ...prev, [s.id]: next }))
                  }
                />
              ))
            ) : (
              <motion.li
                key="empty"
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                className="rounded-xl border border-dashed border-[var(--border)] py-12 text-center text-xs text-[var(--muted-foreground)]"
              >
                {t("teacher.attendance.empty", "Talaba topilmadi")}
              </motion.li>
            )}
          </AnimatePresence>
        </ul>
      </motion.section>

      {/* ═══════════ TODAY SUMMARY ═══════════ */}
      <motion.section
        variants={fadeUp}
        className="rounded-2xl border border-[var(--border)] bg-[var(--card)]/70 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_-20px_rgba(0,0,0,0.7)] sm:p-5"
      >
        <div className="mb-3">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--muted-foreground)]">
            {t("teacher.attendance.todayLabel", "Bugungi davomat")}
          </div>
          <div className="mt-1 flex items-baseline gap-1 text-2xl font-bold text-[var(--foreground)] tabular-nums sm:text-3xl">
            <AnimatedNumber value={counts.present} />
            <span className="text-base font-medium text-[var(--muted-foreground)]">
              / {total}
            </span>
          </div>
        </div>

        {/* segmented bar */}
        <div className="flex h-2 w-full overflow-hidden rounded-full bg-[var(--muted)]">
          <motion.div
            initial={reduce ? false : { scaleX: 0 }}
            whileInView={{ scaleX: presentPct / 100 }}
            viewport={{ once: true }}
            transition={SOFT_SPRING}
            style={{ transformOrigin: "left" }}
            className="h-full rounded-l-full bg-[#26ae4d]"
          />
          <motion.div
            initial={reduce ? false : { scaleX: 0 }}
            whileInView={{ scaleX: excusedPct / 100 }}
            viewport={{ once: true }}
            transition={{ ...SOFT_SPRING, delay: 0.1 }}
            style={{ transformOrigin: "left" }}
            className="h-full bg-amber-400"
          />
          <motion.div
            initial={reduce ? false : { scaleX: 0 }}
            whileInView={{ scaleX: absentPct / 100 }}
            viewport={{ once: true }}
            transition={{ ...SOFT_SPRING, delay: 0.2 }}
            style={{ transformOrigin: "left" }}
            className="h-full rounded-r-full bg-red-500"
          />
        </div>

        {/* legend */}
        <ul className="mt-4 flex flex-col divide-y divide-[var(--border)]/60">
          <LegendRow
            icon={CheckCircle2}
            label="Kelgan"
            value={counts.present}
            tone="green"
          />
          <LegendRow
            icon={AlertCircle}
            label="Sababli"
            value={counts.excused}
            tone="amber"
          />
          <LegendRow
            icon={XCircle}
            label="Sababsiz"
            value={counts.absent}
            tone="red"
          />
        </ul>
      </motion.section>
    </motion.div>
  );
};

export default TeacherAttendancePage;

/* ───────────────────────── sub-components ───────────────────────── */

function SelectChip({
  icon: Icon,
  label,
}: {
  icon: typeof Users;
  label: string;
}) {
  return (
    <button
      type="button"
      className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)]/70 px-3.5 py-2 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[#00b533]/35 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50 sm:text-sm"
    >
      <Icon className="h-4 w-4 text-[var(--muted-foreground)]" />
      {label}
      <ChevronDown className="h-4 w-4 text-[var(--muted-foreground)]" />
    </button>
  );
}

function RingProgress({ value, reduce }: { value: number; reduce: boolean }) {
  const r = 24;
  const c = 2 * Math.PI * r;
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 80, damping: 20 });
  const dash = useTransform(spring, (v) => `${(Number(v) / 100) * c} ${c}`);

  useEffect(() => {
    mv.set(value);
  }, [value, mv]);

  return (
    <div className="relative grid h-16 w-16 shrink-0 place-items-center">
      <svg viewBox="0 0 60 60" className="h-16 w-16 -rotate-90">
        <circle
          cx="30"
          cy="30"
          r={r}
          fill="none"
          stroke="var(--muted)"
          strokeWidth="6"
        />
        <motion.circle
          cx="30"
          cy="30"
          r={r}
          fill="none"
          stroke="#26ae4d"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={reduce ? `${(value / 100) * c} ${c}` : dash}
          style={{ transition: reduce ? "none" : undefined }}
        />
      </svg>
      <span className="absolute h-2 w-2 rounded-full bg-[#26ae4d]" />
    </div>
  );
}

function StudentRow({
  student,
  index,
  reduce,
  currentStatus,
  onChange,
}: {
  student: Student;
  index: number;
  reduce: boolean;
  currentStatus: AttendanceStatus;
  onChange: (s: AttendanceStatus) => void;
}) {
  const fadeUp = {
    hidden: reduce ? { opacity: 1 } : { opacity: 0, y: 8 },
    show: { opacity: 1, y: 0, transition: SOFT_SPRING },
  };

  return (
    <motion.li
      layout
      variants={fadeUp}
      initial="hidden"
      animate="show"
      exit={reduce ? undefined : { opacity: 0, y: -6 }}
      transition={{ ...SOFT_SPRING, delay: reduce ? 0 : index * 0.03 }}
      className="grid grid-cols-1 items-center gap-3 border-b border-[var(--border)]/60 px-2 py-3 last:border-b-0
                 lg:grid-cols-[32px_minmax(180px,1.4fr)_minmax(120px,1fr)_100px_minmax(280px,1.4fr)]"
    >
      {/* # */}
      <span className="hidden text-xs font-medium text-[var(--muted-foreground)]/70 tabular-nums lg:block">
        {index + 1}
      </span>

      {/* name */}
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--muted)] text-xs font-bold text-[var(--foreground)]">
          {student.initial}
        </span>
        <span className="truncate text-sm font-semibold text-[var(--foreground)]">
          {student.name}
        </span>
      </div>

      {/* mastery bar */}
      <div className="flex items-center gap-2.5">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--muted)]">
          <motion.div
            initial={reduce ? false : { scaleX: 0 }}
            whileInView={{ scaleX: student.mastery / 100 }}
            viewport={{ once: true }}
            transition={SOFT_SPRING}
            style={{ transformOrigin: "left" }}
            className="h-full w-full rounded-full bg-[#26ae4d]"
          />
        </div>
        <span className="w-9 shrink-0 text-right text-xs font-semibold text-[var(--foreground)] tabular-nums">
          {student.mastery}%
        </span>
      </div>

      {/* grade */}
      <span className="inline-flex w-fit items-center justify-center rounded-md border border-[var(--border)] bg-[var(--background)]/50 px-2 py-0.5 text-xs font-semibold text-[var(--foreground)] tabular-nums">
        {student.grade}
      </span>

      {/* status switch */}
      <div
        role="radiogroup"
        aria-label={`Davomat holati: ${student.name}`}
        className="flex items-center gap-1"
      >
        {STATUS_ORDER.map((key) => {
          const meta = STATUS_META[key];
          const Icon = meta.icon;
          const active = currentStatus === key;
          const toneCls =
            meta.tone === "green"
              ? "border-[#26ae4d]/50 bg-[#00b533]/12 text-[#26ae4d]"
              : meta.tone === "amber"
                ? "border-amber-400/50 bg-amber-500/12 text-amber-300"
                : "border-red-400/50 bg-red-500/12 text-red-400";
          return (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(key)}
              className={cn(
                "relative inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors",
                active
                  ? toneCls
                  : "border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]",
              )}
            >
              {active && (
                <motion.span
                  layoutId={`status-pill-${student.id}`}
                  transition={SPRING}
                  className={cn(
                    "absolute inset-0 rounded-full ring-1 ring-inset",
                    meta.tone === "green"
                      ? "bg-[#00b533]/12 ring-[#00b533]/30"
                      : meta.tone === "amber"
                        ? "bg-amber-500/12 ring-amber-400/40"
                        : "bg-red-500/12 ring-red-400/40",
                  )}
                />
              )}
              <Icon className="relative z-10 h-3.5 w-3.5" />
              <span className="relative z-10 hidden sm:inline">
                {meta.label}
              </span>
            </button>
          );
        })}
      </div>
    </motion.li>
  );
}

function LegendRow({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof CheckCircle2;
  label: string;
  value: number;
  tone: "green" | "amber" | "red";
}) {
  const toneCls =
    tone === "green"
      ? "text-[#26ae4d]"
      : tone === "amber"
        ? "text-amber-400"
        : "text-red-400";
  return (
    <li className="flex items-center justify-between py-2.5 text-xs sm:text-sm">
      <span className="inline-flex items-center gap-2">
        <Icon className={cn("h-4 w-4", toneCls)} />
        <span className="font-medium text-[var(--foreground)]">{label}</span>
      </span>
      <span className="font-bold text-[var(--foreground)] tabular-nums">
        <AnimatedNumber value={value} />
      </span>
    </li>
  );
}
