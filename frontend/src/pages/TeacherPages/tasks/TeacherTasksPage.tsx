// src/pages/teacher/TeacherTasksPage.tsx
import { memo, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type Variants,
} from "framer-motion";
import {
  ClipboardList,
  Plus,
  Code2,
  Circle,
  CheckCircle2,
  ExternalLink,
  Users,
  ChevronDown,
  Check,
  Trash2,
  Loader2,
} from "lucide-react";

import AddNewTask from "./ui/AddNewTask";
import AddLogicTasks from "./ui/AddLogicTasks";
import HomeworkSubmissionsModal from "./ui/HomeworkSubmissionsModal";
import ProblemCompletionsModal from "./ui/ProblemCompletionsModal";
import {
  useCreateHomeworkMutation,
  useCreateProblemMutation,
  useDeleteHomeworkMutation,
  useDeleteProblemMutation,
  useTeacherGroups,
  useTeacherHomeworksQuery,
  useTeacherProblemsQuery,
} from "../../../features/teacher-dashboard/models/teacherDashboard.queries";
const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { type: "spring", stiffness: 380, damping: 28 } as const;

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.03 } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 16, scale: 0.98 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.5, ease: EASE },
  },
};

interface HomeworkItem {
  id: string;
  title: string;
  group: string;
  description: string;
  deadline: string;
  maxScore: number;
  completed: number;
  total: number;
  status: "open" | "active" | "upcoming";
}

interface ProblemItem {
  id: string;
  title: string;
  difficulty: "Oson" | "O'rta" | "Qiyin";
  points: number;
  solved: number;
  total: number;
  url: string;
}

/* Стеклянная панель с conic-рамкой, spotlight, бликом и 3D-наклоном */
const GlassPanel = memo(function GlassPanel({
  children,
  reduce,
  className = "",
}: {
  children: React.ReactNode;
  reduce: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const mx = useMotionValue(-300);
  const my = useMotionValue(-300);
  const tiltX = useMotionValue(0);

  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(tiltY, { stiffness: 260, damping: 24 });
  const spotlight = useMotionTemplate`radial-gradient(320px circle at ${mx}px ${my}px, var(--pdp-card-shine), transparent 70%)`;

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  const handleMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const el = ref.current;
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
      tiltX.set((0.5 - y / r.height) * 2.5);
    });
  };

  const handleLeave = () => {
    mx.set(-300);
    my.set(-300);
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <motion.section
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      variants={cardVariants}
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
      className={`group relative overflow-hidden rounded-[32px] p-px
                  [transform-style:preserve-3d] ${className}`}
    >
      {!reduce && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid place-items-center
                     opacity-0 transition-opacity duration-700 group-hover:opacity-100"
        >
          <span
            className="block size-[180%] shrink-0
                       bg-[conic-gradient(from_0deg,transparent_0_70%,var(--pdp-card-accent)_90%,var(--pdp-card-accent)_100%)]
                       animate-[spin_6s_linear_infinite]
                       [animation-play-state:paused] group-hover:[animation-play-state:running]
                       will-change-transform"
          />
        </span>
      )}

      <div
        className="relative overflow-hidden rounded-[31px]
                   border border-[var(--pdp-card-border)]
                   bg-[var(--pdp-card-bg)] p-5 sm:p-6
                   shadow-[var(--pdp-stat-shadow)]
                   transition-[border-color,box-shadow] duration-300
                   group-hover:border-[var(--pdp-card-hover-br)]
                   group-hover:shadow-[var(--pdp-card-hover-sh)]"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 size-56 rounded-full
                     blur-2xl opacity-45 transition-transform duration-700
                     group-hover:scale-125"
          style={{
            background:
              "radial-gradient(closest-side, rgba(34,197,94,0.28), transparent)",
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
                       -translate-x-full group-hover:translate-x-[420%]
                       transition-transform duration-[1000ms] ease-out
                       bg-gradient-to-r from-transparent via-[var(--pdp-card-shine)] to-transparent"
          />
        )}

        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px
                     bg-gradient-to-r from-transparent via-white/40 to-transparent
                     dark:via-white/15"
        />

        <div className="relative z-10">{children}</div>
      </div>
    </motion.section>
  );
});

const HomeworkCard = memo(function HomeworkCard({
  item,
  reduce,
  onOpenSubmissions,
  onDelete,
  isDeleting,
}: {
  item: HomeworkItem;
  reduce: boolean;
  onOpenSubmissions: (id: number) => void;
  onDelete: (id: number) => void;
  isDeleting: boolean;
}) {
  const isActive = item.status === "active";

  const cardRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const mx = useMotionValue(-300);
  const my = useMotionValue(-300);
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(tiltY, { stiffness: 260, damping: 24 });
  const spotlight = useMotionTemplate`radial-gradient(280px circle at ${mx}px ${my}px, var(--pdp-card-shine), transparent 70%)`;

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const el = cardRef.current;
    if (!el || rafRef.current) return;
    const { clientX, clientY } = e;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const r = el.getBoundingClientRect();
      const x = clientX - r.left;
      const y = clientY - r.top;
      mx.set(x);
      my.set(y);
      tiltY.set((x / r.width - 0.5) * 3);
      tiltX.set((0.5 - y / r.height) * 3);
    });
  };

  const handleLeave = () => {
    mx.set(-300);
    my.set(-300);
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      variants={cardVariants}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onClick={() => onOpenSubmissions(Number(item.id))}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpenSubmissions(Number(item.id));
        }
      }}
      whileHover={reduce ? undefined : { y: -4 }}
      transition={SPRING}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      className="group relative cursor-pointer overflow-hidden rounded-[24px] p-px
                 [transform-style:preserve-3d]"
    >
      {!reduce && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 grid place-items-center
                      transition-opacity duration-500 group-hover:opacity-100
                      ${isActive ? "opacity-80" : "opacity-0"}`}
        >
          <span
            className="block size-[240%] shrink-0
                       bg-[conic-gradient(from_0deg,transparent_0_68%,var(--pdp-card-accent)_88%,var(--pdp-card-accent)_100%)]
                       animate-[spin_4s_linear_infinite]
                       will-change-transform"
          />
        </span>
      )}

      <div
        className={`relative overflow-hidden rounded-[23px] border
                    bg-[var(--pdp-stat-bg)] p-5 sm:p-6
                    shadow-[var(--pdp-stat-shadow)]
                    transition-[border-color,box-shadow] duration-300
                    group-hover:shadow-[var(--pdp-card-hover-sh)]
                    ${
                      isActive
                        ? "border-[var(--pdp-lib-accent-fg)]/50"
                        : "border-[var(--pdp-card-border)] group-hover:border-[var(--pdp-card-hover-br)]"
                    }`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-12 size-44 rounded-full
                     blur-2xl opacity-45 transition-transform duration-700
                     group-hover:scale-150"
          style={{
            background: isActive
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
                       -translate-x-full group-hover:translate-x-[420%]
                       transition-transform duration-[1000ms] ease-out
                       bg-gradient-to-r from-transparent via-[var(--pdp-card-shine)] to-transparent"
          />
        )}

        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-0 h-px
                     bg-gradient-to-r from-transparent via-white/40 to-transparent
                     dark:via-white/15"
        />

        <div className="relative z-10 flex items-start gap-4">
          <span className="mt-0.5 shrink-0">
            {isActive ? (
              <CheckCircle2
                className="size-6 text-[var(--pdp-lib-accent-fg)]"
                aria-hidden="true"
              />
            ) : (
              <Circle
                className="size-6 text-[var(--pdp-stat-fg-muted)]"
                aria-hidden="true"
              />
            )}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <p className="min-w-0 break-words text-base font-bold leading-snug tracking-[-0.02em] text-[var(--foreground)] sm:text-lg">
                {item.title}
              </p>
              <div className="flex shrink-0 items-center gap-2">
                <span className="rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-3 py-1 text-xs font-semibold text-[var(--pdp-stat-fg-muted)]">
                  {item.group}
                </span>
                <button
                  type="button"
                  disabled={isDeleting}
                  aria-label={`${item.title} vazifasini o'chirish`}
                  title="Vazifani o'chirish"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(Number(item.id));
                  }}
                  onKeyDown={(e) => e.stopPropagation()}
                  className="pdp-focus grid size-8 place-items-center rounded-xl border border-red-500/30 bg-red-500/10 text-red-500 transition-colors hover:border-red-500/60 hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isDeleting ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Trash2 className="size-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <p className="mt-1.5 text-sm text-[var(--pdp-stat-fg-muted)]">
              {item.description}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
});

const ProblemRow = memo(function ProblemRow({
  item,
  reduce,
  onOpenCompletions,
  onDelete,
  isDeleting,
}: {
  item: ProblemItem;
  reduce: boolean;
  onOpenCompletions: (id: number) => void;
  onDelete: (id: number) => void;
  isDeleting: boolean;
}) {
  const diff =
    item.difficulty === "O'rta"
      ? {
          bg: "rgba(245,158,11,0.14)",
          fg: "#f59e0b",
          br: "rgba(245,158,11,0.3)",
        }
      : item.difficulty === "Qiyin"
        ? {
            bg: "rgba(239,68,68,0.14)",
            fg: "#ef4444",
            br: "rgba(239,68,68,0.3)",
          }
        : {
            bg: "rgba(34,197,94,0.14)",
            fg: "var(--pdp-lib-accent-fg)",
            br: "var(--pdp-lib-accent-fg)",
          };

  const pct = Math.round((item.solved / Math.max(item.total, 1)) * 100);

  const rowRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const mx = useMotionValue(-300);
  const my = useMotionValue(-300);
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(tiltY, { stiffness: 260, damping: 24 });
  const spotlight = useMotionTemplate`radial-gradient(280px circle at ${mx}px ${my}px, var(--pdp-card-shine), transparent 70%)`;

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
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
      tiltY.set((x / r.width - 0.5) * 3);
      tiltX.set((0.5 - y / r.height) * 3);
    });
  };

  const handleLeave = () => {
    mx.set(-300);
    my.set(-300);
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <motion.div
      ref={rowRef}
      variants={cardVariants}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      whileHover={reduce ? undefined : { y: -4 }}
      transition={SPRING}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      className="group relative overflow-hidden rounded-[24px] p-px
                 [transform-style:preserve-3d]"
    >
      {!reduce && (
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

      <div className="relative overflow-hidden rounded-[23px] border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] p-5 shadow-[var(--pdp-stat-shadow)] transition-[border-color,box-shadow] duration-300 group-hover:border-[var(--pdp-card-hover-br)] group-hover:shadow-[var(--pdp-card-hover-sh)]">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-12 size-44 rounded-full blur-2xl opacity-45 transition-transform duration-700 group-hover:scale-150"
          style={{
            background:
              "radial-gradient(closest-side, var(--pdp-card-glow-a), transparent)",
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
            className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 -translate-x-full group-hover:translate-x-[420%] transition-transform duration-[1000ms] ease-out bg-gradient-to-r from-transparent via-[var(--pdp-card-shine)] to-transparent"
          />
        )}

        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent dark:via-white/15"
        />

        <div className="relative z-10">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <p className="text-base font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-lg">
                  {item.title}
                </p>
                <span
                  className="rounded-full border px-2.5 py-1 text-xs font-semibold"
                  style={{
                    backgroundColor: diff.bg,
                    color: diff.fg,
                    borderColor: diff.br,
                  }}
                >
                  {item.difficulty}
                </span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 text-sm font-semibold">
              <button
                type="button"
                onClick={() => onOpenCompletions(Number(item.id))}
                title="Yechgan va yechmagan o'quvchilarni ko'rish"
                className="pdp-focus cursor-pointer rounded-xl border border-transparent px-2.5 py-1 tabular-nums text-[var(--pdp-stat-fg-muted)] transition-colors hover:border-[var(--pdp-lib-accent-fg)]/40 hover:bg-[var(--pdp-lib-accent-soft)] hover:text-[var(--pdp-lib-accent-fg)]"
              >
                {item.solved}/{item.total} yechdi
              </button>
              <button
                type="button"
                disabled={isDeleting}
                aria-label={`${item.title} masalasini o'chirish`}
                title="Masalani o'chirish"
                onClick={() => onDelete(Number(item.id))}
                className="pdp-focus grid size-8 place-items-center rounded-xl border border-red-500/30 bg-red-500/10 text-red-500 transition-colors hover:border-red-500/60 hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isDeleting ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Trash2 className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Прогресс решения */}
          <div className="mt-4">
            <div
              className="relative h-2.5 w-full overflow-hidden rounded-full
                         bg-[var(--pdp-hw-track)]
                         shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)]"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
              aria-label={`${item.title} solved`}
            >
              <motion.div
                className="relative h-full overflow-hidden rounded-full
                           bg-[var(--pdp-lib-accent-fg)]
                           shadow-[0_0_10px_var(--pdp-lib-accent-fg)]"
                style={{ transformOrigin: "left center" }}
                initial={reduce ? false : { scaleX: 0 }}
                animate={{ scaleX: pct / 100 }}
                transition={{ duration: 0.9, ease: EASE, delay: 0.15 }}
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
          </div>

          <motion.a
            href={`https://${item.url}`}
            target="_blank"
            rel="noreferrer"
            whileHover={reduce ? undefined : { y: -2 }}
            transition={SPRING}
            className="pdp-focus mt-4 flex items-center justify-between gap-3 rounded-xl
                       border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)]
                       px-4 py-2.5 text-sm text-[var(--pdp-stat-fg-muted)]
                       ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                       transition-[border-color,color] duration-300
                       hover:border-[var(--pdp-card-hover-br)]
                       hover:text-[var(--pdp-lib-accent-fg)]
                       focus-visible:outline-2 focus-visible:outline-offset-2
                       focus-visible:outline-[var(--pdp-card-ring)]"
          >
            <span className="inline-flex items-center gap-2 truncate">
              <Code2 className="size-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.url}</span>
            </span>
            <ExternalLink className="size-4 shrink-0" aria-hidden="true" />
          </motion.a>
        </div>
      </div>
    </motion.div>
  );
});

const TeacherTasksPage = () => {
  const reduce = useReducedMotion() ?? false;
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [logicModalOpen, setLogicModalOpen] = useState(false);
  const [groupMenuOpen, setGroupMenuOpen] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState<number | undefined>(
    undefined,
  );
  const groupMenuRef = useRef<HTMLDivElement>(null);
  const { data: groupsList = [], isError: groupsError } = useTeacherGroups();
  const { data: hwData = [], isError: hwError } =
    useTeacherHomeworksQuery(selectedGroupId);
  const { data: probData = [], isError: probError } = useTeacherProblemsQuery();
  const createHomeworkMutation = useCreateHomeworkMutation();
  const createProblemMutation = useCreateProblemMutation();
  const deleteHomeworkMutation = useDeleteHomeworkMutation();
  const deleteProblemMutation = useDeleteProblemMutation();
  const [deletingHwId, setDeletingHwId] = useState<number | null>(null);
  const [deletingProblemId, setDeletingProblemId] = useState<number | null>(
    null,
  );
  const [actionError, setActionError] = useState<string | null>(null);
  const [gradingHomeworkId, setGradingHomeworkId] = useState<number | null>(
    null,
  );
  const [viewingProblemId, setViewingProblemId] = useState<number | null>(null);

  const handleDeleteHomework = async (homeworkId: number) => {
    setActionError(null);
    setDeletingHwId(homeworkId);
    try {
      await deleteHomeworkMutation.mutateAsync(homeworkId);
      if (gradingHomeworkId === homeworkId) {
        setGradingHomeworkId(null);
      }
    } catch {
      setActionError("Uyga vazifani o'chirishda xatolik yuz berdi.");
    } finally {
      setDeletingHwId(null);
    }
  };

  const handleDeleteProblem = async (taskId: number) => {
    setActionError(null);
    setDeletingProblemId(taskId);
    try {
      await deleteProblemMutation.mutateAsync(taskId);
      if (viewingProblemId === taskId) {
        setViewingProblemId(null);
      }
    } catch {
      setActionError("Masalani o'chirishda xatolik yuz berdi.");
    } finally {
      setDeletingProblemId(null);
    }
  };

  useEffect(() => {
    if (!groupMenuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (
        groupMenuRef.current &&
        !groupMenuRef.current.contains(e.target as Node)
      ) {
        setGroupMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setGroupMenuOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [groupMenuOpen]);

  const selectedGroupLabel =
    selectedGroupId !== undefined
      ? (groupsList.find((g) => g.id === selectedGroupId)?.name ?? "Guruh")
      : "Guruh";

  const homeworkList: HomeworkItem[] = hwData.map((h) => ({
    id: String(h.id),
    title: h.title,
    group: h.group_name,
    description: h.description,
    deadline: new Date(h.deadline).toLocaleString("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
    maxScore: h.max_score,
    completed: h.completed_count,
    total: h.total_students || 1,
    status: h.status === "closed" ? "open" : h.status,
  }));

  const problemList: ProblemItem[] = probData.map((p) => ({
    id: String(p.id),
    title: p.title,
    difficulty:
      p.difficulty === "Easy"
        ? "Oson"
        : p.difficulty === "Hard"
          ? "Qiyin"
          : "O'rta",
    points: p.coin_reward,
    solved: p.solved_count,
    total: p.total_students || 1,
    url: p.link.replace(/^https?:\/\//, ""),
  }));

  return (
    <main className="pdp-app-bg relative isolate min-h-screen w-full overflow-hidden px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
      {/* фоновые свечения */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        {[
          {
            pos: "-left-32 -top-40",
            color: "var(--pdp-card-glow-a)",
            x: 80,
            y: 50,
          },
          {
            pos: "-bottom-48 -right-32",
            color: "var(--pdp-card-glow-b)",
            x: -70,
            y: -45,
          },
        ].map((b) => (
          <motion.div
            key={b.pos}
            className={`absolute size-[600px] rounded-full opacity-40 blur-[120px] ${b.pos}`}
            style={{
              background: `radial-gradient(closest-side, ${b.color}, transparent)`,
            }}
            animate={
              reduce
                ? undefined
                : { x: [0, b.x, 0], y: [0, b.y, 0], scale: [1, 1.15, 1] }
            }
            transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
      </div>
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 sm:gap-7">
        {/* Header */}
        <motion.header
          initial={reduce ? false : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="relative z-30 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="flex items-start gap-4">
            <span
              className="grid size-14 shrink-0 place-items-center rounded-2xl border
                 border-[var(--pdp-lib-accent-fg)]/30
                 bg-[var(--pdp-lib-accent-soft)]
                 text-[var(--pdp-lib-accent-fg)]
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)]"
            >
              <ClipboardList className="size-6" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-heading text-3xl font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-4xl">
                Vazifalar
              </h1>
              <p className="mt-2 text-sm text-[var(--pdp-stat-fg-muted)] sm:text-base">
                Uyga vazifalar va algoritmik masalalar ro'yxatini boshqarish
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Guruh tanlash dropdown */}
            <div ref={groupMenuRef} className="relative">
              <motion.button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={groupMenuOpen}
                onClick={() => setGroupMenuOpen((v) => !v)}
                whileHover={reduce ? undefined : { y: -2, scale: 1.03 }}
                whileTap={reduce ? undefined : { scale: 0.97 }}
                transition={SPRING}
                className="pdp-focus inline-flex h-11 items-center gap-2 rounded-xl
                   border border-[var(--pdp-card-border)]
                   bg-[var(--pdp-card-bg)] px-4
                   text-sm font-semibold text-[var(--foreground)]
                   ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                   shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_6px_16px_-8px_rgba(0,0,0,0.35)]
                   transition-[border-color,color] duration-300
                   hover:border-[var(--pdp-card-hover-br)]
                   hover:text-[var(--pdp-lib-accent-fg)]
                   focus-visible:outline-2 focus-visible:outline-offset-2
                   focus-visible:outline-[var(--pdp-card-ring)]"
              >
                <Users
                  className="size-5 text-[var(--pdp-lib-accent-fg)]"
                  aria-hidden="true"
                />
                <span>{selectedGroupLabel}</span>
                <ChevronDown
                  className={`size-4 transition-transform duration-200 ${groupMenuOpen ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </motion.button>

              <AnimatePresence>
                {groupMenuOpen && (
                  <motion.ul
                    role="listbox"
                    aria-label="Guruhni tanlash"
                    initial={
                      reduce ? false : { opacity: 0, y: -8, scale: 0.96 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={
                      reduce ? undefined : { opacity: 0, y: -6, scale: 0.96 }
                    }
                    transition={SPRING}
                    className="absolute right-0 z-[70] mt-2 min-w-[220px] overflow-hidden rounded-2xl
                       border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] p-2
                       shadow-[0_16px_40px_-12px_rgba(0,0,0,0.45)] backdrop-blur-xl"
                  >
                    <li
                      role="option"
                      aria-selected={selectedGroupId === undefined}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedGroupId(undefined);
                          setGroupMenuOpen(false);
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-colors ${
                          selectedGroupId === undefined
                            ? "bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]"
                            : "text-[var(--foreground)] hover:bg-[var(--pdp-nav-hover-bg)]"
                        }`}
                      >
                        <span>Barcha guruhlar</span>
                        {selectedGroupId === undefined && (
                          <Check
                            className="size-4 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    </li>
                    {groupsList.map((g) => (
                      <li
                        key={g.id}
                        role="option"
                        aria-selected={selectedGroupId === g.id}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedGroupId(g.id);
                            setGroupMenuOpen(false);
                          }}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-colors ${
                            selectedGroupId === g.id
                              ? "bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]"
                              : "text-[var(--foreground)] hover:bg-[var(--pdp-nav-hover-bg)]"
                          }`}
                        >
                          <span className="truncate">{g.name}</span>
                          {selectedGroupId === g.id && (
                            <Check
                              className="size-4 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>

            <motion.button
              type="button"
              onClick={() => setTaskModalOpen(true)}
              whileHover={reduce ? undefined : { y: -2, scale: 1.03 }}
              whileTap={reduce ? undefined : { scale: 0.97 }}
              transition={SPRING}
              className="pdp-focus inline-flex h-11 items-center gap-2 rounded-xl
                 border border-[var(--pdp-lib-accent-fg)]/40
                 bg-[var(--pdp-lib-accent-soft)] px-4
                 text-sm font-semibold text-[var(--pdp-lib-accent-fg)]
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)]
                 transition-[border-color,background-color] duration-300
                 hover:border-[var(--pdp-card-hover-br)]
                 focus-visible:outline-2 focus-visible:outline-offset-2
                 focus-visible:outline-[var(--pdp-card-ring)]"
            >
              <Plus className="size-5" aria-hidden="true" />
              Yangi vazifa yaratish
            </motion.button>
            <motion.button
              type="button"
              onClick={() => setLogicModalOpen(true)}
              whileHover={reduce ? undefined : { y: -2, scale: 1.03 }}
              whileTap={reduce ? undefined : { scale: 0.97 }}
              transition={SPRING}
              className="pdp-focus inline-flex h-11 items-center gap-2 rounded-xl
                 border border-[var(--pdp-card-border)]
                 bg-[var(--pdp-card-bg)] px-4
                 text-sm font-semibold text-[var(--foreground)]
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_6px_16px_-8px_rgba(0,0,0,0.35)]
                 transition-[border-color,color] duration-300
                 hover:border-[var(--pdp-card-hover-br)]
                 hover:text-[var(--pdp-lib-accent-fg)]
                 focus-visible:outline-2 focus-visible:outline-offset-2
                 focus-visible:outline-[var(--pdp-card-ring)]"
            >
              <Plus className="size-5" aria-hidden="true" />
              Masala yaratish
            </motion.button>
          </div>
        </motion.header>

        {/* white line */}
        <span
          aria-hidden
          className="mb-6 block h-px w-full bg-gradient-to-r from-transparent via-white/25 to-transparent"
        />
        {/* Two columns */}
        {(groupsError || hwError || probError || actionError) && (
          <p
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-500"
          >
            {actionError ||
              "Vazifalarni yuklab bo'lmadi (server/API xatosi). Backend ishlayotganini tekshiring."}
          </p>
        )}

        <motion.div
          variants={listVariants}
          initial={reduce ? false : "hidden"}
          animate="show"
          className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6"
        >
          {/* Left: Homework */}
          <GlassPanel reduce={reduce}>
            <div className="mb-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className="grid size-12 place-items-center rounded-xl border
                             border-[var(--pdp-lib-accent-fg)]/30
                             bg-[var(--pdp-lib-accent-soft)]
                             text-[var(--pdp-lib-accent-fg)]"
                >
                  <ClipboardList className="size-5" aria-hidden="true" />
                </span>
                <h2 className="font-heading text-xl font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-2xl">
                  Uyga vazifalar
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] px-3 py-1.5 text-sm font-medium text-[var(--pdp-stat-fg-muted)]">
                {homeworkList.length} ta topshiriq
              </span>
            </div>

            <motion.div
              variants={listVariants}
              initial={reduce ? false : "hidden"}
              animate="show"
              className="space-y-4"
            >
              {homeworkList.map((item) => (
                <HomeworkCard
                  key={item.id}
                  item={item}
                  reduce={reduce}
                  onOpenSubmissions={setGradingHomeworkId}
                  onDelete={handleDeleteHomework}
                  isDeleting={deletingHwId === Number(item.id)}
                />
              ))}
            </motion.div>
          </GlassPanel>

          {/* Right: Problems */}
          <GlassPanel reduce={reduce}>
            <div className="mb-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className="grid size-12 place-items-center rounded-xl border
                             border-[var(--pdp-lib-accent-fg)]/30
                             bg-[var(--pdp-lib-accent-soft)]
                             text-[var(--pdp-lib-accent-fg)]"
                >
                  <Code2 className="size-5" aria-hidden="true" />
                </span>
                <h2 className="font-heading text-xl font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-2xl">
                  Masalalar (LeetCode & kep.uz)
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] px-3 py-1.5 text-sm font-medium text-[var(--pdp-stat-fg-muted)]">
                {problemList.length} ta masala
              </span>
            </div>

            <motion.div
              variants={listVariants}
              initial={reduce ? false : "hidden"}
              animate="show"
              className="space-y-4"
            >
              {problemList.map((item) => (
                <ProblemRow
                  key={item.id}
                  item={item}
                  reduce={reduce}
                  onOpenCompletions={setViewingProblemId}
                  onDelete={handleDeleteProblem}
                  isDeleting={deletingProblemId === Number(item.id)}
                />
              ))}
            </motion.div>
          </GlassPanel>
        </motion.div>
      </div>
      <HomeworkSubmissionsModal
        homeworkId={gradingHomeworkId}
        onClose={() => setGradingHomeworkId(null)}
      />
      <ProblemCompletionsModal
        taskId={viewingProblemId}
        onClose={() => setViewingProblemId(null)}
      />
      <AddNewTask
        open={taskModalOpen}
        groups={groupsList.map((g) => g.name)}
        onClose={() => setTaskModalOpen(false)}
        onSave={async (data) => {
          setActionError(null);
          const targetGroup =
            groupsList.find((g) => g.name === data.group) || groupsList[0];
          if (!targetGroup) {
            setActionError(
              "Vazifa qo'shish uchun guruh topilmadi. Avval guruhlar yuklanganini tekshiring.",
            );
            setTaskModalOpen(false);
            return;
          }
          try {
            const deadlineIso = new Date(
              Date.now() + 3 * 24 * 60 * 60 * 1000,
            ).toISOString();
            for (const taskItem of data.tasks) {
              await createHomeworkMutation.mutateAsync({
                group_id: targetGroup.id,
                title: taskItem.title,
                description: taskItem.description,
                deadline: deadlineIso,
              });
            }
          } catch (err: unknown) {
            const resp = (
              err as {
                response?: {
                  data?: {
                    detail?: string;
                    error?: { message?: string };
                    description?: string[];
                    title?: string[];
                  };
                };
              }
            )?.response?.data;
            const detail =
              resp?.error?.message ||
              resp?.detail ||
              resp?.title?.[0] ||
              resp?.description?.[0];
            setActionError(
              detail || "Uyga vazifani yaratishda xatolik yuz berdi.",
            );
          }
          setTaskModalOpen(false);
        }}
      />
      <AddLogicTasks
        open={logicModalOpen}
        onClose={() => setLogicModalOpen(false)}
        onSave={async (data) => {
          setActionError(null);
          try {
            const rawUrl = data.url.trim();
            const normalizedUrl = /^https?:\/\//i.test(rawUrl)
              ? rawUrl
              : `https://${rawUrl}`;
            await createProblemMutation.mutateAsync({
              group_id: selectedGroupId ?? groupsList[0]?.id,
              title: data.title,
              platform: (["leetcode", "kep", "custom"].includes(data.platform)
                ? data.platform
                : "custom") as "leetcode" | "kep" | "custom",
              difficulty: data.difficulty,
              link: normalizedUrl,
              coin_reward: 0,
            });
          } catch {
            setActionError("Masalani yaratishda xatolik yuz berdi.");
          }
          setLogicModalOpen(false);
        }}
      />
    </main>
  );
};

export default TeacherTasksPage;
