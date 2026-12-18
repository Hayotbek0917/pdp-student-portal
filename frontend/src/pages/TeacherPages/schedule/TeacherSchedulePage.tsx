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
  CalendarDays,
  CheckCircle2,
  Clock,
  DoorOpen,
  Plus,
  Sparkles,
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

function parseRange(range: string): { start: number; end: number } {
  const m = range.match(/(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/);
  if (!m) return { start: 0, end: 0 };
  const s = parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
  const e = parseInt(m[3], 10) * 60 + parseInt(m[4], 10);
  return { start: s, end: e };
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
  const text = useTransform(spring, (v) => {
    const n = Number(v);
    return `${decimals ? n.toFixed(decimals) : Math.round(n)}${suffix}`;
  });
  useEffect(() => {
    if (inView) mv.set(value);
  }, [inView, value, mv]);
  return (
    <motion.span ref={ref} className="tabular-nums">
      {text}
    </motion.span>
  );
}

type LessonStatus = "upcoming" | "live" | "done";

function getLessonStatus(time: string, now: Date): LessonStatus {
  const { start, end } = parseRange(time);
  const m = now.getHours() * 60 + now.getMinutes();
  if (m < start) return "upcoming";
  if (m >= start && m < end) return "live";
  return "done";
}

function formatMmSs(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const mm = Math.floor(total / 60);
  const ss = total % 60;
  return `${mm}:${ss.toString().padStart(2, "0")}`;
}

/* ───────────────────────── data ───────────────────────── */

interface Lesson {
  id: string;
  time: string;
  roomKey: string;
  group: string;
  stack: string;
  students: number;
}

interface Day {
  id: string;
  isToday?: boolean;
  lessons: Lesson[];
}

const WEEK: Day[] = [
  {
    id: "mon",
    lessons: [
      {
        id: "mon-1",
        time: "10:00 – 12:00",
        roomKey: "r105",
        group: "Frontend N32",
        stack: "JavaScript & TypeScript",
        students: 12,
      },
    ],
  },
  {
    id: "tue",
    lessons: [
      {
        id: "tue-1",
        time: "14:00 – 16:00",
        roomKey: "r304",
        group: "Python Backend #12",
        stack: "Python & Django",
        students: 14,
      },
      {
        id: "tue-2",
        time: "16:30 – 18:30",
        roomKey: "r201",
        group: "Web Dasturlash #08",
        stack: "Frontend React & Tailwind",
        students: 16,
      },
    ],
  },
  {
    id: "wed",
    lessons: [
      {
        id: "wed-1",
        time: "10:00 – 12:00",
        roomKey: "r105",
        group: "Frontend N32",
        stack: "JavaScript & TypeScript",
        students: 12,
      },
    ],
  },
  {
    id: "thu",
    isToday: true,
    lessons: [
      {
        id: "thu-1",
        time: "14:00 – 16:00",
        roomKey: "r304",
        group: "Python Backend #12",
        stack: "Python & Django",
        students: 14,
      },
      {
        id: "thu-2",
        time: "16:30 – 18:30",
        roomKey: "r201",
        group: "Web Dasturlash #08",
        stack: "Frontend React & Tailwind",
        students: 16,
      },
    ],
  },
  {
    id: "fri",
    lessons: [
      {
        id: "fri-1",
        time: "10:00 – 12:00",
        roomKey: "r105",
        group: "Frontend N32",
        stack: "JavaScript & TypeScript",
        students: 12,
      },
    ],
  },
  {
    id: "sat",
    lessons: [
      {
        id: "sat-1",
        time: "14:00 – 16:00",
        roomKey: "r304",
        group: "Python Backend #12",
        stack: "Python & Django",
        students: 14,
      },
      {
        id: "sat-2",
        time: "16:30 – 18:30",
        roomKey: "r201",
        group: "Web Dasturlash #08",
        stack: "Frontend React & Tailwind",
        students: 16,
      },
    ],
  },
];

const DAY_START_HOUR = 8;
const DAY_END_HOUR = 20;
const DAY_SPAN = (DAY_END_HOUR - DAY_START_HOUR) * 60;

/* ───────────────────────── page ───────────────────────── */

const TeacherSchedulePage = () => {
  const { t, i18n } = useTranslation("teacherSchedule");
  const reduce = useReducedMotion() ?? false;
  const now = useNow(15000);

  const todayId = useMemo(() => WEEK.find((d) => d.isToday)?.id ?? null, []);
  const [activeDayId, setActiveDayId] = useState<string | null>(todayId);

  const todayRef = useRef<HTMLDivElement>(null);

  const dateLabel = useMemo(() => {
    const localeMap: Record<string, string> = {
      en: "en-US",
      ru: "ru-RU",
      uz: "uz-UZ",
    };
    const locale = localeMap[i18n.language] ?? "en-US";
    return new Intl.DateTimeFormat(locale, {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(now);
  }, [i18n.language, now]);

  const todayDay = useMemo(() => WEEK.find((d) => d.isToday), []);
  const todayLabel = todayDay ? t(`days.${todayDay.id}`) : "";
  const totalToday = todayDay?.lessons.length ?? 0;

  const totalWeek = useMemo(
    () => WEEK.reduce((s, d) => s + d.lessons.length, 0),
    [],
  );
  const avgPerDay = useMemo(
    () => (WEEK.length ? totalWeek / WEEK.length : 0),
    [totalWeek],
  );

  /* live status of today's lessons */
  const todayLessons = todayDay?.lessons ?? [];
  const liveLesson = useMemo(
    () =>
      todayLessons.find((l) => getLessonStatus(l.time, now) === "live") ?? null,
    [todayLessons, now],
  );
  const nextLesson = useMemo(() => {
    const m = now.getHours() * 60 + now.getMinutes();
    return (
      todayLessons
        .filter((l) => parseRange(l.time).start > m)
        .sort(
          (a, b) => parseRange(a.time).start - parseRange(b.time).start,
        )[0] ?? null
    );
  }, [todayLessons, now]);

  const scrollToToday = () => {
    todayRef.current?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "center",
    });
    setActiveDayId(todayId);
  };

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
              <div className="min-w-0">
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
                <p className="mt-1.5 text-xs text-[var(--muted-foreground)] sm:text-sm">
                  {dateLabel}
                </p>
              </div>

              <MagneticButton
                onClick={scrollToToday}
                reduce={reduce}
                icon={<CalendarDays className="h-4 w-4" aria-hidden />}
                label={`${t("todayBadge")}: ${todayLabel}`}
              />
            </div>

            {/* LIVE DAY BAR */}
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
                    {t("liveNow", "Hozir")}
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  {liveLesson ? (
                    <motion.div
                      key={`live-${liveLesson.id}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={SPRING}
                      className="text-right"
                    >
                      <p className="text-sm font-bold text-[var(--foreground)] sm:text-base">
                        {liveLesson.group}
                      </p>
                      <p className="text-[11px] text-[var(--muted-foreground)] tabular-nums">
                        {liveLesson.time} · {t(`rooms.${liveLesson.roomKey}`)}
                      </p>
                    </motion.div>
                  ) : nextLesson ? (
                    <motion.div
                      key={`next-${nextLesson.id}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={SPRING}
                      className="text-right"
                    >
                      <p className="text-sm font-bold text-[var(--foreground)] sm:text-base">
                        {nextLesson.group}
                      </p>
                      <p className="text-[11px] text-[var(--muted-foreground)] tabular-nums">
                        {t("startsIn", "Boshlanishiga")}{" "}
                        {formatMmSs(
                          parseRange(nextLesson.time).start * 60000 -
                            (now.getHours() * 3600000 +
                              now.getMinutes() * 60000 +
                              now.getSeconds() * 1000),
                        )}
                      </p>
                    </motion.div>
                  ) : (
                    <motion.p
                      key="none"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={SPRING}
                      className="text-xs text-[var(--muted-foreground)]"
                    >
                      {t("noMoreToday", "Bugun boshqa dars yo'q")}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <DayBar now={now} lessons={todayLessons} reduce={reduce} />
            </div>

            {/* MINI STATS */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <StatTile
                icon={<CalendarDays className="h-4 w-4" aria-hidden />}
                label={t("stats.weekLessons", "Haftalik darslar")}
                value={<AnimatedNumber value={totalWeek} />}
              />
              <StatTile
                icon={<Sparkles className="h-4 w-4" aria-hidden />}
                label={t("stats.todayLessons", "Bugungi darslar")}
                value={<AnimatedNumber value={totalToday} />}
              />
              <StatTile
                icon={<TrendingUp className="h-4 w-4" aria-hidden />}
                label={t("stats.avgPerDay", "Kuniga o'rtacha")}
                value={<AnimatedNumber value={avgPerDay} decimals={1} />}
              />
            </div>
          </div>
        </motion.header>

        {/* ═══════════ SUBHEADER PANEL ═══════════ */}
        <motion.section
          variants={fadeUp}
          className="flex flex-col gap-3 rounded-3xl border border-[var(--border)] bg-[var(--card)]/70 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_-20px_rgba(0,0,0,0.7)] sm:flex-row sm:items-center sm:justify-between sm:p-5"
        >
          <div>
            <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-[17px]">
              {t("panelTitle")}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--muted-foreground)] sm:text-sm">
              {t("panelSubtitle")}
            </p>
          </div>

          <button
            type="button"
            className="inline-flex items-center gap-1.5 self-start rounded-xl bg-[#26ae4d] px-4 py-2.5 text-xs font-semibold text-[#06130b] transition-colors hover:bg-[#1f9942] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50 active:scale-[0.98] sm:self-auto sm:text-sm"
          >
            <Plus className="h-4 w-4" aria-hidden />
            {t("add")}
          </button>
        </motion.section>

        {/* ═══════════ WEEK GRID ═══════════ */}
        <motion.section
          variants={fadeUp}
          className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
        >
          {WEEK.map((day, idx) => (
            <DayCard
              key={day.id}
              day={day}
              idx={idx}
              reduce={reduce}
              now={now}
              activeDayId={activeDayId}
              onSelect={() => setActiveDayId(day.id)}
              todayRef={day.isToday ? todayRef : undefined}
              t={t}
            />
          ))}
        </motion.section>

        {/* ═══════════ FOOTER HINT ═══════════ */}
        <motion.p
          variants={fadeUp}
          className="text-center text-[11px] text-[var(--muted-foreground)]"
        >
          {t("footerHint")}: {totalWeek}{" "}
          {t("lessonsCount", { count: totalWeek })} • {t("todayLoad")}:{" "}
          {t("lessonsCount", { count: totalToday })}
        </motion.p>
      </motion.div>
    </MotionConfig>
  );
};

export default TeacherSchedulePage;

/* ───────────────────────── DayBar ───────────────────────── */

function DayBar({
  now,
  lessons,
  reduce,
}: {
  now: Date;
  lessons: Lesson[];
  reduce: boolean;
}) {
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const pct = Math.min(
    100,
    Math.max(0, ((nowMin - DAY_START_HOUR * 60) / DAY_SPAN) * 100),
  );

  return (
    <div className="mt-4">
      <div className="relative h-2 w-full rounded-full bg-[var(--muted)]/60">
        {Array.from({ length: DAY_END_HOUR - DAY_START_HOUR + 1 }).map(
          (_, i) => (
            <span
              key={i}
              className="absolute top-1/2 h-2 w-px -translate-y-1/2 bg-[var(--border)]"
              style={{
                left: `${(i / (DAY_END_HOUR - DAY_START_HOUR)) * 100}%`,
              }}
              aria-hidden
            />
          ),
        )}
        {lessons.map((l) => {
          const { start, end } = parseRange(l.time);
          const s = Math.max(
            0,
            ((start - DAY_START_HOUR * 60) / DAY_SPAN) * 100,
          );
          const e = Math.min(
            100,
            ((end - DAY_START_HOUR * 60) / DAY_SPAN) * 100,
          );
          const live = getLessonStatus(l.time, now) === "live";
          return (
            <span
              key={l.id}
              className={cn(
                "absolute top-1/2 h-2 -translate-y-1/2 rounded-full",
                live ? "bg-[#00b533]" : "bg-[#00b533]/35",
              )}
              style={{ left: `${s}%`, width: `${Math.max(2, e - s)}%` }}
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
        <span>{DAY_START_HOUR}:00</span>
        <span>{DAY_END_HOUR}:00</span>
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
      className="inline-flex items-center gap-2 self-start rounded-xl border border-[#26ae4d]/40 bg-[#00b533]/10 px-3.5 py-2 text-xs font-semibold text-[#26ae4d] transition-colors hover:bg-[#00b533]/16 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50 sm:text-sm"
    >
      {icon}
      {label}
    </motion.button>
  );
}

/* ───────────────────────── DayCard ───────────────────────── */

import type { TFunction } from "i18next";

function DayCard({
  day,
  idx,
  reduce,
  now,
  activeDayId,
  onSelect,
  todayRef,
  t,
}: {
  day: Day;
  idx: number;
  reduce: boolean;
  now: Date;
  activeDayId: string | null;
  onSelect: () => void;
  todayRef?: React.RefObject<HTMLDivElement | null>;
  t: TFunction<"teacherSchedule">;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const inView = useInView(cardRef, { once: true, margin: "-10% 0px" });

  /* progress of day (done lessons / total) */
  const doneCount = useMemo(
    () =>
      day.lessons.filter((l) => getLessonStatus(l.time, now) === "done").length,
    [day.lessons, now],
  );
  const progressMv = useMotionValue(0);
  const progressSpring = useSpring(progressMv, { stiffness: 110, damping: 22 });
  const scaleX = useTransform(progressSpring, (v) => v);
  useEffect(() => {
    if (inView && day.lessons.length > 0) {
      progressMv.set(doneCount / day.lessons.length);
    }
  }, [inView, doneCount, day.lessons.length, progressMv]);

  /* 3D tilt */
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
    const el = cardRef.current;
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

  const fadeUp = {
    hidden: reduce
      ? { opacity: 1 }
      : { opacity: 0, y: 16, filter: "blur(6px)" },
    show: { opacity: 1, y: 0, filter: "blur(0px)", transition: SOFT_SPRING },
  };

  return (
    <motion.div
      ref={(el) => {
        (cardRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
        if (todayRef) {
          (todayRef as React.MutableRefObject<HTMLDivElement | null>).current =
            el;
        }
      }}
      layout
      variants={fadeUp}
      initial="hidden"
      animate="show"
      transition={{ ...SPRING, delay: reduce ? 0 : idx * 0.05 }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onClick={onSelect}
      style={{
        transformPerspective: 1000,
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
      }}
      className={cn(
        "group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border backdrop-blur-xl transition-colors",
        day.isToday
          ? "border-[#26ae4d]/70 bg-[var(--card)]/80 shadow-[0_0_0_1px_rgba(38,174,77,0.35),0_24px_60px_-30px_rgba(38,174,77,0.7)]"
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
                `radial-gradient(240px circle at ${x}% ${y}%, rgba(0,181,51,0.14), transparent 70%)`,
            ),
          }}
          aria-hidden
        />
      )}

      {/* header */}
      <div
        className={cn(
          "relative flex items-center justify-between px-4 py-3.5",
          day.isToday
            ? "bg-[#26ae4d] text-[#06130b]"
            : "border-b border-[var(--border)] text-[var(--foreground)]",
        )}
      >
        <h3 className="text-sm font-bold sm:text-[15px]">
          {t(`days.${day.id}`)}
        </h3>

        {day.isToday ? (
          <span className="relative inline-flex items-center gap-1.5 rounded-lg bg-[#06130b]/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#06130b]">
            <span className="relative inline-flex h-1.5 w-1.5" aria-hidden>
              <span className="absolute inset-0 rounded-full bg-[#06130b]/70" />
              {!reduce && (
                <motion.span
                  animate={{ scale: [1, 2.4, 1], opacity: [0.7, 0, 0.7] }}
                  transition={{
                    duration: 1.8,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="absolute inset-0 rounded-full bg-[#06130b]/50"
                />
              )}
            </span>
            {t("todayTag")}
          </span>
        ) : (
          <span className="text-[11px] font-medium text-[var(--muted-foreground)]">
            {t("lessonsCount", { count: day.lessons.length })}
          </span>
        )}
      </div>

      {/* lessons timeline */}
      <div className="relative flex flex-1 flex-col p-3.5 sm:p-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {day.lessons.length > 0 ? (
            <div className="relative flex flex-col gap-2.5 pl-4">
              {/* timeline line */}
              <motion.span
                className="absolute left-1 top-1 bottom-1 w-0.5 rounded-full bg-[linear-gradient(180deg,#00b533,#26ae4d)]/40"
                style={{ transformOrigin: "top" }}
                initial={reduce ? { scaleY: 1 } : { scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, ease: EASE }}
                aria-hidden
              />
              {day.lessons.map((l, i) => {
                const status = getLessonStatus(l.time, now);
                const isLive = status === "live";
                return (
                  <motion.div
                    key={l.id}
                    layout
                    initial={reduce ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -8 }}
                    transition={{
                      ...SOFT_SPRING,
                      delay: reduce ? 0 : i * 0.05,
                    }}
                    className={cn(
                      "relative flex flex-col gap-1.5 rounded-xl border p-3 transition-colors",
                      isLive
                        ? "border-[#00b533]/40 bg-[#00b533]/5"
                        : "border-[var(--border)] bg-[var(--background)]/40 hover:border-[#00b533]/35",
                    )}
                  >
                    {/* dot */}
                    <span
                      className={cn(
                        "absolute -left-[13px] top-4 flex h-2.5 w-2.5 items-center justify-center rounded-full border-2",
                        isLive
                          ? "border-[#00b533] bg-[#00b533]"
                          : status === "done"
                            ? "border-[var(--border)] bg-[var(--muted)]"
                            : "border-[#26ae4d]/40 bg-[var(--card)]",
                      )}
                      aria-hidden
                    >
                      {isLive && !reduce && (
                        <motion.span
                          className="absolute inline-flex h-full w-full rounded-full bg-[#00b533]"
                          animate={{ scale: [1, 2.2], opacity: [0.5, 0] }}
                          transition={{
                            duration: 1.6,
                            repeat: Infinity,
                            ease: "easeOut",
                          }}
                        />
                      )}
                    </span>

                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#26ae4d] tabular-nums sm:text-xs">
                        <Clock className="h-3 w-3" aria-hidden />
                        {l.time}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-[var(--muted-foreground)]">
                        <DoorOpen className="h-3 w-3" aria-hidden />
                        {t(`rooms.${l.roomKey}`)}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold leading-tight text-[var(--foreground)]">
                      {l.group}
                    </h4>

                    <p className="flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--muted-foreground)] sm:text-xs">
                      <span className="truncate">{l.stack}</span>
                      <span aria-hidden>•</span>
                      <span className="inline-flex shrink-0 items-center gap-1">
                        <Users className="h-3 w-3" aria-hidden />
                        {t("studentsCount", { count: l.students })}
                      </span>
                    </p>

                    {status === "done" && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--muted-foreground)]">
                        <CheckCircle2 className="h-3 w-3" aria-hidden />
                        {t("status.done", "Yakunlandi")}
                      </span>
                    )}
                    {isLive && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#26ae4d]">
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-[#00b533]"
                          aria-hidden
                        />
                        {t("status.live", "Hozir")}
                      </span>
                    )}
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <motion.div
              key="empty"
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-[var(--border)] py-8 text-center text-xs text-[var(--muted-foreground)]"
            >
              {t("noLessons")}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* progress line at bottom */}
      <motion.span
        className="absolute bottom-0 left-0 h-1 w-full origin-left rounded-b-2xl bg-[linear-gradient(90deg,#00b533,#26ae4d)]"
        style={{ scaleX }}
        aria-hidden
      />

      {/* active ring */}
      {activeDayId === day.id && !day.isToday && (
        <motion.span
          layoutId="schedule-active-ring"
          transition={SPRING}
          className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-[#26ae4d]/30"
          aria-hidden
        />
      )}
    </motion.div>
  );
}
