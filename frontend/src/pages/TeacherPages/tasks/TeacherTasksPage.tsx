import { memo } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import {
  ClipboardList,
  Plus,
  Code2,
  Circle,
  CheckCircle2,
  ExternalLink,
  Coins,
  Clock,
} from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.03 } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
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

const homeworks: HomeworkItem[] = [
  {
    id: "1",
    title: "1. REST API auth endpointlar yaratish",
    group: "Frontend N32",
    description:
      "JWT authentication va foydalanuvchi rollari (Admin, Student, Teacher)",
    deadline: "18.12.2026 • 23:59",
    maxScore: 100,
    completed: 12,
    total: 14,
    status: "open",
  },
  {
    id: "2",
    title: "2. PostgreSQL indeks qo'shish va tekshirish",
    group: "Python Backend #12",
    description:
      "EXPLAIN ANALYZE yordamida so'rovlarni tahlil qilish va indekslarni sozlash",
    deadline: "17.12.2026 • 18:00",
    maxScore: 100,
    completed: 14,
    total: 16,
    status: "active",
  },
  {
    id: "3",
    title: "3. Docker compose bilan loyihani ishga tushirish",
    group: "Web Dasturlash #08",
    description:
      "Django, PostgreSQL va Redis containerlarini bitta tarmoqda ulash",
    deadline: "21.12.2026 • 23:59",
    maxScore: 100,
    completed: 8,
    total: 12,
    status: "upcoming",
  },
];

interface ProblemItem {
  id: string;
  title: string;
  difficulty: "Oson" | "O'rta" | "Qiyin";
  points: number;
  solved: number;
  total: number;
  url: string;
}

const problems: ProblemItem[] = [
  {
    id: "p1",
    title: "Two Sum & Hash Map optimizatsiyasi",
    difficulty: "Oson",
    points: 50,
    solved: 13,
    total: 14,
    url: "leetcode.com/problems/two-sum/",
  },
  {
    id: "p2",
    title: "Massivlar va ikkilik qidiruv (Binary Search)",
    difficulty: "O'rta",
    points: 100,
    solved: 11,
    total: 14,
    url: "leetcode.com/problems/binary-search/",
  },
  {
    id: "p3",
    title: "Reverse Linked List",
    difficulty: "Oson",
    points: 50,
    solved: 12,
    total: 14,
    url: "leetcode.com/problems/reverse-linked-list/",
  },
  {
    id: "p4",
    title: "Eng katta umumiy bo'luvchi (GCD)",
    difficulty: "Oson",
    points: 50,
    solved: 14,
    total: 14,
    url: "kep.uz/practice/problems/54",
  },
];

const HomeworkCard = memo(function HomeworkCard({
  item,
  reduce,
}: {
  item: HomeworkItem;
  reduce: boolean;
}) {
  const isActive = item.status === "active";

  return (
    <motion.div
      variants={cardVariants}
      className={`rounded-[14px] border p-3.5 sm:p-4 transition-colors duration-300
                  ${reduce ? "" : "hover:border-[var(--pdp-card-hover-br)]"}`}
      style={
        isActive
          ? {
              backgroundColor: "rgba(34,197,94,0.06)",
              borderColor: "#22c55e",
            }
          : {
              backgroundColor: "var(--pdp-stat-bg)",
              borderColor: "var(--pdp-card-border)",
            }
      }
    >
      <div className="flex items-start gap-3">
        {/* Status icon */}
        <span className="mt-0.5 shrink-0">
          {isActive ? (
            <CheckCircle2 className="size-5 text-[#22c55e]" />
          ) : (
            <Circle
              className="size-5"
              style={{ color: "var(--pdp-stat-fg-muted)" }}
            />
          )}
        </span>

        <div className="min-w-0 flex-1">
          {/* Title row */}
          <div className="flex items-start justify-between gap-2">
            <p
              className="text-[13px] sm:text-[14px] font-semibold leading-snug"
              style={{ color: "var(--foreground)" }}
            >
              {item.title}
            </p>

            <span
              className="shrink-0 rounded-[6px] border px-2 py-0.5 text-[10px] font-semibold"
              style={{
                backgroundColor: "var(--pdp-card-bg)",
                borderColor: "var(--pdp-card-border)",
                color: "var(--pdp-stat-fg-muted)",
              }}
            >
              {item.group}
            </span>
          </div>

          {/* Description */}
          <p
            className="mt-1 text-[11px] sm:text-[12px]"
            style={{ color: "var(--pdp-stat-fg-muted)" }}
          >
            {item.description}
          </p>

          {/* Footer */}
          <div
            className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5 text-[10px] sm:text-[11px]"
            style={{ borderColor: "var(--pdp-card-border)" }}
          >
            <span
              className="inline-flex items-center gap-1.5"
              style={{ color: "var(--pdp-stat-fg-muted)" }}
            >
              <Clock className="size-3.5" />
              Muddat: {item.deadline} • Max: {item.maxScore} ball
            </span>

            <span className="font-semibold text-[#22c55e] tabular-nums">
              {item.completed}/{item.total} topshirdi
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
});

const ProblemRow = memo(function ProblemRow({
  item,
  reduce,
}: {
  item: ProblemItem;
  reduce: boolean;
}) {
  const diffColor =
    item.difficulty === "O'rta"
      ? {
          bg: "rgba(245,158,11,0.14)",
          fg: "#f59e0b",
          br: "rgba(245,158,11,0.3)",
        }
      : {
          bg: "rgba(34,197,94,0.14)",
          fg: "#4ade80",
          br: "rgba(34,197,94,0.3)",
        };

  return (
    <motion.div
      variants={cardVariants}
      className="rounded-[12px] border p-3.5 transition-colors duration-300 hover:border-[var(--pdp-card-hover-br)]"
      style={{
        backgroundColor: "var(--pdp-stat-bg)",
        borderColor: "var(--pdp-card-border)",
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p
              className="text-[13px] font-semibold"
              style={{ color: "var(--foreground)" }}
            >
              {item.title}
            </p>
            <span
              className="rounded-full px-2 py-0.5 text-[10px] font-semibold border"
              style={{
                backgroundColor: diffColor.bg,
                color: diffColor.fg,
                borderColor: diffColor.br,
              }}
            >
              {item.difficulty}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 text-[11px] font-semibold">
          <span className="inline-flex items-center gap-1 text-[#f59e0b] tabular-nums">
            +{item.points}
            <Coins className="size-3.5" />
          </span>
          <span
            className="tabular-nums"
            style={{ color: "var(--pdp-stat-fg-muted)" }}
          >
            • {item.solved}/{item.total} yechdi
          </span>
        </div>
      </div>

      <a
        href={`https://${item.url}`}
        target="_blank"
        rel="noreferrer"
        className="mt-2.5 flex items-center justify-between gap-2 rounded-[8px] border px-3 py-2
                   text-[11px] transition-colors hover:bg-[var(--pdp-nav-hover-bg)]"
        style={{
          backgroundColor: "var(--pdp-card-bg)",
          borderColor: "var(--pdp-card-border)",
          color: "var(--pdp-stat-fg-muted)",
        }}
      >
        <span className="inline-flex items-center gap-1.5 truncate">
          <Code2 className="size-3.5 shrink-0" />
          {item.url}
        </span>
        <ExternalLink className="size-3.5 shrink-0" />
      </a>
    </motion.div>
  );
});

const TeacherTasksPage = () => {
  const reduce = useReducedMotion() ?? false;

  return (
    <main className="pdp-app-bg min-h-screen w-full px-3 py-5 sm:px-5 sm:py-6 lg:px-6">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5">
        {/* Header */}
        <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <span
              className="grid size-10 shrink-0 place-items-center rounded-[12px] border"
              style={{
                backgroundColor: "rgba(34,197,94,0.12)",
                borderColor: "rgba(34,197,94,0.3)",
                color: "#22c55e",
              }}
            >
              <ClipboardList className="size-5" />
            </span>
            <div>
              <h1
                className="font-heading text-[22px] sm:text-[26px] font-bold tracking-[-0.02em]"
                style={{ color: "var(--foreground)" }}
              >
                Vazifalar
              </h1>
              <p
                className="mt-0.5 text-[12px] sm:text-[13px]"
                style={{ color: "var(--pdp-stat-fg-muted)" }}
              >
                Uyga vazifalar va algoritmik masalalar ro'yxatini boshqarish
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="pdp-focus inline-flex items-center gap-1.5 rounded-[10px]
                         bg-[#22c55e] px-4 py-2.5 text-[12px] font-semibold text-[#06210f]
                         transition-colors hover:bg-[#16a34a] active:scale-[0.98]"
            >
              <Plus className="size-4" />
              Yangi vazifa yaratish
            </button>
            <button
              type="button"
              className="pdp-focus inline-flex items-center gap-1.5 rounded-[10px]
                         bg-[#22c55e] px-4 py-2.5 text-[12px] font-semibold text-[#06210f]
                         transition-colors hover:bg-[#16a34a] active:scale-[0.98]"
            >
              <Plus className="size-4" />
              Masala yaratish
            </button>
          </div>
        </header>

        {/* Two columns */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Left: Homework */}
          <section
            className="rounded-[16px] border p-4 sm:p-5"
            style={{
              backgroundColor: "var(--pdp-card-bg)",
              borderColor: "var(--pdp-card-border)",
            }}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ClipboardList className="size-4 text-[#22c55e]" />
                <h2
                  className="font-heading text-[15px] sm:text-[16px] font-semibold tracking-[-0.02em]"
                  style={{ color: "var(--foreground)" }}
                >
                  Uyga vazifalar
                </h2>
              </div>
              <span
                className="text-[11px] sm:text-[12px]"
                style={{ color: "var(--pdp-stat-fg-muted)" }}
              >
                {homeworks.length} ta topshiriq
              </span>
            </div>

            <motion.div
              variants={listVariants}
              initial={reduce ? false : "hidden"}
              animate="show"
              className="space-y-3"
            >
              {homeworks.map((item) => (
                <HomeworkCard key={item.id} item={item} reduce={reduce} />
              ))}
            </motion.div>
          </section>

          {/* Right: Problems */}
          <section
            className="rounded-[16px] border p-4 sm:p-5"
            style={{
              backgroundColor: "var(--pdp-card-bg)",
              borderColor: "var(--pdp-card-border)",
            }}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Code2 className="size-4 text-[#22c55e]" />
                <h2
                  className="font-heading text-[15px] sm:text-[16px] font-semibold tracking-[-0.02em]"
                  style={{ color: "var(--foreground)" }}
                >
                  Masalalar (LeetCode & kep.uz)
                </h2>
              </div>
              <span
                className="text-[11px] sm:text-[12px]"
                style={{ color: "var(--pdp-stat-fg-muted)" }}
              >
                {problems.length} ta masala
              </span>
            </div>

            <motion.div
              variants={listVariants}
              initial={reduce ? false : "hidden"}
              animate="show"
              className="space-y-3"
            >
              {problems.map((item) => (
                <ProblemRow key={item.id} item={item} reduce={reduce} />
              ))}
            </motion.div>
          </section>
        </div>
      </div>
    </main>
  );
};

export default TeacherTasksPage;
