import { useState, useEffect } from "react";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  type Variants,
} from "framer-motion";
import {
  FileText,
  Clock,
  Paperclip,
  ExternalLink,
  CheckCircle2,
  Code2,
  ArrowUpRight,
  ClipboardList,
  BookOpen,
} from "lucide-react";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Button } from "../../shared/ui/Button/Button";

const SPRING = { type: "spring", stiffness: 400, damping: 26 } as const;

const HOMEWORKS = [
  {
    id: 1,
    title: "1. REST API auth endpointlar yaratish",
    description:
      "JWT authentication va foydalanuvchi rollari (Admin, Student, Teacher)",
    deadline: "15-dekabr, 23:59",
    status: "pending",
    score: null,
  },
  {
    id: 2,
    title: "2. PostgreSQL indeks qo'shish va tekshirish",
    description:
      "EXPLAIN ANALYZE yordamida so'rovlarni tahlil qilish va indekslarni sozlash",
    deadline: "15-dekabr, 23:59",
    status: "checked",
    file: null,
    score: "95/100 ball",
  },
  {
    id: 3,
    title: "3. Docker compose bilan loyihani ishga tushirish",
    description:
      "Django, PostgreSQL va Redis containerlarini bitta tarmoqda ulash",
    deadline: "18-dekabr",
    status: "pending",
    file: null,
    score: null,
  },
];

const EXTERNAL_TASKS = [
  {
    id: 1,
    title: "Two Sum & Hash Map optimizatsiyasi",
    link: "leetcode.com/problems/two-sum/",
  },
  {
    id: 2,
    title: "Massivlar va ikkilik qidiruv (Binary Search)",
    link: "kep.uz/practice/problems/142",
  },
  {
    id: 3,
    title: "Reverse Linked List",
    link: "leetcode.com/problems/reverse-linked-list/",
  },
  {
    id: 4,
    title: "Eng katta umumiy bo'luvchi (GCD)",
    difficulty: "Matematika",
    link: "kep.uz/practice/problems/54",
  },
];

const DIFFICULTY: Record<string, string> = {
  Easy: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  Medium: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
};
const DIFFICULTY_DEFAULT =
  "bg-[var(--settings-bg)] text-[var(--settings-text-muted)] border-[var(--settings-border)]";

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

type Homework = (typeof HOMEWORKS)[number];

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
          className={`mt-1 flex size-5 shrink-0 items-center justify-center rounded-md border-2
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

      {task.file && (
        <div className="relative z-20 mb-4 ml-8">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            transition={SPRING}
            className="inline-flex max-w-full items-center gap-2 rounded-[12px]
                       border border-[var(--settings-border)]
                       ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                       bg-[var(--settings-card)] px-3 py-1.5 text-xs font-medium
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(0,0,0,0.10)]
                       transition-colors hover:border-[#00b533]/50"
          >
            <FileText className="size-4 shrink-0 text-red-500" />
            <span className="shrink-0 text-[var(--settings-text-muted)]"></span>
          </motion.button>
        </div>
      )}
    </motion.article>
  );
}

export default function TasksPage() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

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
                Vazifalar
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
                      Uyga vazifalar
                    </Heading>
                  </div>

                  <div className="relative space-y-3 p-3 sm:p-4">
                    {HOMEWORKS.map((task, index) => (
                      <HomeworkCard key={task.id} task={task} index={index} />
                    ))}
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
                      Masalalar
                    </Heading>
                  </div>

                  <ul className="divide-y divide-[var(--settings-border)]">
                    {EXTERNAL_TASKS.map((task, index) => (
                      <motion.li
                        key={task.id}
                        initial={{ opacity: 0, x: 14 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{ delay: index * 0.08 }}
                        className="group p-5 transition-colors hover:bg-[var(--settings-bg)]/50 sm:p-6"
                      >
                        <h3 className="mb-2 break-words text-sm font-bold tracking-[-0.01em] sm:text-base">
                          {task.title}
                        </h3>
                        <p className="mb-4 flex flex-wrap items-center gap-2 text-xs text-[var(--settings-text-muted)]"></p>

                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                          <div
                            className="flex min-w-0 flex-1 items-center gap-2 rounded-[14px]
                                          border border-[var(--settings-border)]
                                          ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                                          bg-[var(--settings-bg)] px-3 py-2
                                          text-xs font-medium text-[var(--settings-text-muted)]
                                          shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
                          >
                            <Paperclip className="size-4 shrink-0" />
                            <span className="truncate">{task.link}</span>
                            <ExternalLink className="ml-auto size-3.5 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                          </div>

                          <motion.div
                            whileTap={{ scale: 0.96 }}
                            transition={SPRING}
                            className="shrink-0"
                          ></motion.div>
                        </div>
                      </motion.li>
                    ))}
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
