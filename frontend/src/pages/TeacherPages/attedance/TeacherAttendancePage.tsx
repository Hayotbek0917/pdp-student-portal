import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  Sparkles,
  TrendingDown,
  TrendingUp,
  UserCheck,
  Users,
  XCircle,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "../../../shared/utils/cn";

/* ───────────────────────── presets ───────────────────────── */

const SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 30,
  mass: 0.8,
} as const;
const SOFT_SPRING = { type: "spring", stiffness: 240, damping: 24 } as const;
const EASE = [0.22, 1, 0.36, 1] as const;

/* ───────────────────────── helpers ───────────────────────── */

function useNow(intervalMs = 15000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

function AnimatedNumber({
  value,
  suffix = "",
  prefix = "",
  decimals = 0,
}: {
  value: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 80, damping: 20 });
  const text = useTransform(
    spring,
    (v) =>
      `${prefix}${decimals ? Number(v).toFixed(decimals) : Math.round(Number(v))}${suffix}`,
  );
  useEffect(() => {
    if (inView) mv.set(value);
  }, [inView, value, mv]);
  return (
    <motion.span ref={ref} className="tabular-nums">
      {text}
    </motion.span>
  );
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

/* lesson window for live countdown (demo data) */
const LESSON_START_MIN = 14 * 60; // 14:00
const LESSON_END_MIN = 16 * 60; // 16:00

type LessonPhase = "before" | "live" | "after";

function getLessonPhase(now: Date): LessonPhase {
  const m = now.getHours() * 60 + now.getMinutes();
  if (m < LESSON_START_MIN) return "before";
  if (m < LESSON_END_MIN) return "live";
  return "after";
}

function formatMmSs(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const mm = Math.floor(total / 60);
  const ss = total % 60;
  return `${mm}:${ss.toString().padStart(2, "0")}`;
}

/* ───────────────────────── page ───────────────────────── */

const TeacherAttendancePage = () => {
  const { t } = useTranslation();
  const reduce = useReducedMotion() ?? false;
  const now = useNow(15000);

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

  /* computed averages from data, not hardcoded */
  const avgGrade = useMemo(
    () =>
      Math.round(STUDENTS.reduce((s, x) => s + x.grade, 0) / STUDENTS.length),
    [],
  );
  const maxGrade = useMemo(() => Math.max(...STUDENTS.map((x) => x.grade)), []);
  const minGrade = useMemo(() => Math.min(...STUDENTS.map((x) => x.grade)), []);

  const filtered = useMemo(() => {
    if (filter === "all") return STUDENTS;
    return STUDENTS.filter((s) => statuses[s.id] === filter);
  }, [filter, statuses]);

  /* live lesson countdown */
  const phase = getLessonPhase(now);
  const countdownMs = useMemo(() => {
    const nowMs =
      now.getHours() * 3600000 +
      now.getMinutes() * 60000 +
      now.getSeconds() * 1000;
    if (phase === "before") return LESSON_START_MIN * 60000 - nowMs;
    if (phase === "live") return LESSON_END_MIN * 60000 - nowMs;
    return 0;
  }, [now, phase]);

  /* scroll progress */
  const { scrollYProgress } = useScroll();
  const scrollScale = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
  });

  const container = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: reduce ? 0 : 0.06,
        delayChildren: reduce ? 0 : 0.04,
      },
    },
  };

  const fadeUp = {
    hidden: reduce
      ? { opacity: 1 }
      : { opacity: 0, y: 18, filter: "blur(8px)" },
    show: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: { duration: 0.6, ease: EASE },
    },
  };

  const titleWords = t("teacher.attendance.title", "Davomat va Baholar").split(
    " ",
  );

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        style={{ scaleX: scrollScale, transformOrigin: "left" }}
        className="fixed left-0 right-0 top-0 z-50 h-0.5 bg-[linear-gradient(90deg,#00b533,#26ae4d)]"
        aria-hidden
      />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="mx-auto flex w-full max-w-[1560px] flex-col gap-5 px-4 pb-12 pt-4 sm:gap-6 sm:px-6 lg:px-8"
      >
        {/* ═══════════ HERO ═══════════ */}
        <motion.header
          variants={fadeUp}
          className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--card)]/70 p-5 sm:p-7 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_20px_60px_-30px_rgba(0,0,0,0.8)]"
        >
          {!reduce && (
            <div className="pointer-events-none absolute inset-0" aria-hidden>
              <motion.div
                className="absolute -left-20 -top-24 h-64 w-64 rounded-full bg-[#00b533]/20 blur-3xl"
                animate={{
                  x: [0, 40, -10, 0],
                  y: [0, 30, 20, 0],
                  scale: [1, 1.15, 0.95, 1],
                }}
                transition={{
                  duration: 16,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
              <motion.div
                className="absolute -right-16 top-10 h-72 w-72 rounded-full bg-[#26ae4d]/15 blur-3xl"
                animate={{
                  x: [0, -30, 20, 0],
                  y: [0, 20, -10, 0],
                  scale: [1, 0.9, 1.1, 1],
                }}
                transition={{
                  duration: 18,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            </div>
          )}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
              backgroundSize: "40px 40px",
              maskImage:
                "radial-gradient(ellipse 70% 60% at 50% 40%, black 30%, transparent 80%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 70% 60% at 50% 40%, black 30%, transparent 80%)",
            }}
            aria-hidden
          />

          <div className="relative flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-[#00b533]/30 bg-[#00b533]/10 text-[#26ae4d] transition-transform duration-300 hover:scale-110 hover:rotate-3">
                  <UserCheck className="h-5 w-5" aria-hidden />
                </span>
                <h1 className="text-2xl font-bold leading-tight tracking-tight text-[var(--foreground)] sm:text-3xl lg:text-[38px]">
                  {titleWords.map((w, i) => (
                    <motion.span
                      key={i}
                      initial={
                        reduce
                          ? false
                          : { opacity: 0, y: 20, filter: "blur(6px)" }
                      }
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      transition={{
                        delay: 0.1 + i * 0.08,
                        duration: 0.6,
                        ease: EASE,
                      }}
                      className="inline-block"
                    >
                      {w}
                      {i < titleWords.length - 1 && "\u00A0"}
                    </motion.span>
                  ))}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <SelectChip icon={Users} label="Frontend N32" />
                <SelectChip icon={Calendar} label="Dekabr 2026" />
              </div>
            </div>

            {/* LIVE BAR */}
            <div className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--background)]/50 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="relative flex h-2.5 w-2.5" aria-hidden>
                    <motion.span
                      className="absolute inline-flex h-full w-full rounded-full bg-[#00b533]"
                      animate={{ scale: [1, 1.8], opacity: [0.6, 0] }}
                      transition={{
                        duration: 1.6,
                        repeat: Infinity,
                        ease: "easeOut",
                      }}
                    />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#00b533]" />
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-wide text-[#26ae4d]">
                    {phase === "live"
                      ? t("teacher.attendance.liveNow", "Dars davom etmoqda")
                      : phase === "before"
                        ? t("teacher.attendance.startsIn", "Dars boshlanishiga")
                        : t(
                            "teacher.attendance.lessonEnded",
                            "Dars yakunlandi",
                          )}
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${phase}-${Math.floor(countdownMs / 1000)}`}
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="text-right"
                  >
                    <p className="text-lg font-bold text-[var(--foreground)] tabular-nums sm:text-xl">
                      {phase === "after" ? "00:00" : formatMmSs(countdownMs)}
                    </p>
                    <p className="text-[11px] text-[var(--muted-foreground)] tabular-nums">
                      14:00 – 16:00 · 304-xona
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <LessonBar now={now} reduce={reduce} />
            </div>

            {/* MINI STATS */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <StatTile
                icon={<Users className="h-4 w-4" aria-hidden />}
                label={t("teacher.attendance.stats.total", "Jami o'quvchilar")}
                value={<AnimatedNumber value={total} />}
              />
              <StatTile
                icon={<Sparkles className="h-4 w-4" aria-hidden />}
                label={t(
                  "teacher.attendance.stats.presentPct",
                  "Kelganlar ulushi",
                )}
                value={<AnimatedNumber value={presentPct} suffix="%" />}
              />
              <StatTile
                icon={<TrendingUp className="h-4 w-4" aria-hidden />}
                label={t("teacher.attendance.stats.avg", "O'rtacha baho")}
                value={<AnimatedNumber value={avgGrade} suffix="%" />}
              />
            </div>
          </div>
        </motion.header>

        {/* ═══════════ SUMMARY CARDS ═══════════ */}
        <motion.section
          variants={fadeUp}
          className="grid grid-cols-1 gap-4 sm:grid-cols-3"
        >
          <SummaryCard
            reduce={reduce}
            ring
            ringValue={avgGrade}
            label={t("teacher.attendance.avgLabel", "O'rtacha Baho")}
            value={<AnimatedNumber value={avgGrade} suffix="%" />}
            trend={<TrendIndicator value={+2.4} />}
            tone="green"
          />
          <SummaryCard
            reduce={reduce}
            label={t("teacher.attendance.maxLabel", "Eng yuqori natija")}
            value={<AnimatedNumber value={maxGrade} suffix="%" />}
            trend={<TrendIndicator value={+1.2} />}
            tone="green"
            icon={<TrendingUp className="h-4 w-4" aria-hidden />}
          />
          <SummaryCard
            reduce={reduce}
            label={t("teacher.attendance.minLabel", "Eng past natija")}
            value={<AnimatedNumber value={minGrade} suffix="%" />}
            trend={<TrendIndicator value={-1.2} />}
            tone="red"
            icon={<XCircle className="h-4 w-4" aria-hidden />}
          />
        </motion.section>

        {/* ═══════════ STUDENTS TABLE ═══════════ */}
        <motion.section
          variants={fadeUp}
          className="rounded-3xl border border-[var(--border)] bg-[var(--card)]/70 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_-20px_rgba(0,0,0,0.7)] sm:p-5"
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
                    aria-pressed={active}
                    className={cn(
                      "relative rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50 sm:text-xs",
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
          className="rounded-3xl border border-[var(--border)] bg-[var(--card)]/70 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_-20px_rgba(0,0,0,0.7)] sm:p-5"
        >
          <div className="mb-3 flex items-end justify-between gap-2">
            <div>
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
            <div className="flex items-center gap-1.5 rounded-lg border border-[#00b533]/30 bg-[#00b533]/10 px-2.5 py-1 text-[10px] font-semibold text-[#26ae4d]">
              <span
                className="h-1.5 w-1.5 rounded-full bg-[#00b533]"
                aria-hidden
              />
              {t("teacher.attendance.updatedAt", "Yangilandi")}{" "}
              {now.toLocaleTimeString("uz-UZ", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
          </div>

          {/* segmented bar */}
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--muted)]/60">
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
    </MotionConfig>
  );
};

export default TeacherAttendancePage;

/* ───────────────────────── LessonBar ───────────────────────── */

function LessonBar({ now, reduce }: { now: Date; reduce: boolean }) {
  const startHour = 8;
  const endHour = 20;
  const span = (endHour - startHour) * 60;
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const pct = Math.min(
    100,
    Math.max(0, ((nowMin - startHour * 60) / span) * 100),
  );
  const s = ((LESSON_START_MIN - startHour * 60) / span) * 100;
  const e = ((LESSON_END_MIN - startHour * 60) / span) * 100;

  return (
    <div className="mt-4">
      <div className="relative h-2 w-full rounded-full bg-[var(--muted)]/60">
        {Array.from({ length: endHour - startHour + 1 }).map((_, i) => (
          <span
            key={i}
            className="absolute top-1/2 h-2 w-px -translate-y-1/2 bg-[var(--border)]"
            style={{ left: `${(i / (endHour - startHour)) * 100}%` }}
            aria-hidden
          />
        ))}
        <span
          className="absolute top-1/2 h-2 -translate-y-1/2 rounded-full bg-[#00b533]/35"
          style={{ left: `${s}%`, width: `${e - s}%` }}
          aria-hidden
        />
        <motion.span
          className="absolute top-1/2 z-10 -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${pct}%` }}
          initial={reduce ? false : { opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={SPRING}
          aria-hidden
        >
          <span className="relative flex h-3 w-3">
            {!reduce && (
              <motion.span
                className="absolute inline-flex h-full w-full rounded-full bg-[#00b533]"
                animate={{ scale: [1, 2], opacity: [0.5, 0] }}
                transition={{
                  duration: 1.8,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
              />
            )}
            <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-[var(--card)] bg-[#00b533] shadow" />
          </span>
        </motion.span>
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-[var(--muted-foreground)] tabular-nums">
        <span>{startHour}:00</span>
        <span>{endHour}:00</span>
      </div>
    </div>
  );
}

/* ───────────────────────── SelectChip ───────────────────────── */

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
      <Icon className="h-4 w-4 text-[var(--muted-foreground)]" aria-hidden />
      {label}
      <ChevronDown
        className="h-4 w-4 text-[var(--muted-foreground)]"
        aria-hidden
      />
    </button>
  );
}

/* ───────────────────────── StatTile ───────────────────────── */

function StatTile({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="group flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--background)]/40 p-3.5 transition-colors hover:border-[#00b533]/35">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#00b533]/30 bg-[#00b533]/10 text-[#26ae4d] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-wide text-[var(--muted-foreground)]">
          {label}
        </p>
        <p className="text-lg font-bold text-[var(--foreground)] tabular-nums">
          {value}
        </p>
      </div>
    </div>
  );
}

/* ───────────────────────── TrendIndicator ───────────────────────── */

function TrendIndicator({ value }: { value: number }) {
  const positive = value >= 0;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-[11px] font-semibold",
        positive ? "text-[#26ae4d]" : "text-red-400",
      )}
    >
      {positive ? (
        <TrendingUp className="h-3 w-3" aria-hidden />
      ) : (
        <TrendingDown className="h-3 w-3" aria-hidden />
      )}
      {positive ? "+" : ""}
      {value}%
    </span>
  );
}

/* ───────────────────────── SummaryCard ───────────────────────── */

function SummaryCard({
  reduce,
  ring,
  ringValue,
  label,
  value,
  trend,
  tone,
  icon,
}: {
  reduce: boolean;
  ring?: boolean;
  ringValue?: number;
  label: string;
  value: React.ReactNode;
  trend: React.ReactNode;
  tone: "green" | "red";
  icon?: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rxSpring = useSpring(rx, { stiffness: 200, damping: 20 });
  const rySpring = useSpring(ry, { stiffness: 200, damping: 20 });
  const rotateX = useTransform(rxSpring, (v) => `${v}deg`);
  const rotateY = useTransform(rySpring, (v) => `${v}deg`);
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 8);
    rx.set(-(py - 0.5) * 8);
    glowX.set(px * 100);
    glowY.set(py * 100);
  };
  const handleLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  /* shine sweep */
  const shineX = useMotionValue(-120);
  useEffect(() => {
    if (reduce) return;
    let timeout: ReturnType<typeof setTimeout>;
    const run = () => {
      shineX.set(-120);
      const start = performance.now();
      const dur = 1000;
      const tick = (t: number) => {
        const p = Math.min(1, (t - start) / dur);
        shineX.set(-120 + p * 240);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const loop = () => {
      run();
      timeout = setTimeout(loop, 6000 + Math.random() * 2000);
    };
    timeout = setTimeout(loop, 3000);
    return () => clearTimeout(timeout);
  }, [reduce, shineX]);

  return (
    <motion.div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{
        transformPerspective: 1000,
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
      }}
      className={cn(
        "group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_-20px_rgba(0,0,0,0.7)] transition-colors sm:p-5",
        tone === "red"
          ? "border-red-400/25 bg-red-500/[0.04] hover:border-red-400/40"
          : "border-[var(--border)] bg-[var(--card)]/70 hover:border-[#00b533]/35",
      )}
    >
      {!reduce && (
        <motion.span
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: useTransform(
              [glowX, glowY],
              ([x, y]) =>
                `radial-gradient(240px circle at ${x}% ${y}%, rgba(0,181,51,0.14), transparent 70%)`,
            ),
          }}
          aria-hidden
        />
      )}
      {!reduce && (
        <motion.span
          className="pointer-events-none absolute inset-y-0 w-16 -skew-x-12 bg-white/5"
          style={{ x: shineX }}
          aria-hidden
        />
      )}

      {ring ? (
        <div className="relative flex items-center gap-4">
          <RingProgress value={ringValue ?? 0} reduce={reduce} />
          <div>
            <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--muted-foreground)]">
              {label}
            </div>
            <div className="mt-1 text-2xl font-bold text-[#26ae4d] tabular-nums sm:text-3xl">
              {value}
            </div>
            <div className="mt-1">{trend}</div>
          </div>
        </div>
      ) : (
        <>
          <div className="relative flex items-start justify-between">
            <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--muted-foreground)]">
              {label}
            </div>
            {icon}
          </div>
          <div className="relative">
            <div
              className={cn(
                "mt-1 text-2xl font-bold tabular-nums sm:text-3xl",
                tone === "red" ? "text-red-400" : "text-[var(--foreground)]",
              )}
            >
              {value}
            </div>
            <div className="mt-1">{trend}</div>
          </div>
        </>
      )}
    </motion.div>
  );
}

/* ───────────────────────── RingProgress ───────────────────────── */

function RingProgress({ value, reduce }: { value: number; reduce: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const r = 24;
  const c = 2 * Math.PI * r;

  return (
    <div
      ref={ref}
      className="relative grid h-16 w-16 shrink-0 place-items-center"
    >
      <svg viewBox="0 0 60 60" className="h-16 w-16 -rotate-90" aria-hidden>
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
          strokeDasharray={c}
          initial={reduce ? { pathLength: value / 100 } : { pathLength: 0 }}
          animate={{ pathLength: inView ? value / 100 : 0 }}
          transition={{ duration: 1.2, ease: EASE }}
        />
      </svg>
      <span
        className="absolute h-2 w-2 rounded-full bg-[#26ae4d]"
        aria-hidden
      />
    </div>
  );
}

/* ───────────────────────── StudentRow ───────────────────────── */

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
  const rowRef = useRef<HTMLLIElement>(null);
  const inView = useInView(rowRef, { once: true, margin: "-5% 0px" });
  const masteryMv = useMotionValue(0);
  const masterySpring = useSpring(masteryMv, { stiffness: 110, damping: 22 });
  const scaleX = useTransform(masterySpring, (v) => v / 100);
  useEffect(() => {
    if (inView) masteryMv.set(student.mastery);
  }, [inView, student.mastery, masteryMv]);

  const fadeUp = {
    hidden: reduce ? { opacity: 1 } : { opacity: 0, y: 8 },
    show: { opacity: 1, y: 0, transition: SOFT_SPRING },
  };

  return (
    <motion.li
      ref={rowRef}
      layout
      variants={fadeUp}
      initial="hidden"
      animate="show"
      exit={reduce ? undefined : { opacity: 0, y: -6 }}
      transition={{ ...SOFT_SPRING, delay: reduce ? 0 : index * 0.03 }}
      className="group relative grid grid-cols-1 items-center gap-3 border-b border-[var(--border)]/60 px-2 py-3 last:border-b-0 lg:grid-cols-[32px_minmax(180px,1.4fr)_minmax(120px,1fr)_100px_minmax(280px,1.4fr)]"
    >
      {/* progress line at bottom */}
      <motion.span
        className="absolute bottom-0 left-0 h-0.5 w-full origin-left bg-[#26ae4d]/50"
        style={{ scaleX }}
        aria-hidden
      />

      {/* # */}
      <span className="hidden text-xs font-medium text-[var(--muted-foreground)]/70 tabular-nums lg:block">
        {index + 1}
      </span>

      {/* name */}
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--muted)] text-xs font-bold text-[var(--foreground)] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
          {student.initial}
        </span>
        <span className="truncate text-sm font-semibold text-[var(--foreground)]">
          {student.name}
        </span>
      </div>

      {/* mastery bar */}
      <div className="flex items-center gap-2.5">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--muted)]/60">
          <motion.div
            style={{ scaleX, transformOrigin: "left" }}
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
                "relative inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50",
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
              <Icon
                className="relative z-10 h-3.5 w-3.5 transition-transform duration-300 group-hover:scale-110"
                aria-hidden
              />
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

/* ───────────────────────── LegendRow ───────────────────────── */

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
        <Icon className={cn("h-4 w-4", toneCls)} aria-hidden />
        <span className="font-medium text-[var(--foreground)]">{label}</span>
      </span>
      <span className="font-bold text-[var(--foreground)] tabular-nums">
        <AnimatedNumber value={value} />
      </span>
    </li>
  );
}
