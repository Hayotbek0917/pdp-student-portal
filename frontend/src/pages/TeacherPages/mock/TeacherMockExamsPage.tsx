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
  CircleHelp,
  Clock,
  Code2,
  HelpCircle,
  ListChecks,
  Play,
  Plus,
  Sparkles,
  Terminal,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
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
}: {
  value: number;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 80, damping: 20 });
  const text = useTransform(spring, (v) => `${Math.round(Number(v))}${suffix}`);
  useEffect(() => {
    if (inView) mv.set(value);
  }, [inView, value, mv]);
  return (
    <motion.span ref={ref} className="tabular-nums">
      {text}
    </motion.span>
  );
}

/* exam timeline window (demo) — 10:00 to 18:00 */
const EXAM_START_HOUR = 10;
const EXAM_END_HOUR = 18;
const EXAM_SPAN = (EXAM_END_HOUR - EXAM_START_HOUR) * 60;

type ModuleStatus = "upcoming" | "live" | "done";

function getModuleStatus(nowMin: number): ModuleStatus {
  const start = EXAM_START_HOUR * 60;
  const end = EXAM_END_HOUR * 60;
  if (nowMin < start) return "upcoming";
  if (nowMin < end) return "live";
  return "done";
}

/* ───────────────────────── data ───────────────────────── */

interface ExamModule {
  id: string;
  index: string;
  code?: string;
  questionsCount?: number;
}

const MODULES: ExamModule[] = [
  {
    id: "m1",
    index: "01",
    questionsCount: 3,
    code: `email
role (ADMIN, AUTHOR, READER)

📝 Post
title
content
author (FK → User)
category (FK → Category)
tags (ManyToMany → Tag)
is_published
views_count
created_at`,
  },
  {
    id: "m2",
    index: "02",
    questionsCount: 2,
    code: `POST /api/auth/login/  -> { access, refresh }
POST /api/auth/refresh/ -> { access }
Authorization: Bearer <access>`,
  },
  {
    id: "m3",
    index: "03",
    questionsCount: 4,
    code: `useEffect(() => {
  const id = setInterval(tick, 1000);
  return () => clearInterval(id); // cleanup
}, []);`,
  },
  {
    id: "m4",
    index: "04",
    questionsCount: 2,
    code: `SELECT * FROM orders
WHERE user_id = 42
  AND status = 'paid'
ORDER BY created_at DESC
LIMIT 20;`,
  },
  {
    id: "m5",
    index: "05",
    questionsCount: 3,
    code: `console.log(1);
setTimeout(() => console.log(2), 0);
Promise.resolve().then(() => console.log(3));
console.log(4);
// output: ?`,
  },
  {
    id: "m6",
    index: "06",
    questionsCount: 2,
    code: `services:
  web:
    build: .
    ports: ["8000:8000"]
    depends_on: [db]
  db:
    image: postgres:16`,
  },
  {
    id: "m7",
    index: "07",
    questionsCount: 1,
    code: `SET product:42 "{...}" EX 300
GET product:42
// cache-aside: miss -> DB -> SET`,
  },
];

/* ───────────────────────── page ───────────────────────── */

const TeacherMockExamsPage = () => {
  const { t } = useTranslation("teacherMock");
  const reduce = useReducedMotion() ?? false;
  const now = useNow(15000);

  const [activeId, setActiveId] = useState<string>(MODULES[0].id);
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const active = useMemo(
    () => MODULES.find((m) => m.id === activeId) ?? MODULES[0],
    [activeId],
  );

  const nowMin = now.getHours() * 60 + now.getMinutes();
  const phase = getModuleStatus(nowMin);

  const totalModules = MODULES.length;
  const totalQuestions = useMemo(
    () => MODULES.reduce((s, m) => s + (m.questionsCount ?? 1), 0),
    [],
  );
  const completedCount = completed.size;
  const progressPct = Math.round((completedCount / totalModules) * 100);

  const activeIdx = MODULES.findIndex((m) => m.id === activeId);
  const goNext = () => {
    setCompleted((prev) => new Set(prev).add(activeId));
    const next = MODULES[(activeIdx + 1) % MODULES.length];
    setActiveId(next.id);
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

  const titleWords = t("titleBefore").split(" ");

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
                  <CircleHelp className="h-5 w-5" aria-hidden />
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
                    <motion.span
                      className="inline-block text-[#26ae4d]"
                      style={{
                        backgroundImage:
                          "linear-gradient(90deg, #26ae4d, #00b533, #26ae4d)",
                        backgroundSize: "200% 100%",
                        WebkitBackgroundClip: "text",
                        backgroundClip: "text",
                        color: "transparent",
                      }}
                      animate={
                        reduce
                          ? undefined
                          : {
                              backgroundPosition: [
                                "0% 50%",
                                "100% 50%",
                                "0% 50%",
                              ],
                            }
                      }
                      transition={{
                        duration: 5,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    >
                      {" "}
                      {t("titleAccent")}
                    </motion.span>
                  </h1>
                  <p className="mt-1 text-xs text-[var(--muted-foreground)] sm:text-sm">
                    {t("subtitle")}
                  </p>
                </div>
              </div>

              <MagneticButton
                onClick={() => {}}
                reduce={reduce}
                icon={<Plus className="h-4 w-4" aria-hidden />}
                label={t("addQuestion")}
              />
            </div>

            {/* LIVE EXAM BAR */}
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
                      ? t("liveNow", "Imtihon davom etmoqda")
                      : phase === "upcoming"
                        ? t("startsIn", "Boshlanishiga")
                        : t("finished", "Imtihon yakunlandi")}
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${phase}-${Math.floor(nowMin / 5)}`}
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="text-right"
                  >
                    <p className="text-sm font-bold text-[var(--foreground)] tabular-nums sm:text-base">
                      {completedCount} / {totalModules}
                    </p>
                    <p className="text-[11px] text-[var(--muted-foreground)] tabular-nums">
                      {t("progressLabel", "Progress")}: {progressPct}%
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <ExamBar
                nowMin={nowMin}
                completed={completedCount}
                total={totalModules}
                reduce={reduce}
              />
            </div>

            {/* MINI STATS */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <StatTile
                icon={<ListChecks className="h-4 w-4" aria-hidden />}
                label={t("stats.modules", "Modullar")}
                value={<AnimatedNumber value={totalModules} />}
              />
              <StatTile
                icon={<HelpCircle className="h-4 w-4" aria-hidden />}
                label={t("stats.questions", "Savollar")}
                value={<AnimatedNumber value={totalQuestions} />}
              />
              <StatTile
                icon={<Sparkles className="h-4 w-4" aria-hidden />}
                label={t("stats.completed", "Bajarildi")}
                value={<AnimatedNumber value={completedCount} />}
              />
            </div>
          </div>
        </motion.header>

        {/* ═══════════ MAIN TWO-COLUMN ═══════════ */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(300px,420px)_1fr]">
          {/* MODULE LIST */}
          <motion.div variants={fadeUp} className="relative">
            {/* timeline line */}
            <motion.span
              className="absolute left-[26px] top-4 bottom-4 hidden w-0.5 rounded-full bg-[linear-gradient(180deg,#00b533,#26ae4d)]/40 sm:block"
              style={{ transformOrigin: "top" }}
              initial={reduce ? { scaleY: 1 } : { scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, ease: EASE }}
              aria-hidden
            />

            <ul
              className="flex flex-col gap-2.5"
              aria-label={t("modulesLabel")}
            >
              {MODULES.map((m, i) => {
                const isActive = m.id === activeId;
                const isDone = completed.has(m.id);
                const status: ModuleStatus = isDone
                  ? "done"
                  : isActive && phase === "live"
                    ? "live"
                    : phase === "done"
                      ? "done"
                      : "upcoming";
                return (
                  <ModuleItem
                    key={m.id}
                    module={m}
                    index={i}
                    isActive={isActive}
                    status={status}
                    reduce={reduce}
                    onSelect={() => setActiveId(m.id)}
                    t={t}
                  />
                );
              })}
            </ul>
          </motion.div>

          {/* QUESTIONS PANEL */}
          <motion.section
            variants={fadeUp}
            className="relative flex flex-col overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--card)]/70 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_-20px_rgba(0,0,0,0.7)] sm:p-5"
          >
            <div className="mb-3 flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-xl border border-[#00b533]/30 bg-[#00b533]/10 text-[#26ae4d] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                  <HelpCircle className="h-4 w-4" aria-hidden />
                </span>
                <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-[17px]">
                  {t("questionsTitle")}
                </h2>
              </div>
              <span className="text-[11px] font-semibold text-[#26ae4d] sm:text-xs">
                {t("questionsCount", { count: active.questionsCount ?? 1 })}
              </span>
            </div>

            <div className="mb-4 h-1 w-full overflow-hidden rounded-full bg-[var(--muted)]/60">
              <motion.div
                key={active.id}
                initial={reduce ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={reduce ? { duration: 0 } : SOFT_SPRING}
                style={{ transformOrigin: "left" }}
                className="h-full w-full rounded-full bg-[linear-gradient(90deg,#00b533,#26ae4d)]"
              />
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active.id}
                initial={reduce ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -10 }}
                transition={SOFT_SPRING}
                className="flex flex-col gap-4"
              >
                <p className="text-xs leading-relaxed text-[var(--foreground)] sm:text-[13px]">
                  {t(`modules.${active.id}.q1`)}
                </p>

                {active.code && (
                  <div className="group/code relative overflow-hidden rounded-xl border border-[var(--border)] bg-[#0b0f14] py-3.5 pl-4 pr-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                    <span
                      aria-hidden
                      className="absolute left-0 top-0 h-full w-1 rounded-r bg-[#26ae4d]"
                    />
                    <div className="mb-2 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                      <Terminal
                        className="h-3 w-3 transition-transform duration-300 group-hover/code:scale-110 group-hover/code:rotate-6"
                        aria-hidden
                      />
                      {t("codeLabel")}
                    </div>
                    <pre className="overflow-x-auto whitespace-pre text-[11px] leading-relaxed text-[#d6e6dc] sm:text-xs">
                      <code>{active.code}</code>
                    </pre>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={goNext}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#00b533]/40 bg-[#00b533]/12 px-3.5 py-2 text-xs font-semibold text-[#26ae4d] transition-colors hover:bg-[#00b533]/18 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50 active:scale-[0.97]"
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden />
                    {t("nextModule", "Keyingi modul")}
                  </button>
                  {activeIdx > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setActiveId(
                          MODULES[
                            (activeIdx - 1 + MODULES.length) % MODULES.length
                          ].id,
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[#00b533]/35 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50 active:scale-[0.97]"
                    >
                      {t("prevModule", "Oldingi modul")}
                    </button>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* progress line at bottom */}
            <motion.span
              className="absolute bottom-0 left-0 h-1 w-full origin-left rounded-b-3xl bg-[linear-gradient(90deg,#00b533,#26ae4d)]"
              initial={reduce ? false : { scaleX: 0 }}
              whileInView={{ scaleX: completedCount / totalModules }}
              viewport={{ once: true }}
              transition={SOFT_SPRING}
              aria-hidden
            />
          </motion.section>
        </div>
      </motion.div>
    </MotionConfig>
  );
};

export default TeacherMockExamsPage;

/* ───────────────────────── ExamBar ───────────────────────── */

function ExamBar({
  nowMin,
  completed,
  total,
  reduce,
}: {
  nowMin: number;
  completed: number;
  total: number;
  reduce: boolean;
}) {
  const span = EXAM_SPAN;
  const pct = Math.min(
    100,
    Math.max(0, ((nowMin - EXAM_START_HOUR * 60) / span) * 100),
  );
  const progressPct = total ? (completed / total) * 100 : 0;

  return (
    <div className="mt-4">
      <div className="relative h-2 w-full rounded-full bg-[var(--muted)]/60">
        {Array.from({ length: EXAM_END_HOUR - EXAM_START_HOUR + 1 }).map(
          (_, i) => (
            <span
              key={i}
              className="absolute top-1/2 h-2 w-px -translate-y-1/2 bg-[var(--border)]"
              style={{
                left: `${(i / (EXAM_END_HOUR - EXAM_START_HOUR)) * 100}%`,
              }}
              aria-hidden
            />
          ),
        )}
        <motion.span
          className="absolute left-0 top-1/2 h-2 -translate-y-1/2 rounded-full bg-[#00b533]/40"
          initial={reduce ? false : { scaleX: 0 }}
          animate={{ scaleX: progressPct / 100 }}
          transition={SOFT_SPRING}
          style={{ transformOrigin: "left", width: "100%" }}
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
        <span>{EXAM_START_HOUR}:00</span>
        <span>{EXAM_END_HOUR}:00</span>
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

/* ───────────────────────── ModuleItem ───────────────────────── */

function ModuleItem({
  module,
  index,
  isActive,
  status,
  reduce,
  onSelect,
  t,
}: {
  module: ExamModule;
  index: number;
  isActive: boolean;
  status: ModuleStatus;
  reduce: boolean;
  onSelect: () => void;
  t: TFunction<"teacherMock">;
}) {
  const itemRef = useRef<HTMLLIElement>(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rxSpring = useSpring(rx, { stiffness: 200, damping: 20 });
  const rySpring = useSpring(ry, { stiffness: 200, damping: 20 });
  const rotateX = useTransform(rxSpring, (v) => `${v}deg`);
  const rotateY = useTransform(rySpring, (v) => `${v}deg`);
  const glowX = useMotionValue(50);
  const glowY = useMotionValue(50);

  const handleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const el = itemRef.current;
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

  const statusLabel =
    status === "live"
      ? t("status.live", "Hozir")
      : status === "done"
        ? t("status.done", "Yakunlandi")
        : t("status.upcoming", "Kutilmoqda");

  const statusCls =
    status === "live"
      ? "border-[#00b533]/40 bg-[#00b533]/15 text-[#26ae4d]"
      : status === "done"
        ? "border-[var(--border)] bg-[var(--muted)]/40 text-[var(--muted-foreground)]"
        : "border-[#26ae4d]/40 bg-[var(--card)] text-[var(--muted-foreground)]";

  return (
    <motion.li
      ref={itemRef}
      layout
      initial={reduce ? false : { opacity: 0, x: -10 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{
        delay: reduce ? 0 : index * 0.04,
        duration: 0.5,
        ease: EASE,
      }}
      className="relative"
    >
      {/* timeline dot */}
      <span
        className={cn(
          "absolute left-[18px] top-1/2 z-10 hidden h-3 w-3 -translate-y-1/2 items-center justify-center rounded-full border-2 sm:flex",
          status === "live"
            ? "border-[#00b533] bg-[#00b533]"
            : status === "done"
              ? "border-[var(--border)] bg-[var(--muted)]"
              : "border-[#26ae4d]/40 bg-[var(--card)]",
        )}
        aria-hidden
      >
        {status === "live" && !reduce && (
          <motion.span
            className="absolute inline-flex h-full w-full rounded-full bg-[#00b533]"
            animate={{ scale: [1, 2.2], opacity: [0.5, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
          />
        )}
      </span>

      <motion.button
        type="button"
        onClick={onSelect}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        whileTap={reduce ? undefined : { scale: 0.995 }}
        transition={SPRING}
        aria-current={isActive ? "true" : undefined}
        style={{
          transformPerspective: 1000,
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        className={cn(
          "group relative flex w-full items-center gap-3.5 overflow-hidden rounded-2xl border p-3.5 text-left transition-colors sm:ml-10 sm:w-[calc(100%-40px)] sm:p-4",
          isActive
            ? "border-[#26ae4d]/50 bg-[linear-gradient(90deg,rgba(0,181,51,0.14),rgba(0,181,51,0.04))]"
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

        {isActive && (
          <motion.span
            layoutId="mock-active-module"
            transition={SPRING}
            className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-[#26ae4d]/50"
            aria-hidden
          />
        )}

        <span
          className={cn(
            "relative grid h-10 w-10 shrink-0 place-items-center rounded-xl border text-sm font-bold tabular-nums transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3",
            isActive
              ? "border-[#26ae4d]/40 bg-[#00b533]/12 text-[#26ae4d]"
              : "border-[var(--border)] bg-[var(--background)]/50 text-[var(--muted-foreground)]",
          )}
        >
          {module.index}
        </span>

        <span className="relative min-w-0 flex-1">
          <span
            className={cn(
              "block text-[11px] font-bold uppercase tracking-wider",
              isActive ? "text-[#26ae4d]" : "text-[var(--foreground)]",
            )}
          >
            {t("moduleLabel", { index: module.index })}
          </span>
          <span className="mt-0.5 block truncate text-[11px] text-[var(--muted-foreground)] sm:text-xs">
            {t(`modules.${module.id}.subtitle`)}
          </span>
        </span>

        <span
          className={cn(
            "relative inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[10px] font-semibold",
            statusCls,
          )}
        >
          {status === "live" && (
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
          )}
          {statusLabel}
        </span>
      </motion.button>
    </motion.li>
  );
}
