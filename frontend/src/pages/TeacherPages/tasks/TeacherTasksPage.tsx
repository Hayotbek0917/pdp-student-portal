import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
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
  Users,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "../../../shared/utils/cn";

/* ───────────────────────── presets ───────────────────────── */

const SPRING = { type: "spring", stiffness: 380, damping: 26 } as const;
const SOFT_SPRING = { type: "spring", stiffness: 240, damping: 24 } as const;

/* ───────────────────────── helpers ───────────────────────── */

function AnimatedNumber({
  value,
  suffix = "",
  prefix = "",
}: {
  value: number;
  suffix?: string;
  prefix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 80, damping: 20 });
  const text = useTransform(
    spring,
    (v) => `${prefix}${Math.round(Number(v))}${suffix}`,
  );
  useEffect(() => {
    if (inView) mv.set(value);
  }, [inView, value, mv]);
  return <motion.span ref={ref}>{text}</motion.span>;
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

  const container = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: reduce ? 0 : 0.06,
        delayChildren: reduce ? 0 : 0.03,
      },
    },
  };

  const fadeUp = {
    hidden: reduce
      ? { opacity: 1 }
      : { opacity: 0, y: 14, filter: "blur(6px)" },
    show: { opacity: 1, y: 0, filter: "blur(0px)", transition: SOFT_SPRING },
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="mx-auto flex w-full max-w-[1560px] flex-col gap-5 px-4 pb-12 pt-4
                 sm:gap-6 sm:px-6 lg:px-8"
    >
      {/* ═══════════ HEADER ═══════════ */}
      <motion.header
        variants={fadeUp}
        className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#00b533]/30 bg-[#00b533]/10 text-[#26ae4d]">
            <FileCheck2 className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-2xl font-bold leading-tight tracking-tight text-[var(--foreground)] sm:text-3xl">
              {t("teacher.tasks.title", "Vazifalar")}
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
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#26ae4d] px-3.5 py-2.5 text-xs font-semibold text-[#06130b] transition-colors hover:bg-[#1f9942] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50 active:scale-[0.98] sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            {t("teacher.tasks.newHomework", "Yangi vazifa yaratish")}
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#26ae4d] px-3.5 py-2.5 text-xs font-semibold text-[#06130b] transition-colors hover:bg-[#1f9942] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50 active:scale-[0.98] sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            {t("teacher.tasks.newAlgo", "Masala yaratish")}
          </button>
        </div>
      </motion.header>

      {/* ═══════════ TWO PANELS ═══════════ */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* ───────── HOMEWORKS ───────── */}
        <motion.section
          variants={fadeUp}
          className="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--card)]/70 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_-20px_rgba(0,0,0,0.7)] sm:p-5"
        >
          {/* panel head */}
          <div className="mb-4 flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-lg border border-[#00b533]/30 bg-[#00b533]/10 text-[#26ae4d]">
                <FileCheck2 className="h-4 w-4" />
              </span>
              <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-[17px]">
                {t("teacher.tasks.homeworkTitle", "Uyga vazifalar")}
              </h2>
            </div>
            <span className="text-[11px] font-medium text-[var(--muted-foreground)] sm:text-xs">
              {hwList.length} ta topshiriq
            </span>
          </div>

          {/* filters */}
          <div className="mb-3 flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--background)]/40 p-1">
            {HW_FILTERS.map((f) => {
              const active = hwFilter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setHwFilter(f.key)}
                  className={cn(
                    "relative flex-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors sm:text-xs",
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

          {/* list */}
          <ul className="flex flex-col gap-2.5">
            <AnimatePresence mode="popLayout">
              {hwList.length > 0 ? (
                hwList.map((hw, i) => (
                  <HomeworkCard key={hw.id} hw={hw} index={i} reduce={reduce} />
                ))
              ) : (
                <motion.li
                  key="empty"
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="rounded-xl border border-dashed border-[var(--border)] py-10 text-center text-xs text-[var(--muted-foreground)]"
                >
                  Vazifa topilmadi
                </motion.li>
              )}
            </AnimatePresence>
          </ul>
        </motion.section>

        {/* ───────── ALGO TASKS ───────── */}
        <motion.section
          variants={fadeUp}
          className="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--card)]/70 p-4 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_-20px_rgba(0,0,0,0.7)] sm:p-5"
        >
          {/* panel head */}
          <div className="mb-4 flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-lg border border-indigo-400/30 bg-indigo-500/12 text-indigo-300">
                <Code2 className="h-4 w-4" />
              </span>
              <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-[17px]">
                {t("teacher.tasks.algoTitle", "Masalalar (LeetCode & kep.uz)")}
              </h2>
            </div>
            <span className="text-[11px] font-medium text-[var(--muted-foreground)] sm:text-xs">
              {algoList.length} ta masala
            </span>
          </div>

          {/* filters */}
          <div className="mb-3 flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--background)]/40 p-1">
            {ALGO_FILTERS.map((f) => {
              const active = algoFilter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setAlgoFilter(f.key)}
                  className={cn(
                    "relative flex-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors sm:text-xs",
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

          {/* list */}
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
                  className="rounded-xl border border-dashed border-[var(--border)] py-10 text-center text-xs text-[var(--muted-foreground)]"
                >
                  Masala topilmadi
                </motion.li>
              )}
            </AnimatePresence>
          </ul>
        </motion.section>
      </div>
    </motion.div>
  );
};

export default TeacherTasksPage;

/* ───────────────────────── HomeworkCard ───────────────────────── */

function HomeworkCard({
  hw,
  index,
  reduce,
}: {
  hw: Homework;
  index: number;
  reduce: boolean;
}) {
  const fadeUp = {
    hidden: reduce
      ? { opacity: 1 }
      : { opacity: 0, y: 12, filter: "blur(6px)" },
    show: { opacity: 1, y: 0, filter: "blur(0px)", transition: SOFT_SPRING },
  };

  const submitPct = Math.round((hw.submitted / Math.max(1, hw.total)) * 100);

  return (
    <motion.li
      layout
      variants={fadeUp}
      initial="hidden"
      animate="show"
      exit={reduce ? undefined : { opacity: 0, y: -8 }}
      transition={{ ...SPRING, delay: reduce ? 0 : index * 0.04 }}
      whileHover={reduce ? undefined : { y: -2 }}
      className={cn(
        "group relative overflow-hidden rounded-xl border p-3.5 transition-colors sm:p-4",
        hw.done
          ? "border-[#26ae4d]/50 bg-[linear-gradient(90deg,rgba(0,181,51,0.14),rgba(0,181,51,0.04))]"
          : "border-[var(--border)] bg-[var(--background)]/40 hover:border-[#00b533]/35",
      )}
    >
      {/* зелёная левая полоса у выполненной */}
      {hw.done && (
        <motion.span
          layoutId={`hw-done-${hw.id}`}
          className="absolute left-0 top-0 h-full w-1 bg-[#26ae4d]"
        />
      )}

      <div className="flex items-start gap-3">
        {/* checkbox */}
        <span
          className={cn(
            "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-colors",
            hw.done
              ? "border-[#26ae4d] bg-[#26ae4d] text-[#06130b]"
              : "border-[var(--border)] bg-[var(--background)]/60 text-transparent",
          )}
        >
          {hw.done ? (
            <Check className="h-3.5 w-3.5" strokeWidth={3} />
          ) : (
            <Circle className="h-3 w-3 text-[var(--muted-foreground)]/40" />
          )}
        </span>

        <div className="min-w-0 flex-1">
          {/* title + group */}
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="text-sm font-bold leading-tight text-[var(--foreground)] sm:text-[15px]">
              {hw.index}. {hw.title}
            </h3>
            <span className="inline-flex shrink-0 items-center rounded-md border border-[var(--border)] bg-[var(--card)] px-2 py-0.5 text-[10px] font-medium text-[var(--muted-foreground)]">
              {hw.group}
            </span>
          </div>

          {/* description */}
          <p className="mt-1 text-xs text-[var(--muted-foreground)] sm:text-[13px]">
            {hw.description}
          </p>

          {/* meta */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)]/60 pt-2.5 text-[11px]">
            <span className="inline-flex items-center gap-1.5 text-[var(--muted-foreground)]">
              <Clock className="h-3 w-3" />
              Muddati: {hw.due} • Max: {hw.maxScore} ball
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#26ae4d] tabular-nums">
              <Users className="h-3 w-3" />
              <AnimatedNumber value={hw.submitted} />/{hw.total} topshirdi
            </span>
          </div>

          {/* mini progress */}
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[var(--muted)]">
            <motion.div
              initial={reduce ? false : { scaleX: 0 }}
              whileInView={{ scaleX: submitPct / 100 }}
              viewport={{ once: true, margin: "-10%" }}
              transition={SOFT_SPRING}
              style={{ transformOrigin: "left" }}
              className="h-full w-full rounded-full bg-[linear-gradient(90deg,#00b533,#26ae4d)]"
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
      layout
      variants={fadeUp}
      initial="hidden"
      animate="show"
      exit={reduce ? undefined : { opacity: 0, y: -6 }}
      transition={{ ...SOFT_SPRING, delay: reduce ? 0 : index * 0.04 }}
      whileHover={reduce ? undefined : { x: 2 }}
      className="group rounded-xl border border-[var(--border)] bg-[var(--background)]/40 p-3 transition-colors hover:border-[#00b533]/35 sm:p-3.5"
    >
      {/* top row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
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
            <Coins className="h-3.5 w-3.5" />
            <AnimatedNumber value={task.reward} prefix="+" />
          </span>
          <span className="inline-flex items-center gap-1 text-[#26ae4d] tabular-nums">
            <AnimatedNumber value={task.solved} />/{task.total} yechdi
          </span>
        </div>
      </div>

      {/* url row */}
      <a
        href={task.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)]/60 px-3 py-2 text-[11px] text-[var(--muted-foreground)] transition-colors hover:border-[#00b533]/40 hover:text-[var(--foreground)]"
      >
        <span className="inline-flex min-w-0 items-center gap-2">
          <Link2 className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">
            {task.url.replace(/^https?:\/\//, "")}
          </span>
        </span>
        <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-70 transition-opacity group-hover:opacity-100" />
      </a>
    </motion.li>
  );
}
