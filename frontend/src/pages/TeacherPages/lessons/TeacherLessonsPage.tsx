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
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  PlayCircle,
  Plus,
  Sparkles,
  Star,
  TrendingUp,
  Users,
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
  decimals = 0,
}: {
  value: number;
  suffix?: string;
  decimals?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 80, damping: 20 });
  const text = useTransform(
    spring,
    (v) =>
      `${decimals ? Number(v).toFixed(decimals) : Math.round(Number(v))}${suffix}`,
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

function formatMmSs(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const mm = Math.floor(total / 60);
  const ss = total % 60;
  return `${mm}:${ss.toString().padStart(2, "0")}`;
}

/* lesson times (demo — 2-hour slots starting 10:00) */
const LESSON_START_HOUR = 10;
const LESSON_SLOT_MIN = 120;

/* ───────────────────────── data ───────────────────────── */

interface Lesson {
  id: string;
  index: string;
  title: string;
  metaKey: string;
  status: "done" | "current" | "upcoming";
}

interface Group {
  id: string;
  name: string;
  mentor: string;
  moduleInfo: { current: number; total: number };
  progress: number;
  progressMeta: { module: number; total: number; done: number };
  lessons: Lesson[];
}

const GROUPS: Group[] = [
  {
    id: "frontend-32",
    name: "Frontend N32",
    mentor: "Sardorbek Alimov",
    moduleInfo: { current: 2, total: 5 },
    progress: 68,
    progressMeta: { module: 8, total: 12, done: 32 },
    lessons: [
      {
        id: "8-1",
        index: "01",
        title: "8.1 Git basics",
        metaKey: "f1",
        status: "done",
      },
      {
        id: "8-2",
        index: "02",
        title: "8.2 Git & GitHub",
        metaKey: "f2",
        status: "done",
      },
      {
        id: "8-3",
        index: "03",
        title: "8.3 REST API",
        metaKey: "f3",
        status: "current",
      },
      {
        id: "8-4",
        index: "04",
        title: "8.4 Async / Await",
        metaKey: "f4",
        status: "upcoming",
      },
      {
        id: "8-5",
        index: "05",
        title: "8.5 Unit test",
        metaKey: "f5",
        status: "upcoming",
      },
    ],
  },
  {
    id: "python-12",
    name: "Python Backend #12",
    mentor: "Sardorbek Alimov",
    moduleInfo: { current: 3, total: 6 },
    progress: 74,
    progressMeta: { module: 12, total: 16, done: 48 },
    lessons: [
      {
        id: "p-1",
        index: "01",
        title: "12.1 Django ORM",
        metaKey: "p1",
        status: "done",
      },
      {
        id: "p-2",
        index: "02",
        title: "12.2 QuerySet",
        metaKey: "p2",
        status: "done",
      },
      {
        id: "p-3",
        index: "03",
        title: "12.3 Migrations",
        metaKey: "p3",
        status: "current",
      },
      {
        id: "p-4",
        index: "04",
        title: "12.4 DRF Serializers",
        metaKey: "p4",
        status: "upcoming",
      },
    ],
  },
  {
    id: "web-08",
    name: "Web Dasturlash #08",
    mentor: "Sardorbek Alimov",
    moduleInfo: { current: 1, total: 4 },
    progress: 45,
    progressMeta: { module: 4, total: 10, done: 18 },
    lessons: [
      {
        id: "w-1",
        index: "01",
        title: "4.1 React asoslari",
        metaKey: "w1",
        status: "done",
      },
      {
        id: "w-2",
        index: "02",
        title: "4.2 Tailwind CSS",
        metaKey: "w2",
        status: "current",
      },
      {
        id: "w-3",
        index: "03",
        title: "4.3 Komponentlar",
        metaKey: "w3",
        status: "upcoming",
      },
    ],
  },
];

/* ───────────────────────── page ───────────────────────── */

const TeacherLessonsPage = () => {
  const { t } = useTranslation("teacherLessons");
  const reduce = useReducedMotion() ?? false;
  const now = useNow(15000);

  const [activeGroupId, setActiveGroupId] = useState<string>(GROUPS[0].id);
  const activeGroup = useMemo(
    () => GROUPS.find((g) => g.id === activeGroupId) ?? GROUPS[0],
    [activeGroupId],
  );

  const totalGroups = GROUPS.length;
  const totalLessons = useMemo(
    () => GROUPS.reduce((s, g) => s + g.lessons.length, 0),
    [],
  );
  const avgProgress = useMemo(
    () =>
      Math.round(GROUPS.reduce((s, g) => s + g.progress, 0) / GROUPS.length),
    [],
  );

  /* live next-lesson countdown */
  const currentLessonIdx = activeGroup.lessons.findIndex(
    (l) => l.status === "current",
  );
  const nextLessonIdx =
    currentLessonIdx >= 0
      ? currentLessonIdx + 1
      : activeGroup.lessons.findIndex((l) => l.status === "upcoming");

  const countdownMs = useMemo(() => {
    if (nextLessonIdx < 0) return 0;
    const nowMs =
      now.getHours() * 3600000 +
      now.getMinutes() * 60000 +
      now.getSeconds() * 1000;
    const lessonStartMs = (LESSON_START_HOUR + nextLessonIdx * 2) * 3600000;
    return Math.max(0, lessonStartMs - nowMs);
  }, [now, nextLessonIdx]);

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

  const titleWords = t("title").split(" ");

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
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-[#00b533]/30 bg-[#00b533]/10 text-[#26ae4d] transition-transform duration-300 hover:scale-110 hover:rotate-3">
                  <BookOpen className="h-5 w-5" aria-hidden />
                </span>
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#26ae4d]">
                    {t("kicker")}
                  </div>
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
              </div>

              <MagneticButton
                onClick={() => {}}
                reduce={reduce}
                icon={<Plus className="h-4 w-4" aria-hidden />}
                label={t("addLesson")}
              />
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
                    {t("nextLessonIn", "Keyingi dars")}
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={`cd-${nextLessonIdx}`}
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="text-right"
                  >
                    <p className="text-base font-bold text-[var(--foreground)] tabular-nums sm:text-lg">
                      {nextLessonIdx >= 0 ? formatMmSs(countdownMs) : "—"}
                    </p>
                    <p className="text-[11px] text-[var(--muted-foreground)] tabular-nums">
                      {activeGroup.lessons[nextLessonIdx]?.title ??
                        t("allDone", "Barcha darslar yakunlangan")}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <LessonBar
                lessons={activeGroup.lessons}
                currentIdx={currentLessonIdx}
                now={now}
                reduce={reduce}
              />
            </div>

            {/* MINI STATS */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <StatTile
                icon={<Users className="h-4 w-4" aria-hidden />}
                label={t("stats.groups", "Guruhlar")}
                value={<AnimatedNumber value={totalGroups} />}
              />
              <StatTile
                icon={<BookOpen className="h-4 w-4" aria-hidden />}
                label={t("stats.lessons", "Darslar")}
                value={<AnimatedNumber value={totalLessons} />}
              />
              <StatTile
                icon={<TrendingUp className="h-4 w-4" aria-hidden />}
                label={t("stats.avgProgress", "O'rtacha progress")}
                value={<AnimatedNumber value={avgProgress} suffix="%" />}
              />
            </div>
          </div>
        </motion.header>

        {/* ═══════════ GROUP TABS ═══════════ */}
        <motion.section
          variants={fadeUp}
          className="flex flex-wrap items-center gap-2"
          aria-label={t("groupsLabel", "Guruhlar")}
        >
          {GROUPS.map((g) => {
            const active = g.id === activeGroupId;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setActiveGroupId(g.id)}
                aria-pressed={active}
                className={cn(
                  "relative rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50 sm:text-sm",
                  active
                    ? "text-[#06130b]"
                    : "border border-[var(--border)] bg-[var(--card)]/70 text-[var(--muted-foreground)] hover:text-[var(--foreground)]",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="active-group-tab"
                    transition={SPRING}
                    className="absolute inset-0 rounded-xl bg-[#26ae4d]"
                  />
                )}
                <span className="relative z-10">{g.name}</span>
              </button>
            );
          })}
        </motion.section>

        {/* ═══════════ GROUP SUMMARY ═══════════ */}
        <motion.section
          variants={fadeUp}
          className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--card)]/70 p-4 sm:p-5 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_-20px_rgba(0,0,0,0.7)]"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-2 border-[#00b533]/40 bg-[#00b533]/10 text-[#26ae4d]">
                <Users className="h-6 w-6" aria-hidden />
                <span
                  className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-[var(--card)] bg-[#26ae4d]"
                  aria-hidden
                >
                  {!reduce && (
                    <motion.span
                      className="absolute inset-0 rounded-full bg-[#26ae4d]"
                      animate={{ scale: [1, 2], opacity: [0.5, 0] }}
                      transition={{
                        duration: 1.8,
                        repeat: Infinity,
                        ease: "easeOut",
                      }}
                    />
                  )}
                </span>
              </span>
              <div className="min-w-0">
                <h2 className="text-xl font-bold leading-tight tracking-tight text-[var(--foreground)] sm:text-2xl">
                  {activeGroup.name}
                </h2>
                <p className="mt-0.5 text-xs text-[var(--muted-foreground)] sm:text-sm">
                  {t("mentor")}: {activeGroup.mentor} •{" "}
                  {t("currentModule", activeGroup.moduleInfo)}
                </p>
              </div>
            </div>

            <div className="w-full max-w-md lg:w-[380px]">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="text-[var(--muted-foreground)]">
                  {t("totalProgress")}
                </span>
                <span className="font-bold text-[#26ae4d] tabular-nums">
                  <AnimatedNumber value={activeGroup.progress} suffix="%" />
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--muted)]/60">
                <ProgressBar value={activeGroup.progress} reduce={reduce} />
              </div>
              <div className="mt-1.5 text-right text-[11px] text-[var(--muted-foreground)] tabular-nums">
                {t("progressMeta", activeGroup.progressMeta)}
              </div>
            </div>
          </div>
        </motion.section>

        {/* ═══════════ LESSONS TIMELINE ═══════════ */}
        <motion.section variants={fadeUp} className="relative">
          {/* timeline line */}
          <motion.span
            className="absolute left-[22px] top-6 bottom-6 hidden w-0.5 rounded-full bg-[linear-gradient(180deg,#00b533,#26ae4d)]/40 sm:block"
            style={{ transformOrigin: "top" }}
            initial={reduce ? { scaleY: 1 } : { scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: EASE }}
            aria-hidden
          />

          <AnimatePresence mode="popLayout">
            {activeGroup.lessons.map((lesson, i) => (
              <LessonRow
                key={lesson.id}
                lesson={lesson}
                reduce={reduce}
                index={i}
              />
            ))}
          </AnimatePresence>
        </motion.section>
      </motion.div>
    </MotionConfig>
  );
};

export default TeacherLessonsPage;

/* ───────────────────────── LessonBar ───────────────────────── */

function LessonBar({
  lessons,
  currentIdx,
  now,
  reduce,
}: {
  lessons: Lesson[];
  currentIdx: number;
  now: Date;
  reduce: boolean;
}) {
  const totalSlots = Math.max(lessons.length, 1);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const startMin = LESSON_START_HOUR * 60;
  const span = totalSlots * LESSON_SLOT_MIN;
  const pct = Math.min(100, Math.max(0, ((nowMin - startMin) / span) * 100));

  return (
    <div className="mt-4">
      <div className="relative h-2 w-full rounded-full bg-[var(--muted)]/60">
        {lessons.map((l, i) => {
          const left = (i / totalSlots) * 100;
          const width = (1 / totalSlots) * 100;
          const isDone = l.status === "done";
          const isCurrent = l.status === "current";
          return (
            <span
              key={l.id}
              className={cn(
                "absolute top-1/2 h-2 -translate-y-1/2 rounded-full",
                isCurrent
                  ? "bg-[#00b533]"
                  : isDone
                    ? "bg-[#26ae4d]/50"
                    : "bg-[var(--border)]",
              )}
              style={{ left: `${left}%`, width: `calc(${width}% - 2px)` }}
              aria-hidden
            />
          );
        })}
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
        <span>{LESSON_START_HOUR}:00</span>
        <span>
          {LESSON_START_HOUR + (totalSlots * LESSON_SLOT_MIN) / 60}:00
        </span>
      </div>
    </div>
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

/* ───────────────────────── MagneticButton ───────────────────────── */

function MagneticButton({
  onClick,
  reduce,
  icon,
  label,
}: {
  onClick: () => void;
  reduce: boolean;
  icon: React.ReactNode;
  label: string;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const xSpring = useSpring(x, { stiffness: 200, damping: 18 });
  const ySpring = useSpring(y, { stiffness: 200, damping: 18 });

  const handleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const mx = e.clientX - (r.left + r.width / 2);
    const my = e.clientY - (r.top + r.height / 2);
    x.set(mx * 0.18);
    y.set(my * 0.25);
  };
  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={onClick}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ x: xSpring, y: ySpring }}
      whileTap={reduce ? undefined : { scale: 0.96 }}
      transition={SPRING}
      className="inline-flex items-center gap-1.5 self-start rounded-xl bg-[#26ae4d] px-3.5 py-2.5 text-xs font-semibold text-[#06130b] transition-colors hover:bg-[#1f9942] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50 sm:text-sm"
    >
      {icon}
      {label}
    </motion.button>
  );
}

/* ───────────────────────── ProgressBar ───────────────────────── */

function ProgressBar({ value, reduce }: { value: number; reduce: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 110, damping: 22 });
  const scaleX = useTransform(spring, (v) => v / 100);

  useEffect(() => {
    if (inView) mv.set(value);
  }, [inView, value, mv]);

  return (
    <motion.div
      ref={ref}
      style={{ scaleX, transformOrigin: "left" }}
      initial={reduce ? false : { scaleX: 0 }}
      className="h-full w-full rounded-full bg-[linear-gradient(90deg,#00b533,#26ae4d)]"
    />
  );
}

/* ───────────────────────── LessonRow ───────────────────────── */

function LessonRow({
  lesson,
  reduce,
  index,
}: {
  lesson: Lesson;
  reduce: boolean;
  index: number;
}) {
  const { t } = useTranslation("teacherLessons");
  const isDone = lesson.status === "done";
  const isCurrent = lesson.status === "current";
  const isUpcoming = lesson.status === "upcoming";

  const rowRef = useRef<HTMLDivElement>(null);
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
    const el = rowRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 6);
    rx.set(-(py - 0.5) * 6);
    glowX.set(px * 100);
    glowY.set(py * 100);
  };
  const handleLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  /* progress line at bottom of row */
  const progressMv = useMotionValue(0);
  const progressSpring = useSpring(progressMv, { stiffness: 110, damping: 22 });
  const scaleX = useTransform(progressSpring, (v) =>
    isDone ? 1 : isCurrent ? 0.5 : v,
  );
  useEffect(() => {
    progressMv.set(isDone ? 1 : isCurrent ? 0.5 : 0);
  }, [isDone, isCurrent, progressMv]);

  const fadeUp = {
    hidden: reduce
      ? { opacity: 1 }
      : { opacity: 0, y: 12, filter: "blur(6px)" },
    show: { opacity: 1, y: 0, filter: "blur(0px)", transition: SOFT_SPRING },
  };

  return (
    <motion.div
      ref={rowRef}
      layout
      variants={fadeUp}
      initial="hidden"
      animate="show"
      exit={reduce ? undefined : { opacity: 0, y: -8 }}
      transition={{ ...SPRING, delay: reduce ? 0 : index * 0.04 }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{
        transformPerspective: 1000,
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
      }}
      className={cn(
        "group relative flex flex-col gap-3 overflow-hidden rounded-2xl border p-4 backdrop-blur-xl transition-colors sm:ml-12 sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:p-4",
        isCurrent
          ? "border-[#26ae4d]/50 bg-[linear-gradient(90deg,rgba(0,181,51,0.14),rgba(0,181,51,0.04))] shadow-[0_0_0_1px_rgba(38,174,77,0.25),0_16px_40px_-24px_rgba(38,174,77,0.6)]"
          : "border-[var(--border)] bg-[var(--card)]/70 hover:border-[#00b533]/35",
      )}
    >
      {/* cursor glow */}
      {!reduce && (
        <motion.span
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: useTransform(
              [glowX, glowY],
              ([x, y]) =>
                `radial-gradient(200px circle at ${x}% ${y}%, rgba(0,181,51,0.14), transparent 70%)`,
            ),
          }}
          aria-hidden
        />
      )}

      {/* timeline dot */}
      <span
        className={cn(
          "absolute left-[22px] top-1/2 z-10 hidden h-3 w-3 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 sm:flex",
          isCurrent
            ? "border-[#00b533] bg-[#00b533]"
            : isDone
              ? "border-[#26ae4d]/40 bg-[#26ae4d]/60"
              : "border-[#26ae4d]/40 bg-[var(--card)]",
        )}
        aria-hidden
      >
        {isCurrent && !reduce && (
          <motion.span
            className="absolute inline-flex h-full w-full rounded-full bg-[#00b533]"
            animate={{ scale: [1, 2.2], opacity: [0.5, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
          />
        )}
      </span>

      <div className="relative flex min-w-0 items-center gap-3.5">
        <span
          className={cn(
            "w-7 shrink-0 text-right text-xs font-semibold tabular-nums",
            isCurrent ? "text-[#26ae4d]" : "text-[var(--muted-foreground)]/60",
          )}
        >
          {lesson.index}
        </span>

        <span
          className={cn(
            "grid h-10 w-10 shrink-0 place-items-center rounded-xl border transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3",
            isCurrent
              ? "border-[#26ae4d]/50 bg-[#00b533]/15 text-[#26ae4d]"
              : "border-[var(--border)] bg-[var(--background)]/50 text-[var(--muted-foreground)]",
          )}
        >
          {isDone ? (
            <CheckCircle2 className="h-5 w-5 text-[#26ae4d]" aria-hidden />
          ) : isCurrent ? (
            <motion.span
              animate={reduce ? undefined : { scale: [1, 1.08, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="inline-flex"
            >
              <PlayCircle className="h-5 w-5" aria-hidden />
            </motion.span>
          ) : (
            <PlayCircle className="h-5 w-5" aria-hidden />
          )}
        </span>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-sm font-bold text-[var(--foreground)] sm:text-base">
              {lesson.title}
            </h3>
            {isCurrent && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#26ae4d]/40 bg-[#00b533]/12 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#26ae4d]">
                <Star className="h-3 w-3" aria-hidden />
                {t("currentBadge")}
              </span>
            )}
          </div>
          <p className="mt-0.5 truncate text-[11px] text-[var(--muted-foreground)] sm:text-xs">
            {t(`meta.${lesson.metaKey}`, lesson.metaKey)}
          </p>
        </div>
      </div>

      <div className="relative flex shrink-0 items-center gap-2 self-end sm:self-auto">
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[#00b533]/40 hover:bg-[#00b533]/10 hover:text-[#26ae4d] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50 active:scale-[0.98]"
        >
          <FileText
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
            aria-hidden
          />
          {t("material")}
        </button>

        {isDone && (
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#26ae4d]/40 bg-[#00b533]/12 px-3 py-2 text-xs font-semibold text-[#26ae4d]">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
            {t("done")}
          </span>
        )}

        {isCurrent && (
          <motion.button
            type="button"
            whileTap={reduce ? undefined : { scale: 0.96 }}
            transition={SPRING}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#26ae4d] px-3 py-2 text-xs font-semibold text-[#06130b] transition-colors hover:bg-[#1f9942] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50"
          >
            {t("continue")}
            <motion.span
              animate={reduce ? undefined : { x: [0, 3, 0] }}
              transition={{
                duration: 1.4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              aria-hidden
            >
              ›
            </motion.span>
          </motion.button>
        )}

        {isUpcoming && (
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--background)]/40 px-3 py-2 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[#00b533]/40 hover:bg-[#00b533]/10 hover:text-[#26ae4d] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50 active:scale-[0.98]"
          >
            {t("start")}
          </button>
        )}
      </div>

      {/* progress line at bottom */}
      <motion.span
        className="absolute bottom-0 left-0 h-1 w-full origin-left bg-[linear-gradient(90deg,#00b533,#26ae4d)]"
        style={{ scaleX }}
        aria-hidden
      />
    </motion.div>
  );
}
