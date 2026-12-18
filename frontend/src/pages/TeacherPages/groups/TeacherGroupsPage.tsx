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
  useVelocity,
} from "motion/react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  DoorOpen,
  FileText,
  GraduationCap,
  Search,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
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

function useNow(intervalMs = 15000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

/* ───────────────────────── data ───────────────────────── */

interface Group {
  id: string;
  title: string;
  stack: string;
  room: string;
  days: string;
  time: string;
  startMin: number;
  endMin: number;
  students: number;
  progress: number;
  status: "active" | "finished";
}

const GROUPS: Group[] = [
  {
    id: "python-12",
    title: "Python Backend #12",
    stack: "Python & Django",
    room: "304-xona (IT Lab)",
    days: "Seshanba, Payshanba, Shanba",
    time: "14:00 – 16:00",
    startMin: 14 * 60,
    endMin: 16 * 60,
    students: 14,
    progress: 68,
    status: "active",
  },
  {
    id: "web-08",
    title: "Web Dasturlash #08",
    stack: "Frontend React & Tailwind",
    room: "201-xona",
    days: "Seshanba, Payshanba, Shanba",
    time: "16:30 – 18:30",
    startMin: 16 * 60 + 30,
    endMin: 18 * 60 + 30,
    students: 16,
    progress: 45,
    status: "active",
  },
  {
    id: "frontend-32",
    title: "Frontend N32",
    stack: "JavaScript & TypeScript",
    room: "105-xona",
    days: "Dushanba, Chorshanba, Juma",
    time: "10:00 – 12:00",
    startMin: 10 * 60,
    endMin: 12 * 60,
    students: 12,
    progress: 82,
    status: "active",
  },
];

const FILTERS = [
  { key: "all", label: "Barchasi" },
  { key: "active", label: "Faol" },
  { key: "finished", label: "Yakunlangan" },
] as const;

type FilterKey = (typeof FILTERS)[number]["key"];

type LiveStatus = "upcoming" | "live" | "done";

function getLiveStatus(g: Group, now: Date): LiveStatus {
  const m = now.getHours() * 60 + now.getMinutes();
  if (m < g.startMin) return "upcoming";
  if (m >= g.startMin && m < g.endMin) return "live";
  return "done";
}

function formatMmSs(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const mm = Math.floor(total / 60);
  const ss = total % 60;
  return `${mm}:${ss.toString().padStart(2, "0")}`;
}

/* ───────────────────────── page ───────────────────────── */

const TeacherGroupsPage = () => {
  const { t } = useTranslation();
  const reduce = useReducedMotion() ?? false;
  const now = useNow(15000);

  const [filter, setFilter] = useState<FilterKey>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GROUPS.filter((g) => {
      if (filter !== "all" && g.status !== filter) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.stack.toLowerCase().includes(q) ||
        g.room.toLowerCase().includes(q)
      );
    });
  }, [filter, query]);

  const dateLabel = useMemo(() => {
    return new Intl.DateTimeFormat("uz-UZ", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(now);
  }, [now]);

  const totalStudents = useMemo(
    () => GROUPS.reduce((s, g) => s + g.students, 0),
    [],
  );
  const avgProgress = useMemo(
    () =>
      GROUPS.length
        ? Math.round(GROUPS.reduce((s, g) => s + g.progress, 0) / GROUPS.length)
        : 0,
    [],
  );

  const liveGroup = useMemo(() => {
    return GROUPS.find((g) => getLiveStatus(g, now) === "live") ?? null;
  }, [now]);

  const nextGroup = useMemo(() => {
    const m = now.getHours() * 60 + now.getMinutes();
    return (
      GROUPS.filter((g) => g.startMin > m).sort(
        (a, b) => a.startMin - b.startMin,
      )[0] ?? null
    );
  }, [now]);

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
        staggerChildren: reduce ? 0 : 0.08,
        delayChildren: reduce ? 0 : 0.05,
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

  const titleWords = t("teacher.groups.title", "Mening guruhlarim").split(" ");

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        style={{ scaleX: scrollScale, transformOrigin: "left" }}
        className="fixed left-0 right-0 top-0 z-50 h-0.5 bg-[linear-gradient(90deg,#00b533,#26ae4d)]"
        aria-hidden
      />

      <div className="relative mx-auto flex w-full max-w-[1560px] flex-col gap-5 px-4 pb-16 pt-4 sm:gap-6 sm:px-6 lg:px-8">
        {/* ═══════════ HERO ═══════════ */}
        <section className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--card)]/70 p-5 sm:p-7 lg:p-9 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_20px_60px_-30px_rgba(0,0,0,0.8)]">
          {/* drifting blobs */}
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
          {/* grid */}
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

          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="relative flex flex-col gap-5"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="min-w-0">
                <motion.h1
                  variants={fadeUp}
                  className="text-2xl font-bold leading-tight tracking-tight text-[var(--foreground)] sm:text-3xl lg:text-[38px]"
                >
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
                </motion.h1>
                <motion.p
                  variants={fadeUp}
                  className="mt-1.5 text-xs text-[var(--muted-foreground)] sm:text-sm"
                >
                  {dateLabel}
                </motion.p>
              </div>

              <motion.span
                variants={fadeUp}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#00b533]/30 bg-[#00b533]/10 px-3 py-1 text-[11px] font-semibold text-[#26ae4d]"
              >
                <GraduationCap className="h-3.5 w-3.5" aria-hidden />
                {t("teacher.groups.activeCount", "{{count}} ta faol guruh", {
                  count: filtered.length,
                })}
              </motion.span>
            </div>

            {/* LIVE DAY BAR */}
            <motion.div
              variants={fadeUp}
              className="relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--background)]/50 p-4 sm:p-5"
            >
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
                    {t("teacher.groups.liveNow", "Hozir")}
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  {liveGroup ? (
                    <motion.div
                      key={`live-${liveGroup.id}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={SPRING}
                      className="text-right"
                    >
                      <p className="text-sm font-bold text-[var(--foreground)] sm:text-base">
                        {liveGroup.title}
                      </p>
                      <p className="text-[11px] text-[var(--muted-foreground)] tabular-nums">
                        {liveGroup.room} · {liveGroup.time}
                      </p>
                    </motion.div>
                  ) : nextGroup ? (
                    <motion.div
                      key={`next-${nextGroup.id}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={SPRING}
                      className="text-right"
                    >
                      <p className="text-sm font-bold text-[var(--foreground)] sm:text-base">
                        {nextGroup.title}
                      </p>
                      <p className="text-[11px] text-[var(--muted-foreground)] tabular-nums">
                        {t("teacher.groups.startsIn", "Boshlanishiga")}{" "}
                        {formatMmSs(
                          nextGroup.startMin * 60000 -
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
                      {t(
                        "teacher.groups.noMoreToday",
                        "Bugun boshqa dars yo'q",
                      )}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* day timeline */}
              <DayBar now={now} groups={GROUPS} reduce={reduce} />
            </motion.div>

            {/* MINI STATS */}
            <motion.div
              variants={fadeUp}
              className="grid grid-cols-1 gap-3 sm:grid-cols-3"
            >
              <StatTile
                icon={<GraduationCap className="h-4 w-4" aria-hidden />}
                label={t("teacher.groups.stats.groups", "Guruhlar")}
                value={<AnimatedNumber value={GROUPS.length} />}
              />
              <StatTile
                icon={<Users className="h-4 w-4" aria-hidden />}
                label={t("teacher.groups.stats.students", "O'quvchilar")}
                value={<AnimatedNumber value={totalStudents} />}
              />
              <StatTile
                icon={<TrendingUp className="h-4 w-4" aria-hidden />}
                label={t(
                  "teacher.groups.stats.avgProgress",
                  "O'rtacha progress",
                )}
                value={<AnimatedNumber value={avgProgress} suffix="%" />}
              />
            </motion.div>
          </motion.div>
        </section>

        {/* ═══════════ OUTER PANEL ═══════════ */}
        <motion.section
          variants={fadeUp}
          initial="hidden"
          animate="show"
          className="rounded-3xl border border-[var(--border)] bg-[var(--card)]/70 p-4 sm:p-5 lg:p-6 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_-20px_rgba(0,0,0,0.7)]"
        >
          <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-[17px]">
                {t(
                  "teacher.groups.panelTitle",
                  "Biriktirilgan o'quv guruhlari",
                )}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--muted-foreground)] sm:text-sm">
                {t(
                  "teacher.groups.panelSubtitle",
                  "Siz dars berayotgan barcha faol guruhlar ro'yxati",
                )}
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
              <div className="flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--background)]/40 p-1">
                {FILTERS.map((f) => {
                  const active = filter === f.key;
                  return (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => setFilter(f.key)}
                      aria-pressed={active}
                      className={cn(
                        "relative rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50",
                        active
                          ? "text-[#26ae4d]"
                          : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]",
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="groups-filter-pill"
                          transition={SPRING}
                          className="absolute inset-0 rounded-lg bg-[#00b533]/12 ring-1 ring-inset ring-[#00b533]/30"
                        />
                      )}
                      <span className="relative z-10">{f.label}</span>
                    </button>
                  );
                })}
              </div>

              <label className="relative flex items-center">
                <Search
                  className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--muted-foreground)]"
                  aria-hidden
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t("teacher.groups.search", "Qidirish...")}
                  aria-label={t("teacher.groups.search", "Qidirish")}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)]/40 py-2 pl-9 pr-3 text-xs outline-none transition-colors focus:border-[#00b533] focus:ring-2 focus:ring-[#00b533]/20 placeholder:text-[var(--muted-foreground)] sm:w-56 sm:text-sm"
                />
              </label>
            </div>
          </div>

          <AnimatePresence mode="popLayout">
            {filtered.length > 0 ? (
              <motion.ul
                layout
                className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
              >
                {filtered.map((g, i) => (
                  <GroupCard
                    key={g.id}
                    group={g}
                    index={i}
                    reduce={reduce}
                    now={now}
                  />
                ))}
              </motion.ul>
            ) : (
              <motion.div
                key="empty"
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0 }}
                transition={SOFT_SPRING}
                className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--border)] py-14 text-center"
              >
                <Search
                  className="h-6 w-6 text-[var(--muted-foreground)]"
                  aria-hidden
                />
                <p className="text-sm font-semibold text-[var(--foreground)]">
                  {t("teacher.groups.emptyTitle", "Guruh topilmadi")}
                </p>
                <p className="text-xs text-[var(--muted-foreground)]">
                  {t(
                    "teacher.groups.emptyHint",
                    "Qidiruv yoki filtrni o'zgartirib ko'ring",
                  )}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.section>

        {/* ═══════════ TODAY TIMELINE ═══════════ */}
        <motion.section
          variants={fadeUp}
          initial="hidden"
          animate="show"
          className="rounded-3xl border border-[var(--border)] bg-[var(--card)]/70 p-4 sm:p-5 lg:p-6 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_-20px_rgba(0,0,0,0.7)]"
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-[17px]">
              {t("teacher.groups.scheduleTitle", "Bugungi jadval")}
            </h2>
            <span className="text-[11px] text-[var(--muted-foreground)] tabular-nums">
              {now.toLocaleTimeString("uz-UZ", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>

          <TodayTimeline now={now} groups={GROUPS} reduce={reduce} />
        </motion.section>
      </div>
    </MotionConfig>
  );
};

export default TeacherGroupsPage;

/* ───────────────────────── DayBar ───────────────────────── */

function DayBar({
  now,
  groups,
  reduce,
}: {
  now: Date;
  groups: Group[];
  reduce: boolean;
}) {
  const startHour = 8;
  const endHour = 20;
  const span = (endHour - startHour) * 60;
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const pct = Math.min(
    100,
    Math.max(0, ((nowMin - startHour * 60) / span) * 100),
  );

  return (
    <div className="mt-4">
      <div className="relative h-2 w-full rounded-full bg-[var(--muted)]/60">
        {/* hour ticks */}
        {Array.from({ length: endHour - startHour + 1 }).map((_, i) => (
          <span
            key={i}
            className="absolute top-1/2 h-2 w-px -translate-y-1/2 bg-[var(--border)]"
            style={{ left: `${(i / (endHour - startHour)) * 100}%` }}
            aria-hidden
          />
        ))}
        {/* group ranges */}
        {groups.map((g) => {
          const s = Math.max(0, ((g.startMin - startHour * 60) / span) * 100);
          const e = Math.min(100, ((g.endMin - startHour * 60) / span) * 100);
          return (
            <span
              key={g.id}
              className="absolute top-1/2 h-2 -translate-y-1/2 rounded-full bg-[#00b533]/35"
              style={{ left: `${s}%`, width: `${e - s}%` }}
              aria-hidden
            />
          );
        })}
        {/* now marker */}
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

/* ───────────────────────── TodayTimeline ───────────────────────── */

function TodayTimeline({
  now,
  groups,
  reduce,
}: {
  now: Date;
  groups: Group[];
  reduce: boolean;
}) {
  const { t } = useTranslation();
  const sorted = useMemo(
    () => [...groups].sort((a, b) => a.startMin - b.startMin),
    [groups],
  );

  return (
    <div className="relative pl-6">
      {/* vertical line */}
      <motion.span
        className="absolute left-2 top-1 bottom-1 w-0.5 rounded-full bg-[linear-gradient(180deg,#00b533,#26ae4d)]/40"
        style={{ transformOrigin: "top" }}
        initial={reduce ? { scaleY: 1 } : { scaleY: 0 }}
        whileInView={{ scaleY: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: EASE }}
        aria-hidden
      />

      <ul className="flex flex-col gap-4">
        {sorted.map((g, i) => {
          const status = getLiveStatus(g, now);
          const isLive = status === "live";
          const isDone = status === "done";
          return (
            <motion.li
              key={g.id}
              initial={reduce ? false : { opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.5, ease: EASE }}
              className="relative"
            >
              {/* dot */}
              <span
                className={cn(
                  "absolute -left-[18px] top-1.5 flex h-3 w-3 items-center justify-center rounded-full border-2",
                  isLive
                    ? "border-[#00b533] bg-[#00b533]"
                    : isDone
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

              <div
                className={cn(
                  "rounded-xl border p-3 transition-colors",
                  isLive
                    ? "border-[#00b533]/40 bg-[#00b533]/5"
                    : "border-[var(--border)] bg-[var(--background)]/40",
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[var(--foreground)]">
                    {g.title}
                  </p>
                  <StatusBadge status={status} />
                </div>
                <p className="mt-1 text-[11px] text-[var(--muted-foreground)] tabular-nums">
                  {g.time} · {g.room}
                </p>
              </div>
            </motion.li>
          );
        })}
      </ul>

      {sorted.length === 0 && (
        <p className="py-6 text-center text-xs text-[var(--muted-foreground)]">
          {t("teacher.groups.noSchedule", "Bugun dars yo'q")}
        </p>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: LiveStatus }) {
  const { t } = useTranslation();
  const map: Record<LiveStatus, { label: string; cls: string }> = {
    upcoming: {
      label: t("teacher.groups.status.upcoming", "Kutilmoqda"),
      cls: "border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)]",
    },
    live: {
      label: t("teacher.groups.status.live", "Hozir"),
      cls: "border-[#00b533]/40 bg-[#00b533]/15 text-[#26ae4d]",
    },
    done: {
      label: t("teacher.groups.status.done", "Yakunlandi"),
      cls: "border-[var(--border)] bg-[var(--muted)]/40 text-[var(--muted-foreground)]",
    },
  };
  const { label, cls } = map[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold",
        cls,
      )}
    >
      {status === "live" && (
        <span className="h-1.5 w-1.5 rounded-full bg-[#00b533]" aria-hidden />
      )}
      {label}
    </span>
  );
}

/* ───────────────────────── GroupCard ───────────────────────── */

function GroupCard({
  group,
  index,
  reduce,
  now,
}: {
  group: Group;
  index: number;
  reduce: boolean;
  now: Date;
}) {
  const { t } = useTranslation();
  const cardRef = useRef<HTMLLIElement>(null);
  const inView = useInView(cardRef, { once: true, margin: "-10% 0px" });

  const progressMv = useMotionValue(0);
  const progressSpring = useSpring(progressMv, { stiffness: 110, damping: 22 });
  const scaleX = useTransform(progressSpring, (v) => v / 100);

  useEffect(() => {
    if (inView) progressMv.set(group.progress);
  }, [inView, group.progress, progressMv]);

  /* 3D tilt */
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rxSpring = useSpring(rx, { stiffness: 200, damping: 20 });
  const rySpring = useSpring(ry, { stiffness: 200, damping: 20 });
  const rotateX = useTransform(rxSpring, (v) => `${v}deg`);
  const rotateY = useTransform(rySpring, (v) => `${v}deg`);

  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);

  const handleMove = (e: React.PointerEvent<HTMLLIElement>) => {
    if (reduce) return;
    if (e.pointerType === "touch") return;
    const el = cardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 10);
    rx.set(-(py - 0.5) * 10);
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
      const dur = 1100;
      const tick = (t: number) => {
        const p = Math.min(1, (t - start) / dur);
        shineX.set(-120 + p * 240);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const loop = () => {
      run();
      timeout = setTimeout(loop, 5000 + Math.random() * 2000);
    };
    timeout = setTimeout(loop, 2500);
    return () => clearTimeout(timeout);
  }, [reduce, shineX]);

  const status = getLiveStatus(group, now);
  const isLive = status === "live";

  const fadeUp = {
    hidden: reduce
      ? { opacity: 1 }
      : { opacity: 0, y: 16, filter: "blur(6px)" },
    show: { opacity: 1, y: 0, filter: "blur(0px)", transition: SOFT_SPRING },
  };

  return (
    <motion.li
      ref={cardRef}
      layout
      variants={fadeUp}
      initial="hidden"
      animate="show"
      transition={{ ...SPRING, delay: reduce ? 0 : index * 0.05 }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{
        transformPerspective: 1000,
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
      }}
      className="group relative flex flex-col gap-4 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--background)]/40 p-4 sm:p-5 transition-colors hover:border-[#00b533]/35"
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

      {/* shine sweep */}
      {!reduce && (
        <motion.span
          className="pointer-events-none absolute inset-y-0 w-16 -skew-x-12 bg-white/5"
          style={{ x: shineX }}
          aria-hidden
        />
      )}

      {/* progress line at bottom */}
      <motion.span
        className="absolute bottom-0 left-0 h-1 w-full origin-left rounded-b-2xl bg-[linear-gradient(90deg,#00b533,#26ae4d)]"
        style={{ scaleX }}
        aria-hidden
      />

      {/* top row */}
      <div className="relative flex items-start justify-between gap-2">
        <span className="inline-flex items-center rounded-lg border border-[#00b533]/30 bg-[#00b533]/10 px-2 py-1 text-[11px] font-semibold text-[#26ae4d]">
          {group.stack}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2 py-1 text-[11px] font-medium text-[var(--muted-foreground)]">
          <DoorOpen className="h-3 w-3" aria-hidden />
          {group.room}
        </span>
      </div>

      {/* title */}
      <h3 className="relative text-lg font-bold leading-tight tracking-tight text-[var(--foreground)] sm:text-xl">
        {group.title}
      </h3>

      {/* meta */}
      <ul className="relative flex flex-col gap-1.5 text-xs text-[var(--muted-foreground)] sm:text-[13px]">
        <li className="flex items-center gap-2">
          <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden />
          <span className="truncate">{group.days}</span>
        </li>
        <li className="flex items-center gap-2">
          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden />
          <span className="tabular-nums">{group.time}</span>
        </li>
        <li className="flex items-center gap-2">
          <Users className="h-3.5 w-3.5 shrink-0" aria-hidden />
          <span>
            {t("teacher.groups.studentsCount", "Jami o'quvchilar:")}{" "}
            <span className="font-semibold text-[var(--foreground)] tabular-nums">
              {group.students}
            </span>
          </span>
        </li>
      </ul>

      {/* progress block */}
      <div className="relative flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[var(--muted-foreground)]">
            {t("teacher.groups.curriculum", "O'quv dasturi")}
          </span>
          <span className="font-semibold text-[var(--foreground)] tabular-nums">
            <AnimatedNumber value={group.progress} suffix="%" />
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--muted)]/60">
          <motion.div
            style={{ scaleX, transformOrigin: "left" }}
            className="h-full w-full rounded-full bg-[linear-gradient(90deg,#00b533,#26ae4d)]"
          />
        </div>
      </div>

      <div className="relative h-px w-full bg-[var(--border)]" />

      {/* actions */}
      <div className="relative flex items-center gap-2">
        <motion.div
          whileTap={reduce ? undefined : { scale: 0.97 }}
          className="flex-1"
        >
          <Link
            to={`/teacher/attendance/${group.id}`}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#00b533] px-3 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#00992b] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden />
            {t("teacher.groups.actions.attendance", "Davomat")}
          </Link>
        </motion.div>
        <motion.div
          whileTap={reduce ? undefined : { scale: 0.97 }}
          className="flex-1"
        >
          <Link
            to={`/teacher/groups/${group.id}/tasks`}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2.5 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[#00b533]/40 hover:bg-[#00b533]/10 hover:text-[#26ae4d] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50"
          >
            <FileText className="h-4 w-4" aria-hidden />
            {t("teacher.groups.actions.tasks", "Vazifalar")}
          </Link>
        </motion.div>
      </div>

      {/* live pulse badge */}
      {isLive && (
        <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-[#00b533]/15 px-2 py-0.5 text-[10px] font-semibold text-[#26ae4d]">
          <span className="relative flex h-1.5 w-1.5" aria-hidden>
            {!reduce && (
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
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#00b533]" />
          </span>
          {t("teacher.groups.status.live", "Hozir")}
        </span>
      )}
    </motion.li>
  );
}
