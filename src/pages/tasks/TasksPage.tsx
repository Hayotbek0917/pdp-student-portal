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
} from "lucide-react";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Button } from "../../shared/ui/Button/Button"; // Yo'lni tekshiring

// ─── Namuna ma'lumotlar ───
const HOMEWORKS = [
  {
    id: 1,
    title: "1. REST API auth endpointlar yaratish",
    description:
      "JWT authentication va foydalanuvchi rollari (Admin, Student, Teacher)",
    deadline: "15-dekabr, 23:59",
    status: "pending", // pending | checked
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
    platform: "LeetCode",
    difficulty: "Medium",
    link: "leetcode.com/problems/two-sum/",
    action: "LeetCode-da ochish",
  },
  {
    id: 2,
    title: "Massivlar va ikkilik qidiruv (Binary Search)",
    platform: "KEP.uz",
    difficulty: "Algoritmlar",
    link: "kep.uz/practice/problems/142",
    action: "KEP.uz-da ochish",
  },
  {
    id: 3,
    title: "Reverse Linked List",
    platform: "LeetCode",
    difficulty: "Easy",
    link: "leetcode.com/problems/reverse-linked-list/",
    action: "LeetCode-da ochish",
  },
  {
    id: 4,
    title: "Eng katta umumiy bo'luvchi (GCD)",
    platform: "KEP.uz",
    difficulty: "Matematika",
    link: "kep.uz/practice/problems/54",
    action: "KEP.uz-da ochish",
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
      <div className="space-y-3 rounded-3xl border border-[var(--settings-border)] bg-[var(--settings-card)] p-4 sm:p-6">
        <Skeleton height={32} width={200} />
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} height={150} borderRadius={16} />
        ))}
      </div>
      <div className="space-y-4 p-2">
        <Skeleton height={32} width={240} />
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} height={96} borderRadius={16} />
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
      <span className="rounded-xl border border-[var(--settings-border)] bg-[var(--settings-bg)] p-2">
        <Icon className={`size-5 ${color}`} />
      </span>
      <h2 className="min-w-0 break-words text-lg font-bold">{children}</h2>
    </div>
  );
}

// ─── Отдельный компонент карточки: useState вынесен сюда ───
type Homework = (typeof HOMEWORKS)[number];

function HomeworkCard({ task, index }: { task: Homework; index: number }) {
  const [manuallyChecked, setManuallyChecked] = useState(false);
  const checked = task.status === "checked" || manuallyChecked;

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
      className={`relative min-w-0 overflow-hidden rounded-2xl border bg-[var(--settings-bg)]/60 p-4 transition-colors sm:p-5 ${
        checked
          ? "border-[#00b533]/30"
          : "border-[var(--settings-border)] hover:border-[#00b533]/30"
      }`}
    >
      {checked && (
        <motion.span
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          style={{ originY: 0 }}
          className="absolute inset-y-0 left-0 w-1 bg-[#00b533]"
        />
      )}

      <div className="mb-3 flex items-start gap-3">
        {/* Чекбокс: можно включить, но нельзя выключить обратно */}
        <motion.button
          type="button"
          onClick={() => {
            if (!checked) setManuallyChecked(true); // только включение
          }}
          disabled={checked}
          whileTap={checked ? undefined : { scale: 0.85 }}
          className={`mt-1 flex size-5 shrink-0 items-center justify-center rounded-md border-2 transition-colors ${
            checked
              ? "border-[#00b533] bg-[#00b533] text-white"
              : "cursor-pointer border-[var(--settings-text-muted)]"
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
          {/* Заголовок с анимацией "прочтения" */}
          <div className="relative mb-1 inline-block max-w-full">
            <h3 className="break-words text-sm font-bold leading-snug sm:text-base">
              {task.title}
            </h3>
            <motion.span
              initial={false}
              animate={{ scaleX: checked ? 1 : 0 }}
              transition={{ duration: 0.45, ease: "easeInOut" }}
              style={{ originX: 0 }}
              className="pointer-events-none absolute left-0 top-1/2 h-[2px] w-full -translate-y-1/2 rounded-full bg-current opacity-70"
            />
          </div>
          {/* Описание с анимацией "прочтения" */}
          <div className="relative inline-block max-w-full">
            <p className="break-words text-xs leading-relaxed text-[var(--settings-text-muted)] sm:text-sm">
              {task.description}
            </p>
            <motion.span
              initial={false}
              animate={{ scaleX: checked ? 1 : 0 }}
              transition={{ duration: 0.5, ease: "easeInOut", delay: 0.08 }}
              style={{ originX: 0 }}
              className="pointer-events-none absolute left-0 top-1/2 h-[2px] w-full -translate-y-1/2 rounded-full bg-current opacity-40"
            />
          </div>
        </div>
      </div>

      {task.file && (
        <div className="mb-4 ml-8">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            className="inline-flex max-w-full items-center gap-2 rounded-lg border border-[var(--settings-border)] bg-[var(--settings-card)] px-3 py-1.5 text-xs font-medium transition-colors hover:border-[#00b533]/50"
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
      <div className="min-h-screen bg-[var(--settings-bg)] p-4 text-[var(--settings-text)] transition-colors duration-300 sm:p-8">
        <div className="mx-auto max-w-7xl">
          {/* Sarlavha */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Vazifalar
            </h1>
            <p className="mt-1 text-sm text-[var(--settings-text-muted)]">
              Ustoz qo'shgan vazifalar va LeetCode / KEP.uz masalalari
              havolalari
            </p>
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
                {/* ─── CHAP: UYGA VAZIFALAR (asosiy blok) ─── */}
                <motion.section
                  variants={rise}
                  className="relative min-w-0 overflow-hidden rounded-3xl border border-[var(--settings-border)] bg-[var(--settings-card)] shadow-lg"
                >
                  <div className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-[#00b533]/10 blur-3xl" />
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

                {/* ─── O'NG: LEETCODE VA KEP.UZ (sokinroq) ─── */}
                <motion.section
                  variants={rise}
                  className="min-w-0 rounded-3xl border border-[var(--settings-border)]"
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
                        className="group p-5 transition-colors hover:bg-[var(--settings-card)] sm:p-6"
                      >
                        <h3 className="mb-2 break-words text-sm font-bold sm:text-base">
                          {task.title}
                        </h3>
                        <p className="mb-4 flex flex-wrap items-center gap-2 text-xs text-[var(--settings-text-muted)]">
                          <span className="font-semibold">{task.platform}</span>
                          <span
                            className={`rounded-full border px-2 py-0.5 font-bold ${DIFFICULTY[task.difficulty] ?? DIFFICULTY_DEFAULT}`}
                          >
                            {task.difficulty}
                          </span>
                        </p>

                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-[var(--settings-border)] bg-[var(--settings-bg)] px-3 py-2 text-xs font-medium text-[var(--settings-text-muted)]">
                            <Paperclip className="size-4 shrink-0" />
                            <span className="truncate">{task.link}</span>
                            <ExternalLink className="ml-auto size-3.5 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                          </div>

                          <motion.div
                            whileTap={{ scale: 0.96 }}
                            className="shrink-0"
                          >
                            <Button
                              variant="secondary"
                              className="w-full gap-1.5 rounded-lg border-[var(--settings-border)] px-4 py-2 text-xs hover:border-[#00b533]/50 sm:w-auto"
                            >
                              {task.action}{" "}
                              <ArrowUpRight className="size-3.5" />
                            </Button>
                          </motion.div>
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
