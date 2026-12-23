import { memo, useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type Variants,
} from "framer-motion";
import {
  BookOpen,
  Users,
  Plus,
  CheckCircle2,
  PlayCircle,
  ChevronRight,
} from "lucide-react";
import AddNewMaterail from "./ui/AddNewMaterail";

const EASE = [0.22, 1, 0.36, 1] as const;

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.03 } },
};

const rowVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: EASE },
  },
};

type LessonStatus = "done" | "current" | "upcoming";

interface LessonItem {
  id: string;
  index: string;
  title: string;
  meta: string;
  status: LessonStatus;
}

interface GroupTab {
  id: string;
  label: string;
  progress: number;
  mentor: string;
  modulesInfo: string;
  progressNote: string;
}

const groups: GroupTab[] = [
  {
    id: "frontend-n32",
    label: "Frontend N32",
    progress: 68,
    mentor: "Sardorbek Alimov",
    modulesInfo: "2/5 joriy modul darslari",
    progressNote: "8-modul / 12 • 32 dars tugallandi",
  },
  {
    id: "python-backend-12",
    label: "Python Backend #12",
    progress: 54,
    mentor: "Sardorbek Alimov",
    modulesInfo: "3/6 joriy modul darslari",
    progressNote: "6-modul / 12 • 28 dars tugallandi",
  },
  {
    id: "web-dasturlash-08",
    label: "Web Dasturlash #08",
    progress: 45,
    mentor: "Sardorbek Alimov",
    modulesInfo: "2/4 joriy modul darslari",
    progressNote: "5-modul / 10 • 22 dars tugallandi",
  },
];

const initialLessons: LessonItem[] = [
  {
    id: "1",
    index: "01",
    title: "8.1 Git basics",
    meta: "Nazariya • Kod • Amaliyot • 21-oktyabr, 2026 • 45 daqiqa",
    status: "done",
  },
  {
    id: "2",
    index: "02",
    title: "8.2 Git & GitHub",
    meta: "Nazariya • Kod • Amaliyot • 24-oktyabr, 2026 • 50 daqiqa",
    status: "done",
  },
  {
    id: "3",
    index: "03",
    title: "8.3 REST API",
    meta: "Nazariya • Kod • Amaliyot • 26-oktyabr, 2026 • 45 daqiqa",
    status: "current",
  },
  {
    id: "4",
    index: "04",
    title: "8.4 Async / Await",
    meta: "Nazariya • Kod • Amaliyot • 28-oktyabr, 2026 • 60 daqiqa",
    status: "upcoming",
  },
  {
    id: "5",
    index: "05",
    title: "8.5 Unit test",
    meta: "Nazariya • Kod • Amaliyot • 31-oktyabr, 2026 • 55 daqiqa",
    status: "upcoming",
  },
];

const nextStatus = (s: LessonStatus): LessonStatus =>
  s === "upcoming" ? "current" : s === "current" ? "done" : "upcoming";

const LessonRow = memo(function LessonRow({
  lesson,
  reduce,
  onAdvance,
}: {
  lesson: LessonItem;
  reduce: boolean;
  onAdvance: () => void;
}) {
  const isCurrent = lesson.status === "current";
  const isDone = lesson.status === "done";

  const rowRef = useRef<HTMLLIElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const mx = useMotionValue(-300);
  const my = useMotionValue(-300);
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(tiltY, { stiffness: 260, damping: 24 });
  const spotlight = useMotionTemplate`radial-gradient(220px circle at ${mx}px ${my}px, var(--pdp-card-shine), transparent 70%)`;

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  const handleMove = (e: React.PointerEvent<HTMLLIElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const el = rowRef.current;
    if (!el || rafRef.current) return;
    const { clientX, clientY } = e;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const r = el.getBoundingClientRect();
      const x = clientX - r.left;
      const y = clientY - r.top;
      mx.set(x);
      my.set(y);
      tiltY.set((x / r.width - 0.5) * 2.5);
      tiltX.set(-(y / r.height - 0.5) * 2.5);
    });
  };

  const handleLeave = () => {
    mx.set(-300);
    my.set(-300);
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <motion.li
      ref={rowRef}
      variants={rowVariants}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className="group relative overflow-hidden rounded-[18px] p-px
                 [transform-style:preserve-3d] [perspective:900px]
                 transition-[box-shadow] duration-300"
      style={{ rotateX, rotateY, transformPerspective: 900 }}
    >
      {!reduce && !isCurrent && (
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
        className={`relative flex items-center justify-between gap-3 overflow-hidden
                    rounded-[17px] px-4 py-3.5 transition-[border-color,box-shadow] duration-300
                    ${
                      isCurrent
                        ? "border border-[var(--pdp-lib-accent-fg)]/40 bg-[var(--pdp-lib-accent-soft)]"
                        : "border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] group-hover:border-[var(--pdp-card-hover-br)]"
                    }
                    shadow-[var(--pdp-stat-shadow)]`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-14 -right-10 size-36 rounded-full
                     blur-2xl opacity-45 transition-transform duration-700 ease-out
                     group-hover:scale-125 group-hover:translate-x-2 group-hover:translate-y-2"
          style={{
            background: isCurrent
              ? "radial-gradient(closest-side, rgba(34,197,94,0.35), transparent)"
              : "radial-gradient(closest-side, var(--pdp-card-glow-a), transparent)",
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

        <div className="relative z-10 flex min-w-0 items-center gap-3 sm:gap-4">
          <span
            className="w-7 shrink-0 text-[12px] font-semibold tabular-nums"
            style={{
              color: isCurrent
                ? "var(--pdp-lib-accent-fg)"
                : isDone
                  ? "var(--pdp-stat-accent-fg)"
                  : "var(--pdp-stat-fg-muted)",
            }}
          >
            {lesson.index}
          </span>

          <span
            className={`grid size-10 shrink-0 place-items-center rounded-[12px] border
                        transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]
                        group-hover:scale-110 group-hover:-rotate-6
                        ${
                          isDone
                            ? "border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]"
                            : isCurrent
                              ? "border-[var(--pdp-lib-accent-fg)]/40 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]"
                              : "border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] text-[var(--pdp-stat-fg-muted)]"
                        }
                        shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_4px_12px_-6px_rgba(0,0,0,0.25)]`}
          >
            {isDone ? (
              <CheckCircle2 className="size-5" aria-hidden="true" />
            ) : (
              <PlayCircle className="size-5" aria-hidden="true" />
            )}
          </span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="truncate text-[14px] sm:text-[15px] font-bold tracking-[-0.02em] text-[var(--foreground)]">
                {lesson.title}
              </p>
              {isCurrent && (
                <span
                  className="relative inline-flex items-center gap-1 rounded-full px-2 py-0.5
                             text-[10px] font-semibold uppercase tracking-wide
                             border border-[var(--pdp-lib-accent-fg)]/30
                             bg-[var(--pdp-card-bg)] text-[var(--pdp-lib-accent-fg)]"
                >
                  {!reduce && (
                    <span className="relative flex size-1.5">
                      <span className="absolute inset-0 rounded-full bg-current opacity-60 animate-ping" />
                      <span className="relative size-1.5 rounded-full bg-current" />
                    </span>
                  )}
                  Joriy
                </span>
              )}
            </div>
            <p className="mt-1 truncate text-[11px] sm:text-[12px] text-[var(--pdp-stat-fg-muted)]">
              {lesson.meta}
            </p>
          </div>
        </div>

        <div className="relative z-10 flex shrink-0 items-center gap-2">
          <motion.button
            type="button"
            whileHover={reduce ? undefined : { y: -1, scale: 1.03 }}
            whileTap={reduce ? undefined : { scale: 0.97 }}
            transition={{ type: "spring", stiffness: 420, damping: 24 }}
            className="pdp-focus rounded-[10px] border border-[var(--pdp-card-border)]
                       bg-[var(--pdp-card-bg)] px-3 py-1.5
                       text-[11px] sm:text-[12px] font-semibold text-[var(--foreground)]
                       ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_4px_12px_-8px_rgba(0,0,0,0.35)]
                       transition-[border-color,color] duration-300
                       hover:border-[var(--pdp-card-hover-br)]
                       hover:text-[var(--pdp-lib-accent-fg)]
                       focus-visible:outline-2 focus-visible:outline-offset-2
                       focus-visible:outline-[var(--pdp-card-ring)]"
          >
            Material
          </motion.button>

          {/* Единая кнопка статуса: Boshlash → Davom etish → Tugallandi */}
          <motion.button
            type="button"
            onClick={onAdvance}
            whileHover={reduce ? undefined : { y: -1, scale: 1.03 }}
            whileTap={reduce ? undefined : { scale: 0.97 }}
            transition={{ type: "spring", stiffness: 420, damping: 24 }}
            className={`pdp-focus inline-flex items-center gap-1 rounded-[10px] border px-3 py-1.5
                        text-[11px] sm:text-[12px] font-semibold
                        transition-[border-color,background-color,color] duration-300
                        focus-visible:outline-2 focus-visible:outline-offset-2
                        focus-visible:outline-[var(--pdp-card-ring)]
                        ${
                          isDone
                            ? "border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]"
                            : isCurrent
                              ? "border-[var(--pdp-lib-accent-fg)]/40 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_4px_14px_-8px_rgba(0,0,0,0.3)]"
                              : "border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] text-[var(--foreground)] ring-1 ring-inset ring-white/10 dark:ring-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_4px_12px_-8px_rgba(0,0,0,0.35)] hover:border-[var(--pdp-card-hover-br)] hover:text-[var(--pdp-lib-accent-fg)]"
                        }`}
          >
            {isDone ? (
              <>
                <CheckCircle2 className="size-3.5" aria-hidden="true" />
                Tugallandi
              </>
            ) : isCurrent ? (
              <>
                Davom etish
                <ChevronRight className="size-3.5" aria-hidden="true" />
              </>
            ) : (
              "Boshlash"
            )}
          </motion.button>
        </div>
      </div>
    </motion.li>
  );
});

const TeacherLessonsPage = () => {
  const reduce = useReducedMotion() ?? false;
  const [activeGroup, setActiveGroup] = useState(groups[0].id);
  const [lessons, setLessons] = useState<LessonItem[]>(initialLessons);
  const [materialOpen, setMaterialOpen] = useState(false);

  const currentGroup = groups.find((g) => g.id === activeGroup) ?? groups[0];

  const advanceLesson = (id: string) => {
    setLessons((prev) =>
      prev.map((l) =>
        l.id === id ? { ...l, status: nextStatus(l.status) } : l,
      ),
    );
  };

  return (
    <main className="pdp-app-bg relative min-h-screen w-full overflow-hidden px-3 py-5 sm:px-5 sm:py-6 lg:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <motion.div
          className="absolute -top-40 -left-32 size-[520px] rounded-full blur-[120px] opacity-40"
          style={{
            background:
              "radial-gradient(closest-side, var(--pdp-card-glow-a), transparent)",
          }}
          animate={reduce ? undefined : { x: [0, 30, 0], y: [0, 20, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute -bottom-48 -right-32 size-[560px] rounded-full blur-[120px] opacity-35"
          style={{
            background:
              "radial-gradient(closest-side, var(--pdp-card-glow-b), transparent)",
          }}
          animate={reduce ? undefined : { x: [0, -26, 0], y: [0, -18, 0] }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2,
          }}
        />
      </div>

      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5 sm:gap-6">
        <motion.header
          initial={reduce ? false : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="flex items-start gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-[14px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] text-[var(--pdp-lib-accent-fg)] ring-1 ring-inset ring-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)] dark:ring-white/[0.06]">
              <BookOpen className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--pdp-lib-accent-fg)]">
                Ta'lim yo'lingiz
              </p>
              <h1 className="font-heading text-[24px] sm:text-[28px] font-bold tracking-[-0.02em] text-[var(--foreground)]">
                Guruhlar va Darslar
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {groups.map((g) => {
              const active = g.id === activeGroup;
              return (
                <motion.button
                  key={g.id}
                  type="button"
                  onClick={() => setActiveGroup(g.id)}
                  whileHover={reduce ? undefined : { y: -1 }}
                  whileTap={reduce ? undefined : { scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 420, damping: 24 }}
                  className={`pdp-focus relative overflow-hidden rounded-[12px] px-3.5 py-2 text-[12px] font-semibold transition-[border-color,color,background-color] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)] ${
                    active
                      ? "border border-[var(--pdp-lib-accent-fg)]/40 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)]"
                      : "border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] text-[var(--foreground)] hover:border-[var(--pdp-card-hover-br)]"
                  }`}
                >
                  {active && !reduce && (
                    <motion.span
                      layoutId="activeGroupTab"
                      className="pointer-events-none absolute inset-0 -z-10 rounded-[12px] bg-[var(--pdp-lib-accent-soft)]"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 30,
                      }}
                    />
                  )}
                  {g.label}
                </motion.button>
              );
            })}

            <motion.button
              type="button"
              onClick={() => setMaterialOpen(true)}
              whileHover={reduce ? undefined : { y: -1, scale: 1.03 }}
              whileTap={reduce ? undefined : { scale: 0.97 }}
              transition={{ type: "spring", stiffness: 420, damping: 24 }}
              className="pdp-focus inline-flex items-center gap-1.5 rounded-[12px] border border-[var(--pdp-lib-accent-fg)]/40 bg-[var(--pdp-lib-accent-soft)] px-3.5 py-2 text-[12px] font-semibold text-[var(--pdp-lib-accent-fg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)] transition-[border-color,background-color] duration-300 hover:border-[var(--pdp-card-hover-br)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)]"
            >
              <Plus className="size-4" aria-hidden="true" />
              Yangi dars qo'shish
            </motion.button>
          </div>
        </motion.header>

        {/* Summary card */}
        <motion.section
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.1 }}
          className="group relative overflow-hidden rounded-[24px] p-px"
        >
          {!reduce && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-700 group-hover:opacity-100"
            >
              <span className="block size-[180%] shrink-0 bg-[conic-gradient(from_0deg,transparent_0_70%,var(--pdp-card-accent)_90%,var(--pdp-card-accent)_100%)] animate-[spin_6s_linear_infinite] [animation-play-state:paused] group-hover:[animation-play-state:running] will-change-transform" />
            </span>
          )}

          <div className="relative flex flex-col gap-4 overflow-hidden rounded-[23px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] p-4 shadow-[var(--pdp-stat-shadow)] transition-[border-color,box-shadow] duration-300 lg:flex-row lg:items-center lg:justify-between sm:p-5">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-12 size-44 rounded-full blur-2xl opacity-45 transition-transform duration-700 ease-out group-hover:scale-125"
              style={{
                background:
                  "radial-gradient(closest-side, rgba(34,197,94,0.28), transparent)",
              }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent dark:via-white/15"
            />

            <div className="relative z-10 flex items-center gap-3.5">
              <span className="grid size-12 shrink-0 place-items-center rounded-[14px] border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 group-hover:-rotate-6">
                <Users className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-heading text-[16px] sm:text-[18px] font-bold tracking-[-0.02em] text-[var(--foreground)]">
                  {currentGroup.label}
                </h2>
                <p className="mt-0.5 text-[11px] sm:text-[12px] text-[var(--pdp-stat-fg-muted)]">
                  Mentor: {currentGroup.mentor} • {currentGroup.modulesInfo}
                </p>
              </div>
            </div>

            <div className="relative z-10 w-full max-w-[340px]">
              <div className="mb-1.5 flex items-center justify-between text-[11px] sm:text-[12px]">
                <span className="text-[var(--pdp-stat-fg-muted)]">
                  Umumiy progress
                </span>
                <span className="font-semibold tabular-nums text-[var(--pdp-lib-accent-fg)]">
                  {currentGroup.progress}%
                </span>
              </div>
              <div
                className="relative h-2 w-full overflow-hidden rounded-full bg-[var(--pdp-hw-track)] shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)]"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={currentGroup.progress}
                aria-label={`${currentGroup.label} progress`}
              >
                <motion.div
                  className="relative h-full overflow-hidden rounded-full bg-[var(--pdp-lib-accent-fg)] shadow-[0_0_12px_var(--pdp-lib-accent-fg)]"
                  style={{ transformOrigin: "left center" }}
                  initial={reduce ? false : { scaleX: 0 }}
                  animate={{ scaleX: currentGroup.progress / 100 }}
                  transition={{ duration: 0.8, ease: EASE }}
                >
                  {!reduce && (
                    <motion.span
                      aria-hidden="true"
                      className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/60 to-transparent"
                      initial={{ x: "-120%" }}
                      animate={{ x: "380%" }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        repeatDelay: 2,
                        delay: 1.2,
                      }}
                    />
                  )}
                </motion.div>
              </div>
              <p className="mt-1.5 text-right text-[11px] text-[var(--pdp-stat-fg-muted)]">
                {currentGroup.progressNote}
              </p>
            </div>
          </div>
        </motion.section>

        {/* Lessons list */}
        <motion.ul
          variants={listVariants}
          initial={reduce ? false : "hidden"}
          animate="show"
          className="space-y-3"
        >
          {lessons.map((lesson) => (
            <LessonRow
              key={lesson.id}
              lesson={lesson}
              reduce={reduce}
              onAdvance={() => advanceLesson(lesson.id)}
            />
          ))}
        </motion.ul>
      </div>

      <AddNewMaterail
        open={materialOpen}
        onClose={() => setMaterialOpen(false)}
        nextIndex="8.6"
        onSave={(data) => {
          console.log("new lesson", data);
          setMaterialOpen(false);
        }}
      />
    </main>
  );
};

export default TeacherLessonsPage;
