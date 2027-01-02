import { useState, useMemo } from "react";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  type Variants,
} from "framer-motion";
import {
  Paperclip,
  ExternalLink,
  CheckCircle2,
  Code2,
  ClipboardList,
  BookOpen,
} from "lucide-react";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";
import { safeUrl } from "../../../shared/utils/safeUrl";
import {
  useCompleteProblemMutation,
  useStudentTasksQuery,
  useUncompleteProblemMutation,
} from "../../../shared/api/queries/student.queries";

const SPRING = { type: "spring", stiffness: 400, damping: 26 } as const;

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 260, damping: 24 },
  },
};

const TasksSkeleton = () => (
  <SkeletonTheme
    baseColor="var(--settings-border)"
    highlightColor="var(--settings-card)"
  >
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
      <div
        className="space-y-3 rounded-[28px] border border-[var(--settings-border)]
                      ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                      bg-[var(--settings-card)] p-4 sm:p-6
                      shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]"
      >
        <Skeleton height={32} width={200} />
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} height={150} borderRadius={20} />
        ))}
      </div>
      <div className="space-y-4 p-2">
        <Skeleton height={32} width={240} />
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} height={96} borderRadius={20} />
        ))}
      </div>
    </div>
  </SkeletonTheme>
);

function Heading({
  icon,
  color,
  children,
}: {
  icon: typeof Code2;
  color: string;
  children: string;
}) {
  const Icon = icon;
  return (
    <div className="flex items-center gap-3">
      <span
        className="rounded-[14px] border border-[var(--settings-border)]
                       ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                       bg-[var(--settings-bg)] p-2
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(0,0,0,0.10)]"
      >
        <Icon className={`size-5 ${color}`} />
      </span>
      <h2 className="min-w-0 break-words text-lg font-bold tracking-[-0.01em]">
        {children}
      </h2>
    </div>
  );
}

type Homework = {
  id: number;
  key: string;
  title: string;
  description: string;
  deadline: string;
  status: "pending" | "checked";
  score?: string;
};

function HomeworkCard({ task, index }: { task: Homework; index: number }) {
  const [checked, setChecked] = useState(task.status === "checked");

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 24,
        delay: index * 0.08,
      }}
      whileHover={{ y: -3 }}
      className={`group relative min-w-0 overflow-hidden rounded-[20px]
                  border bg-[var(--settings-bg)]/60 p-4
                  ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                  shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.06)]
                  transition-[border-color,box-shadow,transform] duration-300
                  sm:p-5
                  ${
                    checked
                      ? "border-[#00b533]/30"
                      : "border-[var(--settings-border)] hover:border-[#00b533]/30"
                  }`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-10"
      >
        <span
          className="absolute inset-y-0 -left-1/2 w-1/2 -translate-x-full -skew-x-12
                     bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                     transition-transform duration-[900ms] ease-out
                     group-hover:translate-x-[340%] motion-reduce:hidden"
        />
        <span
          className="absolute inset-0
                     bg-[radial-gradient(120%_120%_at_50%_0%,transparent_55%,rgba(0,0,0,0.18)_100%)]
                     opacity-70"
        />
      </span>

      {checked && (
        <motion.span
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          style={{ originY: 0 }}
          className="absolute inset-y-0 left-0 w-1 bg-[#00b533] z-20
                     shadow-[0_0_8px_#00b533]"
        />
      )}

      <div className="relative z-20 mb-3 flex items-start gap-3">
        <motion.button
          type="button"
          onClick={() => setChecked((prev) => !prev)}
          whileTap={{ scale: 0.85 }}
          transition={SPRING}
          aria-pressed={checked}
          aria-label={`${task.title} belgilash`}
          className={`mt-1 flex size-5 shrink-0 items-center justify-center rounded-full border-2
                      transition-colors cursor-pointer
                      ${
                        checked
                          ? "border-[#00b533] bg-[#00b533] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_2px_8px_rgba(0,181,51,0.3)]"
                          : "border-[var(--settings-text-muted)]"
                      }`}
        >
          {checked && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 500,
                damping: 18,
                delay: 0.05,
              }}
            >
              <CheckCircle2 className="size-3.5" />
            </motion.span>
          )}
        </motion.button>

        <div className="min-w-0 flex-1">
          <div className="relative mb-1 inline-block max-w-full">
            <h3 className="break-words text-sm font-bold leading-snug tracking-[-0.01em] sm:text-base">
              {task.title}
            </h3>
            <motion.span
              initial={false}
              animate={{ scaleX: checked ? 1 : 0 }}
              transition={{ duration: 0.45, ease: "easeInOut" }}
              style={{ originX: 0 }}
              className="pointer-events-none absolute left-0 top-1/2 h-[2px] w-full
                         -translate-y-1/2 rounded-full bg-current opacity-70"
            />
          </div>
          <p className="break-words text-xs leading-relaxed text-[var(--settings-text-muted)] sm:text-sm">
            {task.description}
          </p>
        </div>
      </div>

      {task.score && (
        <div className="relative z-20 mb-4 ml-8">
          <span className="inline-flex items-center gap-2 rounded-[12px] border border-[var(--settings-border)] bg-[var(--settings-card)] px-3 py-1.5 text-xs font-medium">
            <CheckCircle2 className="size-4 text-[#00b533]" />
            {task.score}
          </span>
        </div>
      )}
    </motion.article>
  );
}

export default function TasksPage() {
  const { t } = useLazyTranslation("studentTasks");
  const { data: res, isLoading } = useStudentTasksQuery();
  const completeProblemMutation = useCompleteProblemMutation();
  const uncompleteProblemMutation = useUncompleteProblemMutation();
  const [togglingProblemId, setTogglingProblemId] = useState<number | null>(
    null,
  );

  const handleToggleProblem = async (taskId: number, isCompleted: boolean) => {
    setTogglingProblemId(taskId);
    try {
      if (isCompleted) {
        await uncompleteProblemMutation.mutateAsync(taskId);
      } else {
        await completeProblemMutation.mutateAsync(taskId);
      }
    } finally {
      setTogglingProblemId(null);
    }
  };

  const homeworks = useMemo<Homework[]>(
    () =>
      (res?.homeworks ?? []).map((hw) => ({
        id: hw.id,
        key: `h${hw.id}`,
        title: hw.title,
        description: hw.description,
        deadline: hw.deadline,
        status: hw.status === "checked" ? "checked" : "pending",
        score: hw.score || undefined,
      })),
    [res],
  );

  const problems = useMemo(() => res?.external_tasks ?? [], [res]);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen bg-[var(--settings-bg)] p-4 text-[var(--settings-text)]
                      transition-colors duration-300 sm:p-8"
      >
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 border-b border-white/20 pb-4"
          >
            <div className="flex items-center gap-3">
              <span
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-[14px]
                 bg-[#00b533]/10 text-[#00b533]
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.08)]"
              >
                <BookOpen className="size-5" />
              </span>
              <h1 className="text-2xl font-bold tracking-[-0.02em] sm:text-3xl">
                {t("page.title")}
              </h1>
            </div>
          </motion.div>

          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="skeleton"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <TasksSkeleton />
              </motion.div>
            ) : (
              <motion.div
                key="content"
                variants={stagger}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2"
              >
                <motion.section
                  variants={rise}
                  className="relative min-w-0 overflow-hidden rounded-[28px]
                             border border-[var(--settings-border)]
                             ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                             bg-[var(--settings-card)]
                             shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                             before:pointer-events-none before:absolute before:inset-0
                             before:rounded-[inherit]
                             before:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                             after:pointer-events-none after:absolute after:inset-x-5 after:top-0
                             after:h-px after:bg-gradient-to-r after:from-transparent
                             after:via-white/25 after:to-transparent"
                >
                  <div
                    className="pointer-events-none absolute -right-20 -top-20 size-64
                                  rounded-full bg-[#00b533]/10 blur-[64px]"
                  />
                  <div className="relative border-b border-[var(--settings-border)] p-5 sm:p-6">
                    <Heading icon={ClipboardList} color="text-[#00b533]">
                      {t("sections.homework")}
                    </Heading>
                  </div>

                  <div className="relative space-y-3 p-3 sm:p-4">
                    {homeworks.length === 0 ? (
                      <p className="p-6 text-center text-sm text-[var(--settings-text-muted)]">
                        Hozircha uyga vazifa berilmagan.
                      </p>
                    ) : (
                      homeworks.map((task, index) => (
                        <HomeworkCard key={task.id} task={task} index={index} />
                      ))
                    )}
                  </div>
                </motion.section>

                <motion.section
                  variants={rise}
                  className="min-w-0 rounded-[28px]
                             border border-[var(--settings-border)]
                             ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                             bg-[var(--settings-card)]
                             shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                             before:pointer-events-none before:absolute before:inset-0
                             before:rounded-[inherit]
                             before:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                             after:pointer-events-none after:absolute after:inset-x-5 after:top-0
                             after:h-px after:bg-gradient-to-r after:from-transparent
                             after:via-white/25 after:to-transparent
                             relative overflow-hidden"
                >
                  <div className="border-b border-[var(--settings-border)] p-5 sm:p-6">
                    <Heading icon={Code2} color="text-blue-500">
                      {t("sections.problems")}
                    </Heading>
                  </div>

                  <ul className="divide-y divide-[var(--settings-border)]">
                    {problems.length === 0 ? (
                      <li className="p-6 text-center text-sm text-[var(--settings-text-muted)]">
                        Hozircha masalalar qo&apos;shilmagan.
                      </li>
                    ) : (
                      problems.map((task, index) => (
                        <motion.li
                          key={task.id}
                          initial={{ opacity: 0, x: 14 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true, amount: 0.3 }}
                          transition={{ delay: index * 0.06 }}
                          className="group p-5 transition-colors hover:bg-[var(--settings-bg)]/50 sm:p-6"
                        >
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                            <h3 className="break-words text-sm font-bold tracking-[-0.01em] sm:text-base">
                              {task.title}
                            </h3>
                            <span className="rounded-lg border border-[var(--settings-border)] bg-[var(--settings-bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--settings-text-muted)]">
                              {task.difficulty}
                            </span>
                          </div>

                          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <a
                              href={safeUrl(task.link) ?? "#"}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex min-w-0 flex-1 items-center gap-2 rounded-[14px]
                                         border border-[var(--settings-border)]
                                         ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                                         bg-[var(--settings-bg)] px-3 py-2
                                         text-xs font-medium text-[var(--settings-text-muted)]
                                         shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                                         transition-colors hover:border-[#00b533]/50"
                            >
                              <Paperclip className="size-4 shrink-0" />
                              <span className="truncate">{task.link}</span>
                              <ExternalLink className="ml-auto size-3.5 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                            </a>

                            <button
                              type="button"
                              disabled={togglingProblemId === task.id}
                              onClick={() =>
                                handleToggleProblem(task.id, task.is_completed)
                              }
                              aria-pressed={task.is_completed}
                              title={
                                task.is_completed
                                  ? "Qayta 'Bajarildi' holatiga qaytarish"
                                  : "Yechilgan deb belgilash"
                              }
                              className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                                task.is_completed
                                  ? "border-[#00b533]/35 bg-[#00b533]/12 text-[#26ae4d] hover:border-amber-500/40 hover:bg-amber-500/10 hover:text-amber-400"
                                  : "border-[var(--settings-border)] bg-[var(--settings-bg)] text-[var(--settings-text)] hover:border-[#00b533]/50 hover:text-[#26ae4d]"
                              }`}
                            >
                              <CheckCircle2 className="size-3.5" />
                              {task.is_completed ? "Yechilgan" : "Bajarildi"}
                            </button>
                          </div>
                        </motion.li>
                      ))
                    )}
                  </ul>
                </motion.section>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
