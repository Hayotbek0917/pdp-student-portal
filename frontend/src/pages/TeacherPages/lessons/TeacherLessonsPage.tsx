// src/pages/teacher/TeacherLessonsPage.tsx
import {
  memo,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { safeUrl } from "../../../shared/utils/safeUrl";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  type Variants,
} from "motion/react";
import NumberFlow from "@number-flow/react";
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  PlayCircle,
  Plus,
  Users,
} from "lucide-react";
import AddNewMaterail from "./ui/AddNewMaterail";
import {
  useCreateTeacherLessonMutation,
  useTeacherGroupLessons,
  useTeacherGroups,
  useUpdateTeacherLessonMutation,
} from "../../../features/teacher-dashboard/models/teacherDashboard.queries";
import type { TeacherLessonItem } from "../../../features/teacher-dashboard/types/teacherDashboard-types";

/* ───────────── константы (цвета НЕ тронуты) ───────────── */

const EASE = [0.22, 1, 0.36, 1] as const;
const spring = { type: "spring", stiffness: 300, damping: 28 } as const;

const CARD =
  "border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] shadow-[var(--pdp-stat-shadow)]";
const MUTED = "text-[var(--pdp-stat-fg-muted)]";
const FOCUS =
  "pdp-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)]";

/* ───────────── variants (как в Attendance) ───────────── */

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: spring },
};

/* ───────────── типы ───────────── */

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

const nextStatus = (s: LessonStatus): LessonStatus =>
  s === "upcoming" ? "current" : s === "current" ? "done" : "upcoming";

/* ───────────── NumberFlow-обёртка ───────────── */

function Num({ value, suffix }: { value: number; suffix?: string }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(value));
    return () => cancelAnimationFrame(id);
  }, [value]);
  return <NumberFlow value={shown} suffix={suffix} />;
}

/* ───────────── Popover (как в Attendance) ───────────── */

function Popover({
  text,
  label,
  className,
  panelClass,
  children,
}: {
  text: string;
  label: string;
  className: string;
  panelClass: string;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion() ?? false;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <motion.button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${text}`}
        onClick={() => setOpen((v) => !v)}
        whileHover={reduced ? undefined : { y: -2 }}
        whileTap={reduced ? undefined : { scale: 0.97 }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
        className={`${FOCUS} inline-flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-4 text-sm font-semibold text-[var(--foreground)] ring-1 ring-inset ring-white/10 hover:border-[var(--pdp-card-hover-br)] dark:ring-white/[0.06]`}
      >
        <motion.span
          key={text}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="truncate"
        >
          {text}
        </motion.span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 22 }}
        >
          <ChevronDown className="size-4" aria-hidden="true" />
        </motion.span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            aria-label={label}
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{
              opacity: 0,
              y: -6,
              scale: 0.97,
              transition: { duration: 0.12 },
            }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className={`absolute left-0 z-[70] mt-1.5 w-full min-w-[240px] origin-top overflow-hidden rounded-2xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] p-2 shadow-[var(--pdp-card-hover-sh)] ring-1 ring-inset ring-white/10 dark:ring-white/[0.06] ${panelClass}`}
          >
            {children(() => setOpen(false))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Option({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      role="option"
      aria-selected={selected}
      onClick={onClick}
      whileHover={{ x: 3 }}
      whileTap={{ scale: 0.95 }}
      className={`flex w-full items-center justify-between gap-1 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
        selected
          ? "bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]"
          : "text-[var(--foreground)] hover:bg-[var(--pdp-nav-hover-bg)]"
      }`}
    >
      <span className="truncate">{label}</span>
      {selected && <Check className="size-4 shrink-0" aria-hidden="true" />}
    </motion.button>
  );
}

/* ───────────── Ring (как в Groups) ───────────── */

function Ring({
  value,
  label,
  reduce,
}: {
  value: number;
  label: string;
  reduce: boolean;
}) {
  return (
    <div
      className="relative grid size-24 shrink-0 place-items-center"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
    >
      <svg
        viewBox="0 0 68 68"
        className="absolute inset-0 -rotate-90 overflow-visible"
        aria-hidden="true"
      >
        <circle
          cx="34"
          cy="34"
          r="29"
          fill="none"
          strokeWidth="6"
          stroke="var(--pdp-hw-track)"
        />
        <motion.circle
          cx="34"
          cy="34"
          r="29"
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          stroke="var(--pdp-lib-accent-fg)"
          style={{ filter: "drop-shadow(0 0 5px var(--pdp-lib-accent-fg))" }}
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: value / 100 }}
          transition={{ duration: 1.3, ease: EASE, delay: 0.25 }}
        />
      </svg>
      <span className="text-lg font-bold tabular-nums text-[var(--foreground)]">
        <Num value={value} suffix="%" />
      </span>
    </div>
  );
}

/* ───────────── LessonRow: glow за курсором, без tilt ───────────── */

const LessonRow = memo(function LessonRow({
  lesson,
  reduce,
  onAdvance,
  onOpenMaterial,
}: {
  lesson: LessonItem;
  reduce: boolean;
  onAdvance: () => void;
  onOpenMaterial?: () => void;
}) {
  const isCurrent = lesson.status === "current";
  const isDone = lesson.status === "done";

  const rowRef = useRef<HTMLLIElement | null>(null);
  const mx = useMotionValue(-300);
  const my = useMotionValue(-300);
  const spotlight = useMotionTemplate`radial-gradient(280px circle at ${mx}px ${my}px, var(--pdp-card-shine), transparent 70%)`;

  const handleMove = (e: React.PointerEvent<HTMLLIElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const el = rowRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    mx.set(e.clientX - r.left);
    my.set(e.clientY - r.top);
  };
  const handleLeave = () => {
    mx.set(-300);
    my.set(-300);
  };

  return (
    <motion.li
      ref={rowRef}
      variants={rise}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      whileHover={reduce ? undefined : { y: -3 }}
      transition={spring}
      className="group relative overflow-hidden rounded-[24px] p-px transition-[box-shadow] duration-300"
    >
      {!reduce && !isCurrent && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        >
          <span className="block size-[240%] shrink-0 bg-[conic-gradient(from_0deg,transparent_0_68%,var(--pdp-card-accent)_88%,var(--pdp-card-accent)_100%)] animate-[spin_4s_linear_infinite] [animation-play-state:paused] group-hover:[animation-play-state:running] will-change-transform" />
        </span>
      )}

      <div
        className={`relative flex items-center justify-between gap-4 overflow-hidden rounded-[23px] px-5 py-4 transition-[border-color,box-shadow] duration-300 ${
          isCurrent
            ? "border border-[var(--pdp-lib-accent-fg)]/40 bg-[var(--pdp-lib-accent-soft)]"
            : "border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] group-hover:border-[var(--pdp-card-hover-br)]"
        } shadow-[var(--pdp-stat-shadow)]`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-12 size-44 rounded-full blur-2xl opacity-45 transition-transform duration-700 ease-out group-hover:scale-125 group-hover:translate-x-2 group-hover:translate-y-2"
          style={{
            background: isCurrent
              ? "radial-gradient(closest-side, rgba(34,197,94,0.35), transparent)"
              : "radial-gradient(closest-side, var(--pdp-card-glow-a), transparent)",
          }}
        />

        {!reduce && (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-500 group-hover:opacity-100"
            style={{ background: spotlight }}
          />
        )}

        {!reduce && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 -translate-x-full bg-gradient-to-r from-transparent via-[var(--pdp-card-shine)] to-transparent transition-transform duration-[900ms] ease-out group-hover:translate-x-[320%]"
          />
        )}

        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent dark:via-white/15"
        />

        <div className="relative z-10 flex min-w-0 items-center gap-4">
          <span
            className="w-8 shrink-0 text-sm font-semibold tabular-nums"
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

          <motion.span
            whileHover={reduce ? undefined : { rotate: -6, scale: 1.1 }}
            transition={spring}
            className={`grid size-12 shrink-0 place-items-center rounded-xl border transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isDone
                ? "border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]"
                : isCurrent
                  ? "border-[var(--pdp-lib-accent-fg)]/40 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]"
                  : "border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] text-[var(--pdp-stat-fg-muted)]"
            } shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_4px_12px_-6px_rgba(0,0,0,0.25)]`}
          >
            {isDone ? (
              <CheckCircle2 className="size-6" aria-hidden="true" />
            ) : (
              <PlayCircle className="size-6" aria-hidden="true" />
            )}
          </motion.span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="truncate text-base font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-lg">
                {lesson.title}
              </p>
              {isCurrent && (
                <span className="relative inline-flex items-center gap-1.5 rounded-full border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-card-bg)] px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-[var(--pdp-lib-accent-fg)]">
                  {!reduce && (
                    <span className="relative flex size-2">
                      <span className="absolute inset-0 animate-ping rounded-full bg-current opacity-60" />
                      <span className="relative size-2 rounded-full bg-current" />
                    </span>
                  )}
                  Joriy
                </span>
              )}
            </div>
            <p className={`mt-1.5 truncate text-sm ${MUTED}`}>{lesson.meta}</p>
          </div>
        </div>

        <div className="relative z-10 flex shrink-0 items-center gap-3">
          <motion.button
            type="button"
            onClick={onOpenMaterial}
            whileHover={reduce ? undefined : { y: -2, scale: 1.03 }}
            whileTap={reduce ? undefined : { scale: 0.97 }}
            transition={spring}
            className={`${FOCUS} h-11 rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-4 text-sm font-semibold text-[var(--foreground)] ring-1 ring-inset ring-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_4px_12px_-8px_rgba(0,0,0,0.35)] transition-[border-color,color] duration-300 hover:border-[var(--pdp-card-hover-br)] hover:text-[var(--pdp-lib-accent-fg)] dark:ring-white/[0.06]`}
          >
            Material
          </motion.button>

          <motion.button
            type="button"
            onClick={onAdvance}
            whileHover={reduce ? undefined : { y: -2, scale: 1.03 }}
            whileTap={reduce ? undefined : { scale: 0.97 }}
            transition={spring}
            className={`${FOCUS} inline-flex h-11 items-center gap-1.5 rounded-xl border px-4 text-sm font-semibold transition-[border-color,background-color,color] duration-300 ${
              isDone
                ? "border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]"
                : isCurrent
                  ? "border-[var(--pdp-lib-accent-fg)]/40 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_4px_14px_-8px_rgba(0,0,0,0.3)]"
                  : "border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] text-[var(--foreground)] ring-1 ring-inset ring-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_4px_12px_-8px_rgba(0,0,0,0.35)] hover:border-[var(--pdp-card-hover-br)] hover:text-[var(--pdp-lib-accent-fg)] dark:ring-white/[0.06]"
            }`}
          >
            {isDone ? (
              <>
                <CheckCircle2 className="size-4" aria-hidden="true" />
                Tugallandi
              </>
            ) : isCurrent ? (
              <>
                Davom etish
                <ChevronRight className="size-4" aria-hidden="true" />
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

/* ───────────── страница ───────────── */

const TeacherLessonsPage = () => {
  const reduce = useReducedMotion() ?? false;
  const { data: apiGroups = [], isError: groupsError } = useTeacherGroups();
  const [selectedGroup, setActiveGroup] = useState<string>("");
  const [actionError, setActionError] = useState<string | null>(null);
  const activeGroup =
    selectedGroup && apiGroups.some((g) => String(g.id) === selectedGroup)
      ? selectedGroup
      : apiGroups[0]
        ? String(apiGroups[0].id)
        : "";
  const activeGroupId =
    activeGroup && !Number.isNaN(Number(activeGroup)) && Number(activeGroup) > 0
      ? Number(activeGroup)
      : null;
  const { data: lessonPayload } = useTeacherGroupLessons(activeGroupId);
  const createLessonMutation = useCreateTeacherLessonMutation();
  const updateLessonMutation = useUpdateTeacherLessonMutation();
  const [materialOpen, setMaterialOpen] = useState(false);

  const rawLessons = useMemo<TeacherLessonItem[]>(
    () => lessonPayload?.lessons ?? [],
    [lessonPayload],
  );

  const lessons = useMemo<LessonItem[]>(
    () =>
      rawLessons.map((item, idx) => ({
        id: String(item.id),
        index: String(idx + 1).padStart(2, "0"),
        title: item.title,
        meta: [
          item.subtitle || "Nazariya • Amaliyot",
          `${item.duration_minutes} daqiqa`,
          item.video_file_url || item.video_url ? "Video mavjud" : null,
        ]
          .filter(Boolean)
          .join(" • "),
        status: item.status,
      })),
    [rawLessons],
  );

  const groupTabs = useMemo<GroupTab[]>(
    () =>
      apiGroups.map((g) => {
        if (lessonPayload && lessonPayload.group_id === g.id) {
          return {
            id: String(g.id),
            label: g.name,
            progress: lessonPayload.progress_percent,
            mentor: lessonPayload.mentor_name,
            modulesInfo: `${lessonPayload.modules_count} modul • ${lessonPayload.total_lessons} dars`,
            progressNote: `Keyingi dars: ${lessonPayload.next_lesson_title || "—"}`,
          };
        }
        return {
          id: String(g.id),
          label: g.name,
          progress: g.progress,
          mentor: g.main_teacher_name || g.support_teacher_name || "Mentor",
          modulesInfo: g.category,
          progressNote: `Keyingi dars: ${g.next_lesson_title || "—"}`,
        };
      }),
    [apiGroups, lessonPayload],
  );

  const currentGroup = useMemo(
    () =>
      groupTabs.find((g) => g.id === activeGroup) ??
      groupTabs[0] ?? {
        id: "",
        label: "—",
        progress: 0,
        mentor: "—",
        modulesInfo: "0 modul • 0 dars",
        progressNote: "",
      },
    [activeGroup, groupTabs],
  );

  const advanceLesson = async (id: string) => {
    const existing = lessons.find((l) => l.id === id);
    if (!existing) return;
    const next = nextStatus(existing.status);
    const numericId = Number(id);
    if (!Number.isNaN(numericId) && numericId > 0) {
      try {
        await updateLessonMutation.mutateAsync({
          lessonId: numericId,
          payload: { status: next },
        });
      } catch {
        // Error surfaced cleanly via query state.
      }
    }
  };

  const openMaterial = (id: string) => {
    const found = rawLessons.find((l) => String(l.id) === id);
    const targetUrl = safeUrl(
      found?.video_file_url ||
        found?.video_url ||
        found?.material_url ||
        found?.materials?.[0]?.file_url ||
        found?.materials?.[0]?.url,
    );
    if (targetUrl) {
      window.open(targetUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="pdp-app-bg relative isolate min-h-screen w-full overflow-hidden px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <motion.div
            className="absolute -left-32 -top-40 size-[600px] rounded-full opacity-40 blur-[120px]"
            style={{
              background:
                "radial-gradient(closest-side, var(--pdp-card-glow-a), transparent)",
            }}
            animate={reduce ? undefined : { x: [0, 30, 0], y: [0, 20, 0] }}
            transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute -bottom-48 -right-32 size-[640px] rounded-full opacity-35 blur-[120px]"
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

        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="mx-auto flex w-full max-w-[1600px] flex-col gap-5 sm:gap-6"
        >
          {/* ── заголовок + селект группы + кнопка ── */}
          <motion.header
            variants={rise}
            className="relative z-30 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
          >
            <div className="flex items-start gap-4">
              <motion.span
                initial={{ rotate: -180, scale: 0 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={spring}
                className="grid size-14 shrink-0 place-items-center rounded-2xl border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]"
              >
                <BookOpen className="size-6" aria-hidden="true" />
              </motion.span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--pdp-lib-accent-fg)]">
                  Ta'lim yo'lingiz
                </p>
                <h1 className="font-heading text-3xl font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-4xl">
                  Guruhlar va Darslar
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Popover
                text={currentGroup.label}
                label="Guruhni tanlash"
                className="w-[200px] sm:w-[240px]"
                panelClass=""
              >
                {(close) => (
                  <ul role="listbox" aria-label="Guruhni tanlash">
                    {groupTabs.map((g) => (
                      <li
                        key={g.id}
                        role="option"
                        aria-selected={g.id === activeGroup}
                      >
                        <Option
                          label={g.label}
                          selected={g.id === activeGroup}
                          onClick={() => {
                            setActiveGroup(g.id);
                            close();
                          }}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </Popover>

              <motion.button
                type="button"
                onClick={() => setMaterialOpen(true)}
                whileHover={reduce ? undefined : { y: -2 }}
                whileTap={reduce ? undefined : { scale: 0.97 }}
                transition={spring}
                className={`${FOCUS} inline-flex h-11 items-center gap-2 rounded-xl border border-[var(--pdp-lib-accent-fg)]/40 bg-[var(--pdp-lib-accent-soft)] px-5 text-sm font-semibold text-[var(--pdp-lib-accent-fg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)] transition-[border-color,background-color] duration-300 hover:border-[var(--pdp-card-hover-br)]`}
              >
                <Plus className="size-5" aria-hidden="true" />
                Yangi dars qo'shish
              </motion.button>
            </div>
          </motion.header>

          {/* white line */}
          <span
            aria-hidden
            className="mb-6 block h-px w-full bg-gradient-to-r from-transparent via-white/25 to-transparent"
          />

          {/* ── Summary card ── */}
          <motion.section
            variants={rise}
            className="group relative overflow-hidden rounded-[28px] p-px"
          >
            {!reduce && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-700 group-hover:opacity-100"
              >
                <span className="block size-[180%] shrink-0 animate-[spin_6s_linear_infinite] bg-[conic-gradient(from_0deg,transparent_0_70%,var(--pdp-card-accent)_90%,var(--pdp-card-accent)_100%)] [animation-play-state:paused] group-hover:[animation-play-state:running] will-change-transform" />
              </span>
            )}

            <div className="relative flex flex-col gap-5 overflow-hidden rounded-[27px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] p-5 shadow-[var(--pdp-stat-shadow)] transition-[border-color,box-shadow] duration-300 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full opacity-45 blur-2xl transition-transform duration-700 ease-out group-hover:scale-125"
                style={{
                  background:
                    "radial-gradient(closest-side, rgba(34,197,94,0.28), transparent)",
                }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent dark:via-white/15"
              />

              <div className="relative z-10 flex items-center gap-4">
                <motion.span
                  whileHover={reduce ? undefined : { rotate: -6, scale: 1.1 }}
                  transition={spring}
                  className="grid size-14 shrink-0 place-items-center rounded-2xl border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)] shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)]"
                >
                  <Users className="size-6" aria-hidden="true" />
                </motion.span>
                <div>
                  <h2 className="font-heading text-xl font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-2xl">
                    {currentGroup.label}
                  </h2>
                  <p className={`mt-1 text-sm ${MUTED}`}>
                    Mentor: {currentGroup.mentor} • {currentGroup.modulesInfo}
                  </p>
                </div>
              </div>

              <div className="relative z-10 flex w-full max-w-[420px] items-center gap-5">
                <Ring
                  value={currentGroup.progress}
                  label={`${currentGroup.label} progress`}
                  reduce={reduce}
                />
                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className={MUTED}>Umumiy progress</span>
                    <span className="font-semibold tabular-nums text-[var(--pdp-lib-accent-fg)]">
                      <Num value={currentGroup.progress} suffix="%" />
                    </span>
                  </div>
                  <div
                    className="relative h-2.5 w-full overflow-hidden rounded-full bg-[var(--pdp-hw-track)] shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)]"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={currentGroup.progress}
                    aria-label={`${currentGroup.label} progress`}
                  >
                    <motion.div
                      className="relative h-full overflow-hidden rounded-full bg-[var(--pdp-lib-accent-fg)] shadow-[0_0_12px_var(--pdp-lib-accent-fg)]"
                      initial={reduce ? false : { width: 0 }}
                      animate={{ width: `${currentGroup.progress}%` }}
                      transition={{
                        duration: 1.1,
                        delay: 0.3,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      {!reduce && (
                        <motion.span
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent"
                          initial={{ x: "-100%" }}
                          animate={{ x: "100%" }}
                          transition={{
                            duration: 0.9,
                            delay: 1.3,
                          }}
                        />
                      )}
                    </motion.div>
                  </div>
                  <p className={`mt-2 text-right text-xs ${MUTED}`}>
                    {currentGroup.progressNote}
                  </p>
                </div>
              </div>
            </div>
          </motion.section>

          {/* ── Список уроков (как Talabalar-секция) ── */}
          <motion.section
            variants={rise}
            className={`${CARD} @container overflow-hidden rounded-[32px]`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="grid size-12 place-items-center rounded-xl border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]">
                  <BookOpen className="size-5" aria-hidden="true" />
                </span>
                <h2 className="font-heading text-xl font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-2xl">
                  Darslar ro'yxati
                </h2>
              </div>
              <p className={`text-sm ${MUTED}`}>
                {lessons.filter((l) => l.status === "done").length} /{" "}
                {lessons.length} tugallangan
              </p>
            </div>

            {(groupsError || actionError) && (
              <p
                role="alert"
                className="mx-5 mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-500 sm:mx-6"
              >
                {actionError ||
                  "Guruhlarni yuklab bo'lmadi (server/API xatosi). Backend yangilanganini va ishlayotganini tekshiring."}
              </p>
            )}

            <motion.ul
              variants={stagger}
              className="space-y-4 px-5 pb-5 sm:px-6 sm:pb-6"
            >
              {lessons.map((lesson) => (
                <LessonRow
                  key={lesson.id}
                  lesson={lesson}
                  reduce={reduce}
                  onAdvance={() => advanceLesson(lesson.id)}
                  onOpenMaterial={() => openMaterial(lesson.id)}
                />
              ))}
            </motion.ul>
          </motion.section>
        </motion.div>

        <AddNewMaterail
          open={materialOpen}
          onClose={() => setMaterialOpen(false)}
          nextIndex={`8.${lessons.length + 1}`}
          onSave={async (data) => {
            setActionError(null);
            if (!activeGroupId) {
              setActionError(
                "Dars qo'shish uchun guruh topilmadi. Avval guruhlar yuklanganini tekshiring.",
              );
              setMaterialOpen(false);
              return;
            }
            try {
              await createLessonMutation.mutateAsync({
                groupId: activeGroupId,
                payload: {
                  lesson_number: data.index,
                  title: data.topic,
                  video_file: data.video,
                  status: "current",
                },
              });
            } catch {
              setActionError(
                "Video darsni yuklashda xatolik yuz berdi. Backend va fayl formatini tekshiring.",
              );
            }
            setMaterialOpen(false);
          }}
        />
      </main>
    </MotionConfig>
  );
};

export default TeacherLessonsPage;
