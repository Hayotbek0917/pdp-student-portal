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
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Code2,
  Coins,
  ExternalLink,
  FileCheck2,
  Link2,
  Plus,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "../../../shared/utils/cn";
import { t } from "i18next";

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

function formatMmSs(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const mm = Math.floor(total / 60);
  const ss = total % 60;
  return `${mm}:${ss.toString().padStart(2, "0")}`;
}

function parseDue(due: string): Date | null {
  // "18.12.2026 • 23:59"
  const m = due.match(/(\d{2})\.(\d{2})\.(\d{4})\s*•\s*(\d{2}):(\d{2})/);
  if (!m) return null;
  const [, dd, mm, yyyy, hh, min] = m;
  return new Date(
    parseInt(yyyy, 10),
    parseInt(mm, 10) - 1,
    parseInt(dd, 10),
    parseInt(hh, 10),
    parseInt(min, 10),
  );
}

/* ───────────────────────── data ───────────────────────── */

interface Homework {
  id: string;
  index: number;
  title: string;
  group: string;
  description: string;
  due: string;
  maxScore: number;
  submitted: number;
  total: number;
  done: boolean;
}

interface AlgoTask {
  id: string;
  title: string;
  difficulty: "Oson" | "O'rta" | "Qiyin";
  reward: number;
  solved: number;
  total: number;
  url: string;
  source: "leetcode" | "kep";
}

const HOMEWORKS: Homework[] = [
  {
    id: "hw-1",
    index: 1,
    title: "REST API auth endpointlar yaratish",
    group: "Frontend N32",
    description:
      "JWT authentication va foydalanuvchi rollari (Admin, Student, Teacher)",
    due: "18.12.2026 • 23:59",
    maxScore: 100,
    submitted: 12,
    total: 14,
    done: false,
  },
  {
    id: "hw-2",
    index: 2,
    title: "PostgreSQL indeks qo'shish va tekshirish",
    group: "Python Backend #12",
    description:
      "EXPLAIN ANALYZE yordamida so'rovlarni tahlil qilish va indekslarni sozlash",
    due: "17.12.2026 • 18:00",
    maxScore: 100,
    submitted: 14,
    total: 16,
    done: true,
  },
  {
    id: "hw-3",
    index: 3,
    title: "Docker compose bilan loyihani ishga tushirish",
    group: "Web Dasturlash #08",
    description:
      "Django, PostgreSQL va Redis containerlarini bitta tarmoqda ulash",
    due: "21.12.2026 • 23:59",
    maxScore: 100,
    submitted: 8,
    total: 12,
    done: false,
  },
];

const ALGO_TASKS: AlgoTask[] = [
  {
    id: "algo-1",
    title: "Two Sum & Hash Map optimizatsiyasi",
    difficulty: "Oson",
    reward: 50,
    solved: 13,
    total: 14,
    url: "https://leetcode.com/problems/two-sum/",
    source: "leetcode",
  },
  {
    id: "algo-2",
    title: "Massivlar va ikkilik qidiruv (Binary Search)",
    difficulty: "O'rta",
    reward: 100,
    solved: 11,
    total: 14,
    url: "https://kep.uz/practice/problems/142",
    source: "kep",
  },
  {
    id: "algo-3",
    title: "Reverse Linked List",
    difficulty: "Oson",
    reward: 50,
    solved: 12,
    total: 14,
    url: "https://leetcode.com/problems/reverse-linked-list/",
    source: "leetcode",
  },
  {
    id: "algo-4",
    title: "Eng katta umumiy bo'luvchi (GCD)",
    difficulty: "Oson",
    reward: 50,
    solved: 14,
    total: 14,
    url: "https://kep.uz/practice/problems/54",
    source: "kep",
  },
];

const HW_FILTERS = [
  { key: "all", label: "Barchasi" },
  { key: "active", label: "Faol" },
  { key: "done", label: "Bajarilgan" },
] as const;
type HwFilter = (typeof HW_FILTERS)[number]["key"];

const ALGO_FILTERS = [
  { key: "all", label: "Barchasi" },
  { key: "Oson", label: "Oson" },
  { key: "O'rta", label: "O'rta" },
  { key: "Qiyin", label: "Qiyin" },
] as const;
type AlgoFilter = (typeof ALGO_FILTERS)[number]["key"];

/* ───────────────────────── page ───────────────────────── */

const TeacherTasksPage = () => {
  const { t } = useTranslation();
  const reduce = useReducedMotion() ?? false;
  const now = useNow(15000);

  const [hwFilter, setHwFilter] = useState<HwFilter>("all");
  const [algoFilter, setAlgoFilter] = useState<AlgoFilter>("all");

  const hwList = useMemo(() => {
    return HOMEWORKS.filter((h) => {
      if (hwFilter === "active") return !h.done;
      if (hwFilter === "done") return h.done;
      return true;
    });
  }, [hwFilter]);

  const algoList = useMemo(() => {
    return ALGO_TASKS.filter((a) =>
      algoFilter === "all" ? true : a.difficulty === algoFilter,
    );
  }, [algoFilter]);

  const totalSubmitted = useMemo(
    () => HOMEWORKS.reduce((s, h) => s + h.submitted, 0),
    [],
  );
  const totalStudents = useMemo(
    () => HOMEWORKS.reduce((s, h) => s + h.total, 0),
    [],
  );
  const avgSubmitPct = useMemo(
    () =>
      totalStudents ? Math.round((totalSubmitted / totalStudents) * 100) : 0,
    [totalSubmitted, totalStudents],
  );

  /* nearest due date from open homeworks */
  const nearestDue = useMemo(() => {
    const open = HOMEWORKS.filter((h) => !h.done)
      .map((h) => parseDue(h.due))
      .filter((d): d is Date => d !== null)
      .sort((a, b) => a.getTime() - b.getTime());
    return open[0] ?? null;
  }, []);

  const countdownMs = useMemo(() => {
    if (!nearestDue) return 0;
    return Math.max(0, nearestDue.getTime() - now.getTime());
  }, [nearestDue, now]);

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

  const titleWords = t("teacher.tasks.title", "Vazifalar").split(" ");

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
                  <FileCheck2 className="h-5 w-5" aria-hidden />
                </span>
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
                  <p className="mt-1 text-xs text-[var(--muted-foreground)] sm:text-sm">
                    {t(
                      "teacher.tasks.subtitle",
                      "Uyga vazifalar va algoritmik masalalar ro'yxatini boshqarish",
                    )}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <MagneticButton
                  onClick={() => {}}
                  reduce={reduce}
                  icon={<Plus className="h-4 w-4" aria-hidden />}
                  label={t(
                    "teacher.tasks.newHomework",
                    "Yangi vazifa yaratish",
                  )}
                />
                <MagneticButton
                  onClick={() => {}}
                  reduce={reduce}
                  icon={<Plus className="h-4 w-4" aria-hidden />}
                  label={t("teacher.tasks.newAlgo", "Masala yaratish")}
                />
              </div>
            </div>

            {/* LIVE DEADLINE BAR */}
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
                    {t("teacher.tasks.nearestDeadline", "Eng yaqin muddat")}
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={`cd-${countdownMs > 0 ? "run" : "done"}`}
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="text-right"
                  >
                    <p className="text-base font-bold text-[var(--foreground)] tabular-nums sm:text-lg">
                      {nearestDue ? formatMmSs(countdownMs) : "—"}
                    </p>
                    <p className="text-[11px] text-[var(--muted-foreground)] tabular-nums">
                      {nearestDue
                        ? nearestDue.toLocaleString("uz-UZ", {
                            day: "2-digit",
                            month: "2-digit",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : t("teacher.tasks.noDeadlines", "Muddat yo'q")}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <DeadlineBar now={now} homeworks={HOMEWORKS} reduce={reduce} />
            </div>

            {/* MINI STATS */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <StatTile
                icon={<FileCheck2 className="h-4 w-4" aria-hidden />}
                label={t("teacher.tasks.stats.homeworks", "Uy vazifalari")}
                value={<AnimatedNumber value={HOMEWORKS.length} />}
              />
              <StatTile
                icon={<Sparkles className="h-4 w-4" aria-hidden />}
                label={t("teacher.tasks.stats.submitted", "Topshirilgan")}
                value={<AnimatedNumber value={totalSubmitted} />}
              />
              <StatTile
                icon={<TrendingUp className="h-4 w-4" aria-hidden />}
                label={t("teacher.tasks.stats.avgSubmit", "O'rtacha sifati")}
                value={<AnimatedNumber value={avgSubmitPct} suffix="%" />}
              />
            </div>
          </div>
        </motion.header>

        {/* ═══════════ TWO PANELS ═══════════ */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* ───────── HOMEWORKS ───────── */}
          <motion.section
            variants={fadeUp}
            className="flex flex-col rounded-3xl border border-[var(--border)] bg-[var(--card)]/70 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_-20px_rgba(0,0,0,0.7)] sm:p-5"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-xl border border-[#00b533]/30 bg-[#00b533]/10 text-[#26ae4d] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                  <FileCheck2 className="h-4 w-4" aria-hidden />
                </span>
                <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-[17px]">
                  {t("teacher.tasks.homeworkTitle", "Uyga vazifalar")}
                </h2>
              </div>
              <span className="text-[11px] font-medium text-[var(--muted-foreground)] sm:text-xs tabular-nums">
                {hwList.length} ta topshiriq
              </span>
            </div>

            <div className="mb-3 flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--background)]/40 p-1">
              {HW_FILTERS.map((f) => {
                const active = hwFilter === f.key;
                return (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setHwFilter(f.key)}
                    aria-pressed={active}
                    className={cn(
                      "relative flex-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50 sm:text-xs",
                      active
                        ? "text-[#26ae4d]"
                        : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]",
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="hw-filter-pill"
                        transition={SPRING}
                        className="absolute inset-0 rounded-lg bg-[#00b533]/12 ring-1 ring-inset ring-[#00b533]/30"
                      />
                    )}
                    <span className="relative z-10">{f.label}</span>
                  </button>
                );
              })}
            </div>

            <ul className="flex flex-col gap-2.5">
              <AnimatePresence mode="popLayout">
                {hwList.length > 0 ? (
                  hwList.map((hw, i) => (
                    <HomeworkCard
                      key={hw.id}
                      hw={hw}
                      index={i}
                      reduce={reduce}
                      now={now}
                    />
                  ))
                ) : (
                  <motion.li
                    key="empty"
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-[var(--border)] py-10 text-center"
                  >
                    <FileCheck2
                      className="h-5 w-5 text-[var(--muted-foreground)]"
                      aria-hidden
                    />
                    <p className="text-xs text-[var(--muted-foreground)]">
                      {t("teacher.tasks.emptyHomework", "Vazifa topilmadi")}
                    </p>
                  </motion.li>
                )}
              </AnimatePresence>
            </ul>
          </motion.section>

          {/* ───────── ALGO TASKS ───────── */}
          <motion.section
            variants={fadeUp}
            className="flex flex-col rounded-3xl border border-[var(--border)] bg-[var(--card)]/70 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_-20px_rgba(0,0,0,0.7)] sm:p-5"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-xl border border-indigo-400/30 bg-indigo-500/12 text-indigo-300 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                  <Code2 className="h-4 w-4" aria-hidden />
                </span>
                <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-[17px]">
                  {t(
                    "teacher.tasks.algoTitle",
                    "Masalalar (LeetCode & kep.uz)",
                  )}
                </h2>
              </div>
              <span className="text-[11px] font-medium text-[var(--muted-foreground)] sm:text-xs tabular-nums">
                {algoList.length} ta masala
              </span>
            </div>

            <div className="mb-3 flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--background)]/40 p-1">
              {ALGO_FILTERS.map((f) => {
                const active = algoFilter === f.key;
                return (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setAlgoFilter(f.key)}
                    aria-pressed={active}
                    className={cn(
                      "relative flex-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50 sm:text-xs",
                      active
                        ? "text-[#26ae4d]"
                        : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]",
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="algo-filter-pill"
                        transition={SPRING}
                        className="absolute inset-0 rounded-lg bg-[#00b533]/12 ring-1 ring-inset ring-[#00b533]/30"
                      />
                    )}
                    <span className="relative z-10">{f.label}</span>
                  </button>
                );
              })}
            </div>

            <ul className="flex flex-col gap-2">
              <AnimatePresence mode="popLayout">
                {algoList.length > 0 ? (
                  algoList.map((a, i) => (
                    <AlgoRow key={a.id} task={a} index={i} reduce={reduce} />
                  ))
                ) : (
                  <motion.li
                    key="empty"
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-[var(--border)] py-10 text-center"
                  >
                    <Code2
                      className="h-5 w-5 text-[var(--muted-foreground)]"
                      aria-hidden
                    />
                    <p className="text-xs text-[var(--muted-foreground)]">
                      {t("teacher.tasks.emptyAlgo", "Masala topilmadi")}
                    </p>
                  </motion.li>
                )}
              </AnimatePresence>
            </ul>
          </motion.section>
        </div>
      </motion.div>
    </MotionConfig>
  );
};

export default TeacherTasksPage;

/* ───────────────────────── DeadlineBar ───────────────────────── */

function DeadlineBar({
  now,
  homeworks,
  reduce,
}: {
  now: Date;
  homeworks: Homework[];
  reduce: boolean;
}) {
  /* days window: today ±3 days */
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const windowStart = new Date(today);
  windowStart.setDate(today.getDate() - 1);
  const windowEnd = new Date(today);
  windowEnd.setDate(today.getDate() + 4);
  const span = windowEnd.getTime() - windowStart.getTime();

  const pct = Math.min(
    100,
    Math.max(0, ((now.getTime() - windowStart.getTime()) / span) * 100),
  );

  return (
    <div className="mt-4">
      <div className="relative h-2 w-full rounded-full bg-[var(--muted)]/60">
        {Array.from({ length: 6 }).map((_, i) => (
          <span
            key={i}
            className="absolute top-1/2 h-2 w-px -translate-y-1/2 bg-[var(--border)]"
            style={{ left: `${(i / 5) * 100}%` }}
            aria-hidden
          />
        ))}
        {homeworks.map((h) => {
          const d = parseDue(h.due);
          if (!d) return null;
          if (
            d.getTime() < windowStart.getTime() ||
            d.getTime() > windowEnd.getTime()
          )
            return null;
          const left = ((d.getTime() - windowStart.getTime()) / span) * 100;
          return (
            <span
              key={h.id}
              className={cn(
                "absolute top-1/2 h-2 -translate-x-1/2 -translate-y-1/2 rounded-full",
                h.done ? "bg-[#26ae4d]/50" : "bg-[#00b533]",
              )}
              style={{ left: `${left}%`, width: "10px" }}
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
        <span>
          {windowStart.toLocaleDateString("uz-UZ", {
            day: "2-digit",
            month: "2-digit",
          })}
        </span>
        <span>
          {windowEnd.toLocaleDateString("uz-UZ", {
            day: "2-digit",
            month: "2-digit",
          })}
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

/* ───────────────────────── HomeworkCard ───────────────────────── */

function HomeworkCard({
  hw,
  index,
  reduce,
  now,
}: {
  hw: Homework;
  index: number;
  reduce: boolean;
  now: Date;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rxSpring = useSpring(rx, { stiffness: 200, damping: 20 });
  const rySpring = useSpring(ry, { stiffness: 200, damping: 20 });
  const rotateX = useTransform(rxSpring, (v) => `${v}deg`);
  const rotateY = useTransform(rySpring, (v) => `${v}deg`);
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);

  const handleMove = (e: React.PointerEvent<HTMLLIElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const el = ref.current;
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

  /* progress line at bottom */
  const progressMv = useMotionValue(0);
  const progressSpring = useSpring(progressMv, { stiffness: 110, damping: 22 });
  const scaleX = useTransform(progressSpring, (v) => v / 100);
  const submitPct = Math.round((hw.submitted / Math.max(1, hw.total)) * 100);
  useEffect(() => {
    progressMv.set(submitPct);
  }, [submitPct, progressMv]);

  const dueDate = parseDue(hw.due);
  const overdue = dueDate
    ? dueDate.getTime() < now.getTime() && !hw.done
    : false;
  const soon =
    dueDate && !hw.done
      ? dueDate.getTime() - now.getTime() < 24 * 3600000 && !overdue
      : false;

  const fadeUp = {
    hidden: reduce
      ? { opacity: 1 }
      : { opacity: 0, y: 12, filter: "blur(6px)" },
    show: { opacity: 1, y: 0, filter: "blur(0px)", transition: SOFT_SPRING },
  };

  return (
    <motion.li
      ref={ref}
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
        "group relative overflow-hidden rounded-xl border p-3.5 transition-colors sm:p-4",
        hw.done
          ? "border-[#26ae4d]/50 bg-[linear-gradient(90deg,rgba(0,181,51,0.14),rgba(0,181,51,0.04))]"
          : overdue
            ? "border-red-400/40 bg-red-500/[0.04]"
            : "border-[var(--border)] bg-[var(--background)]/40 hover:border-[#00b533]/35",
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

      {/* left accent for done */}
      {hw.done && (
        <motion.span
          layoutId={`hw-done-${hw.id}`}
          className="absolute left-0 top-0 h-full w-1 bg-[#26ae4d]"
          aria-hidden
        />
      )}

      <div className="relative flex items-start gap-3">
        <span
          className={cn(
            "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-colors",
            hw.done
              ? "border-[#26ae4d] bg-[#26ae4d] text-[#06130b]"
              : "border-[var(--border)] bg-[var(--background)]/60 text-transparent",
          )}
        >
          {hw.done ? (
            <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />
          ) : (
            <Circle
              className="h-3 w-3 text-[var(--muted-foreground)]/40"
              aria-hidden
            />
          )}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="text-sm font-bold leading-tight text-[var(--foreground)] sm:text-[15px]">
              {hw.index}. {hw.title}
            </h3>
            <span className="inline-flex shrink-0 items-center rounded-md border border-[var(--border)] bg-[var(--card)] px-2 py-0.5 text-[10px] font-medium text-[var(--muted-foreground)]">
              {hw.group}
            </span>
          </div>

          <p className="mt-1 text-xs text-[var(--muted-foreground)] sm:text-[13px]">
            {hw.description}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)]/60 pt-2.5 text-[11px]">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 tabular-nums",
                overdue
                  ? "text-red-400"
                  : soon
                    ? "text-amber-400"
                    : "text-[var(--muted-foreground)]",
              )}
            >
              <Clock
                className="h-3 w-3 transition-transform duration-300 group-hover:rotate-12"
                aria-hidden
              />
              {t("teacher.tasks.dueLabel", "Muddati")}: {hw.due} • Max:{" "}
              {hw.maxScore} {t("teacher.tasks.points", "ball")}
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#26ae4d] tabular-nums">
              <Users className="h-3 w-3" aria-hidden />
              <AnimatedNumber value={hw.submitted} />/{hw.total}{" "}
              {t("teacher.tasks.submittedShort", "topshirdi")}
            </span>
          </div>

          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[var(--muted)]/60">
            <motion.div
              style={{ scaleX, transformOrigin: "left" }}
              className="h-full w-full rounded-full bg-[linear-gradient(90deg,#00b533,#26ae4d)]"
              aria-hidden
            />
          </div>
        </div>
      </div>
    </motion.li>
  );
}

/* ───────────────────────── AlgoRow ───────────────────────── */

function AlgoRow({
  task,
  index,
  reduce,
}: {
  task: AlgoTask;
  index: number;
  reduce: boolean;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rxSpring = useSpring(rx, { stiffness: 200, damping: 20 });
  const rySpring = useSpring(ry, { stiffness: 200, damping: 20 });
  const rotateX = useTransform(rxSpring, (v) => `${v}deg`);
  const rotateY = useTransform(rySpring, (v) => `${v}deg`);
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);

  const handleMove = (e: React.PointerEvent<HTMLLIElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 5);
    rx.set(-(py - 0.5) * 5);
    glowX.set(px * 100);
    glowY.set(py * 100);
  };
  const handleLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  const diffTone =
    task.difficulty === "Oson"
      ? "border-[#26ae4d]/40 bg-[#00b533]/12 text-[#26ae4d]"
      : task.difficulty === "O'rta"
        ? "border-amber-400/40 bg-amber-500/12 text-amber-300"
        : "border-red-400/40 bg-red-500/12 text-red-300";

  const fadeUp = {
    hidden: reduce
      ? { opacity: 1 }
      : { opacity: 0, y: 10, filter: "blur(5px)" },
    show: { opacity: 1, y: 0, filter: "blur(0px)", transition: SOFT_SPRING },
  };

  return (
    <motion.li
      ref={ref}
      layout
      variants={fadeUp}
      initial="hidden"
      animate="show"
      exit={reduce ? undefined : { opacity: 0, y: -6 }}
      transition={{ ...SOFT_SPRING, delay: reduce ? 0 : index * 0.04 }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{
        transformPerspective: 1000,
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
      }}
      className="group relative overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--background)]/40 p-3 transition-colors hover:border-[#00b533]/35 sm:p-3.5"
    >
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

      <div className="relative flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-bold leading-tight text-[var(--foreground)] sm:text-[15px]">
            {task.title}
          </h3>
          <span
            className={cn(
              "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold",
              diffTone,
            )}
          >
            {task.difficulty}
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-semibold sm:text-xs">
          <span className="inline-flex items-center gap-1 text-amber-300 tabular-nums">
            <motion.span
              animate={reduce ? undefined : { scale: [1, 1.15, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              aria-hidden
            >
              <Coins className="h-3.5 w-3.5" />
            </motion.span>
            <AnimatedNumber value={task.reward} prefix="+" />
          </span>
          <span className="inline-flex items-center gap-1 text-[#26ae4d] tabular-nums">
            <AnimatedNumber value={task.solved} />/{task.total}{" "}
            {t("teacher.tasks.solvedShort", "yechdi")}
          </span>
        </div>
      </div>

      <a
        href={task.url}
        target="_blank"
        rel="noopener noreferrer"
        className="relative mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)]/60 px-3 py-2 text-[11px] text-[var(--muted-foreground)] transition-colors hover:border-[#00b533]/40 hover:text-[var(--foreground)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50"
      >
        <span className="inline-flex min-w-0 items-center gap-2">
          <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden />
          <span className="truncate">
            {task.url.replace(/^https?:\/\//, "")}
          </span>
        </span>
        <ExternalLink
          className="h-3.5 w-3.5 shrink-0 opacity-70 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0.5"
          aria-hidden
        />
      </a>
    </motion.li>
  );
}
