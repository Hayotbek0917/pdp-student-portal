import { useEffect, useMemo, useRef, type PointerEvent } from "react";
import {
  MotionConfig,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
  GraduationCap,
  Layers,
  MapPin,
  Plus,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useAuthStore } from "../../../shared/store/auth/useAuthStore";
import { cn } from "../../../shared/utils/cn";

const SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 30,
  mass: 0.8,
} as const;
const EASE = [0.22, 1, 0.36, 1] as const;

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.04 } },
};
const list = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};

const PANEL =
  "rounded-2xl border border-[var(--border)] bg-[var(--card)]/70 p-4 sm:p-5 " +
  "shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_-20px_rgba(0,0,0,0.7)]";
const TITLE = "text-[15px] font-semibold text-[var(--foreground)] sm:text-base";
const FOCUS =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50";

function trackPointer(e: PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty("--x", `${e.clientX - r.left}px`);
  el.style.setProperty("--y", `${e.clientY - r.top}px`);
}

function Spotlight({ color }: { color: string }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      style={{
        background: `radial-gradient(180px circle at var(--x, 20%) var(--y, 30%), ${color}, transparent 70%)`,
      }}
    />
  );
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
  const reduce = useReducedMotion();
  const inView = useInView(ref, { once: true });
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 80, damping: 20 });
  const text = useTransform(spring, (v) => `${v.toFixed(decimals)}${suffix}`);

  useEffect(() => {
    if (!inView) return;
    mv.set(value);
    if (reduce) spring.jump(value);
  }, [inView, value, mv, spring, reduce]);

  return <motion.span ref={ref}>{text}</motion.span>;
}

const TONES = {
  indigo: {
    ring: "ring-indigo-400/25",
    bg: "bg-indigo-500/12",
    fg: "text-indigo-300",
    glow: "rgba(99,102,241,0.35)",
  },
  green: {
    ring: "ring-[#00b533]/30",
    bg: "bg-[#00b533]/12",
    fg: "text-[#26ae4d]",
    glow: "rgba(0,181,51,0.4)",
  },
  amber: {
    ring: "ring-amber-400/25",
    bg: "bg-amber-500/12",
    fg: "text-amber-300",
    glow: "rgba(245,158,11,0.35)",
  },
  teal: {
    ring: "ring-teal-400/25",
    bg: "bg-teal-500/12",
    fg: "text-teal-300",
    glow: "rgba(20,184,166,0.35)",
  },
} as const;

const TODAY_LESSONS = [
  {
    id: "python-12",
    group: "Python Backend #12",
    time: "14:00 – 16:00",
    roomKey: "room",
    students: 14,
    topic: "Django ORM & QuerySet",
    accent: "green",
  },
  {
    id: "frontend-32",
    group: "Frontend N32",
    time: "16:30 – 18:30",
    roomKey: "room",
    students: 16,
    topic: "8.3 REST API",
    accent: "indigo",
  },
] as const;

const STATS = [
  {
    key: "groups",
    value: 3,
    decimals: 0,
    icon: BookOpen,
    tone: "indigo",
  },
  {
    key: "students",
    value: 42,
    decimals: 0,
    icon: Users,
    tone: "green",
  },
  {
    key: "lessons",
    value: 2,
    decimals: 0,
    icon: CalendarDays,
    tone: "amber",
  },
  {
    key: "attendance",
    value: 92.4,
    decimals: 1,
    icon: CheckCircle2,
    tone: "teal",
  },
] as const;

const WEEK_ACTIVITY = [
  ["mon", 62],
  ["tue", 78],
  ["wed", 54],
  ["thu", 88],
  ["fri", 71],
  ["sat", 40],
  ["sun", 24],
] as const;

const QUICK_ACTIONS = [
  {
    to: "/teacher/schedule",
    key: "schedule",
    icon: CalendarDays,
    tone: "green",
  },
  {
    to: "/teacher/attendance",
    key: "attendance",
    icon: CheckCircle2,
    tone: "teal",
  },
  { to: "/teacher/groups", key: "groups", icon: Layers, tone: "indigo" },
] as const;

const UPCOMING = [
  { key: "u1", time: "14:00", tagKey: "today" },
  { key: "u2", time: "16:30", tagKey: "today" },
  { key: "u3", time: "10:00", tagKey: "tomorrow" },
] as const;

const TeacherDashboardPage = () => {
  const { t } = useTranslation("teacherDashboard");
  const userName = useAuthStore((s) => s.user?.full_name) ?? "Sardorbek Alimov";
  const nextLesson = TODAY_LESSONS[0];

  const dayProgress = useMemo(() => {
    const now = new Date();
    const minutes = now.getHours() * 60 + now.getMinutes();
    const passed = TODAY_LESSONS.filter((l) => {
      const [h, m] = l.time.split("–")[1].trim().split(":").map(Number);
      return minutes >= h * 60 + m;
    }).length;
    return passed / TODAY_LESSONS.length;
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="mx-auto flex w-full max-w-[1560px] flex-col gap-5 px-4 pb-12 pt-2 sm:gap-6 sm:px-6 lg:px-8"
      >
        {/* HERO */}
        <motion.section
          variants={fadeUp}
          className="relative overflow-hidden rounded-2xl border border-[#00b533]/25 bg-[linear-gradient(120deg,rgba(0,181,51,0.16)_0%,rgba(0,181,51,0.05)_45%,rgba(15,23,42,0.0)_100%)] px-5 py-5 sm:px-7 sm:py-6"
        >
          <motion.div
            aria-hidden
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(0,181,51,0.24),transparent_70%)]"
            animate={{ scale: [1, 1.15, 1], opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(38,174,77,0.14),transparent_70%)]"
          />

          <div className="relative z-10 grid gap-5 lg:grid-cols-[1.6fr_1fr] lg:items-center">
            <div className="flex flex-col gap-3">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#00b533]/35 bg-[#00b533]/12 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-[#26ae4d]">
                <Sparkles className="h-3 w-3" />
                {t("welcomeBadge")}
              </span>
              <h1 className="text-2xl font-bold leading-tight tracking-tight text-[var(--foreground)] sm:text-3xl lg:text-[36px]">
                {t("greeting")},{" "}
                <span className="text-[#26ae4d]">{userName}</span>!
              </h1>
              <p className="max-w-2xl text-sm text-[var(--muted-foreground)] sm:text-[15px]">
                {t("subtitleBefore")}{" "}
                <span className="font-semibold text-[#26ae4d]">
                  {TODAY_LESSONS.length}
                </span>{" "}
                {t("subtitleAfter")}
              </p>
              <div className="mt-1 flex items-center gap-3">
                <div className="h-1.5 w-full max-w-[320px] overflow-hidden rounded-full bg-white/8">
                  <motion.div
                    className="h-full origin-left rounded-full bg-[linear-gradient(90deg,#00b533,#26ae4d)]"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: dayProgress }}
                    transition={{ duration: 1, delay: 0.3, ease: EASE }}
                  />
                </div>
                <span className="text-[11px] font-medium tabular-nums text-[var(--muted-foreground)]">
                  {t("dayProgress", { percent: Math.round(dayProgress * 100) })}
                </span>
              </div>
            </div>

            <motion.div
              whileHover={{ y: -3 }}
              transition={SPRING}
              className="rounded-xl border border-[var(--border)] bg-[var(--card)]/60 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_10px_30px_-20px_rgba(0,0,0,0.7)]"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                  {t("nextLesson")}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#00b533]/12 px-2 py-0.5 text-[10px] font-semibold text-[#26ae4d]">
                  <Clock className="h-3 w-3" />
                  {nextLesson.time}
                </span>
              </div>
              <div className="text-sm font-semibold text-[var(--foreground)]">
                {nextLesson.group}
              </div>
              <div className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                {nextLesson.topic}
              </div>
              <Link
                to={`/teacher/attendance/${nextLesson.id}`}
                className={cn(
                  "group mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#00b533] px-3 py-2 text-xs font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-[#00992b] active:scale-[0.98]",
                  FOCUS,
                )}
              >
                {t("takeAttendance")}
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </motion.div>
          </div>
        </motion.section>

        {/* STATS */}
        <motion.section
          variants={list}
          className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
        >
          {STATS.map((s, i) => {
            const tone = TONES[s.tone];
            const Icon = s.icon;
            return (
              <motion.div key={s.key} variants={fadeUp}>
                <motion.div
                  onPointerMove={trackPointer}
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.98 }}
                  transition={SPRING}
                  className="group relative flex h-full items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)]/70 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_8px_24px_-16px_rgba(0,0,0,0.6)]"
                >
                  <Spotlight color={tone.glow} />
                  <span
                    className={cn(
                      "relative grid h-11 w-11 shrink-0 place-items-center rounded-xl ring-1 ring-inset transition-transform duration-300 group-hover:scale-110",
                      tone.bg,
                      tone.ring,
                    )}
                  >
                    <Icon className={cn("h-5 w-5", tone.fg)} />
                  </span>
                  <div className="relative min-w-0">
                    <div className="truncate text-[11px] font-medium tracking-wide text-[var(--muted-foreground)]">
                      {t(`stats.${s.key}`)}
                    </div>
                    <div className="mt-0.5 text-xl font-bold leading-none tabular-nums text-[var(--foreground)] sm:text-2xl">
                      <AnimatedNumber
                        value={s.value}
                        suffix={t(`statsSuffix.${s.key}`)}
                        decimals={s.decimals}
                      />
                    </div>
                  </div>
                  <span
                    aria-hidden
                    className="absolute right-3 top-3 text-[10px] font-semibold text-white/10"
                  >
                    0{i + 1}
                  </span>
                </motion.div>
              </motion.div>
            );
          })}
        </motion.section>

        {/* MAIN GRID */}
        <div className="grid gap-5 lg:grid-cols-[1.7fr_1fr]">
          <motion.div variants={fadeUp} className="flex flex-col gap-5">
            <section className={PANEL}>
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <span className="relative mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#00b533] shadow-[0_0_8px_#00b533]">
                    <motion.span
                      aria-hidden
                      className="absolute inset-0 rounded-full bg-[#00b533]"
                      animate={{ scale: [1, 2.6], opacity: [0.6, 0] }}
                      transition={{
                        duration: 1.8,
                        repeat: Infinity,
                        ease: "easeOut",
                      }}
                    />
                  </span>
                  <div>
                    <h2 className={TITLE}>{t("scheduleTitle")}</h2>
                    <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                      {t("scheduleSubtitle")}
                    </p>
                  </div>
                </div>
                <Link
                  to="/teacher/schedule"
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#26ae4d] transition-colors hover:bg-[#00b533]/10",
                    FOCUS,
                  )}
                >
                  {t("viewAll")}
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <motion.ul variants={list} className="flex flex-col gap-2.5">
                {TODAY_LESSONS.map((lesson) => {
                  const tone = TONES[lesson.accent];
                  return (
                    <motion.li key={lesson.id} variants={fadeUp}>
                      <motion.div
                        onPointerMove={trackPointer}
                        whileHover={{ x: 4 }}
                        transition={SPRING}
                        className="group relative flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--background)]/40 p-3 transition-colors duration-300 hover:border-[#00b533]/35 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-3.5"
                      >
                        <Spotlight color="rgba(0,181,51,0.10)" />
                        <div className="relative flex min-w-0 items-start gap-3 sm:items-center">
                          <span
                            className={cn(
                              "inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold tabular-nums sm:text-xs",
                              tone.bg,
                              tone.ring,
                              tone.fg,
                            )}
                          >
                            <Clock className="h-3 w-3" />
                            {lesson.time}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="truncate text-sm font-semibold text-[var(--foreground)]">
                                {lesson.group}
                              </span>
                              <span className="inline-flex items-center rounded-full border border-[#00b533]/30 bg-[#00b533]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#26ae4d]">
                                {t("today")}
                              </span>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[var(--muted-foreground)] sm:text-xs">
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {t(lesson.roomKey)}
                              </span>
                              <span aria-hidden>•</span>
                              <span className="inline-flex items-center gap-1">
                                <Users className="h-3 w-3" />
                                {t("students", { count: lesson.students })}
                              </span>
                              <span aria-hidden>•</span>
                              <span className="inline-flex items-center gap-1">
                                <GraduationCap className="h-3 w-3" />
                                {lesson.topic}
                              </span>
                            </div>
                          </div>
                        </div>
                        <Link
                          to={`/teacher/attendance/${lesson.id}`}
                          className={cn(
                            "relative inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] transition-[color,background-color,border-color,transform] duration-200 hover:border-[#00b533]/40 hover:bg-[#00b533]/10 hover:text-[#26ae4d] active:scale-[0.97]",
                            FOCUS,
                          )}
                        >
                          {t("takeAttendance")}
                        </Link>
                      </motion.div>
                    </motion.li>
                  );
                })}
              </motion.ul>
            </section>

            <section className={PANEL}>
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <TrendingUp className="h-4 w-4 text-[#26ae4d]" />
                  <h2 className={TITLE}>{t("weeklyActivity")}</h2>
                </div>
                <span className="text-[11px] font-medium text-[var(--muted-foreground)]">
                  {t("average", { percent: 60 })}
                </span>
              </div>
              <div className="flex h-36 gap-2 sm:gap-3">
                {WEEK_ACTIVITY.map(([dayKey, value], i) => (
                  <div
                    key={dayKey}
                    className="group flex flex-1 flex-col items-center gap-1.5"
                  >
                    <span className="text-[10px] font-semibold tabular-nums text-[#26ae4d] opacity-0 transition-opacity group-hover:opacity-100">
                      {value}%
                    </span>
                    <div className="flex w-full flex-1 items-end">
                      <motion.div
                        initial={{ scaleY: 0 }}
                        whileInView={{ scaleY: 1 }}
                        viewport={{ once: true }}
                        transition={{
                          duration: 0.7,
                          delay: i * 0.06,
                          ease: EASE,
                        }}
                        style={{ height: `${value}%`, originY: 1 }}
                        className="w-full rounded-t-md bg-[linear-gradient(180deg,#00b533,#26ae4d)] opacity-80 transition-opacity group-hover:opacity-100"
                      />
                    </div>
                    <span className="text-[10px] font-medium text-[var(--muted-foreground)]">
                      {t(`weekdays.${dayKey}`)}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </motion.div>

          <motion.div variants={fadeUp} className="flex flex-col gap-5">
            <section className={PANEL}>
              <div className="mb-3 flex items-center gap-2.5">
                <Plus className="h-4 w-4 text-[#26ae4d]" />
                <h2 className={TITLE}>{t("quickActions")}</h2>
              </div>
              <motion.div variants={list} className="flex flex-col gap-2">
                {QUICK_ACTIONS.map((a) => {
                  const tone = TONES[a.tone];
                  const Icon = a.icon;
                  return (
                    <motion.div
                      key={a.to}
                      variants={fadeUp}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Link
                        to={a.to}
                        className={cn(
                          "group flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--background)]/40 px-3 py-2.5 transition-colors duration-300 hover:border-[#00b533]/35 hover:bg-[#00b533]/8",
                          FOCUS,
                        )}
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            className={cn(
                              "grid h-8 w-8 place-items-center rounded-lg ring-1 ring-inset transition-transform duration-300 group-hover:scale-110",
                              tone.bg,
                              tone.ring,
                            )}
                          >
                            <Icon className={cn("h-4 w-4", tone.fg)} />
                          </span>
                          <span className="text-xs font-semibold text-[var(--foreground)] sm:text-sm">
                            {t(`actions.${a.key}`)}
                          </span>
                        </span>
                        <ChevronRight className="h-4 w-4 text-[var(--muted-foreground)] transition-transform duration-300 group-hover:translate-x-1" />
                      </Link>
                    </motion.div>
                  );
                })}
              </motion.div>
            </section>

            <section className={PANEL}>
              <div className="mb-3 flex items-center gap-2.5">
                <CalendarDays className="h-4 w-4 text-[#26ae4d]" />
                <h2 className={TITLE}>{t("upcoming")}</h2>
              </div>
              <motion.ul variants={list} className="flex flex-col gap-2">
                {UPCOMING.map((u) => (
                  <motion.li
                    key={u.key}
                    variants={fadeUp}
                    className="flex items-start gap-3 rounded-xl border border-transparent px-2 py-2 transition-colors hover:border-[var(--border)] hover:bg-[var(--background)]/40"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#00b533]" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-semibold text-[var(--foreground)] sm:text-sm">
                        {t(`upcomingItems.${u.key}`)}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[var(--muted-foreground)]">
                        {u.time} • {t(u.tagKey)}
                      </div>
                    </div>
                  </motion.li>
                ))}
              </motion.ul>
            </section>
          </motion.div>
        </div>
      </motion.div>
    </MotionConfig>
  );
};

export default TeacherDashboardPage;
