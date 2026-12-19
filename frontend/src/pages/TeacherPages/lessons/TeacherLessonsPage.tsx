import { memo, useState } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import {
  BookOpen,
  Users,
  Plus,
  CheckCircle2,
  PlayCircle,
  ChevronRight,
} from "lucide-react";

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

interface LessonItem {
  id: string;
  index: string;
  title: string;
  meta: string;
  status: "done" | "current" | "upcoming";
  isActive?: boolean;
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

const lessons: LessonItem[] = [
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
    isActive: true,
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

const LessonRow = memo(function LessonRow({
  lesson,
  reduce,
}: {
  lesson: LessonItem;
  reduce: boolean;
}) {
  const isCurrent = lesson.status === "current";
  const isDone = lesson.status === "done";

  return (
    <motion.li
      variants={rowVariants}
      className={`group flex items-center justify-between gap-3 rounded-[14px] border px-4 py-3.5
                  transition-colors duration-300
                  ${
                    isCurrent
                      ? "border-[#22c55e] bg-[rgba(34,197,94,0.08)]"
                      : ""
                  }`}
      style={
        isCurrent
          ? undefined
          : {
              backgroundColor: "var(--pdp-stat-bg)",
              borderColor: "var(--pdp-card-border)",
            }
      }
    >
      {/* Left: index + icon + text */}
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <span
          className="w-6 shrink-0 text-[12px] font-semibold tabular-nums"
          style={{
            color: isCurrent
              ? "#4ade80"
              : isDone
                ? "var(--pdp-stat-accent-fg)"
                : "var(--pdp-stat-fg-muted)",
          }}
        >
          {lesson.index}
        </span>

        <span
          className={`grid size-9 shrink-0 place-items-center rounded-[10px] border ${
            isDone
              ? "border-[rgba(34,197,94,0.3)] bg-[rgba(34,197,94,0.1)] text-[#22c55e]"
              : isCurrent
                ? "border-[rgba(34,197,94,0.35)] bg-[rgba(34,197,94,0.12)] text-[#22c55e]"
                : ""
          }`}
          style={
            !isDone && !isCurrent
              ? {
                  backgroundColor: "var(--pdp-card-bg)",
                  borderColor: "var(--pdp-card-border)",
                  color: "var(--pdp-stat-fg-muted)",
                }
              : undefined
          }
        >
          {isDone ? (
            <CheckCircle2 className="size-4.5" />
          ) : (
            <PlayCircle className="size-4.5" />
          )}
        </span>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p
              className="truncate text-[13px] sm:text-[14px] font-semibold"
              style={{ color: "var(--foreground)" }}
            >
              {lesson.title}
            </p>
            {isCurrent && (
              <span
                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5
                           text-[10px] font-semibold
                           bg-[rgba(34,197,94,0.16)] text-[#4ade80]
                           border border-[rgba(34,197,94,0.3)]"
              >
                <span className="size-1.5 rounded-full bg-[#22c55e]" />
                JORIY
              </span>
            )}
          </div>
          <p
            className="mt-0.5 truncate text-[11px] sm:text-[12px]"
            style={{ color: "var(--pdp-stat-fg-muted)" }}
          >
            {lesson.meta}
          </p>
        </div>
      </div>

      {/* Right: actions */}
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          className="pdp-focus rounded-[8px] border px-3 py-1.5 text-[11px] sm:text-[12px] font-semibold
                     transition-colors duration-200 hover:bg-[var(--pdp-nav-hover-bg)]"
          style={{
            backgroundColor: "var(--pdp-card-bg)",
            borderColor: "var(--pdp-card-border)",
            color: "var(--foreground)",
          }}
        >
          Material
        </button>

        {isDone && (
          <button
            type="button"
            disabled
            className="inline-flex items-center gap-1 rounded-[8px] border px-3 py-1.5
                       text-[11px] sm:text-[12px] font-semibold
                       border-[rgba(34,197,94,0.3)] bg-[rgba(34,197,94,0.12)] text-[#4ade80]"
          >
            <CheckCircle2 className="size-3.5" />
            Tugallandi
          </button>
        )}

        {isCurrent && (
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-[8px] bg-[#22c55e] px-3 py-1.5
                       text-[11px] sm:text-[12px] font-semibold text-[#06210f]
                       transition-colors duration-200 hover:bg-[#16a34a] active:scale-[0.98]"
          >
            Davom etish
            <ChevronRight className="size-3.5" />
          </button>
        )}

        {lesson.status === "upcoming" && (
          <button
            type="button"
            className="rounded-[8px] border px-3 py-1.5 text-[11px] sm:text-[12px] font-semibold
                       transition-colors duration-200 hover:bg-[var(--pdp-nav-hover-bg)]"
            style={{
              backgroundColor: "var(--pdp-card-bg)",
              borderColor: "var(--pdp-card-border)",
              color: "var(--foreground)",
            }}
          >
            Boshlash
          </button>
        )}
      </div>
    </motion.li>
  );
});

const TeacherLessonsPage = () => {
  const reduce = useReducedMotion() ?? false;
  const [activeGroup, setActiveGroup] = useState(groups[0].id);

  const currentGroup = groups.find((g) => g.id === activeGroup) ?? groups[0];

  return (
    <main className="pdp-app-bg min-h-screen w-full px-3 py-5 sm:px-5 sm:py-6 lg:px-6">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5">
        {/* Header row */}
        <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <span
              className="grid size-10 shrink-0 place-items-center rounded-[12px] border"
              style={{
                backgroundColor: "var(--pdp-card-bg)",
                borderColor: "var(--pdp-card-border)",
                color: "var(--pdp-stat-accent-fg)",
              }}
            >
              <BookOpen className="size-5" />
            </span>
            <div>
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.08em]"
                style={{ color: "var(--pdp-stat-accent-fg)" }}
              >
                TA'LIM YO'LINGIZ
              </p>
              <h1
                className="font-heading text-[22px] sm:text-[26px] font-bold tracking-[-0.02em]"
                style={{ color: "var(--foreground)" }}
              >
                Guruhlar va Darslar
              </h1>
            </div>
          </div>

          {/* Group tabs + add button */}
          <div className="flex flex-wrap items-center gap-2">
            {groups.map((g) => {
              const active = g.id === activeGroup;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setActiveGroup(g.id)}
                  className={`pdp-focus rounded-[10px] px-3.5 py-2 text-[12px] font-semibold
                              transition-colors duration-200 border ${
                                active
                                  ? "bg-[#22c55e] text-[#06210f] border-[#22c55e]"
                                  : ""
                              }`}
                  style={
                    !active
                      ? {
                          backgroundColor: "var(--pdp-card-bg)",
                          borderColor: "var(--pdp-card-border)",
                          color: "var(--foreground)",
                        }
                      : undefined
                  }
                >
                  {g.label}
                </button>
              );
            })}

            <button
              type="button"
              className="pdp-focus inline-flex items-center gap-1.5 rounded-[10px]
                         bg-[#22c55e] px-3.5 py-2 text-[12px] font-semibold text-[#06210f]
                         border border-[#22c55e] transition-colors hover:bg-[#16a34a]"
            >
              <Plus className="size-4" />
              Yangi dars qo'shish
            </button>
          </div>
        </header>

        {/* Group summary card */}
        <section
          className="flex flex-col gap-4 rounded-[16px] border p-4 sm:p-5
                     lg:flex-row lg:items-center lg:justify-between"
          style={{
            backgroundColor: "var(--pdp-card-bg)",
            borderColor: "var(--pdp-card-border)",
          }}
        >
          <div className="flex items-center gap-3.5">
            <span
              className="grid size-11 shrink-0 place-items-center rounded-[12px] border"
              style={{
                backgroundColor: "rgba(34,197,94,0.12)",
                borderColor: "rgba(34,197,94,0.3)",
                color: "#22c55e",
              }}
            >
              <Users className="size-5" />
            </span>
            <div>
              <h2
                className="font-heading text-[15px] sm:text-[16px] font-semibold tracking-[-0.02em]"
                style={{ color: "var(--foreground)" }}
              >
                {currentGroup.label}
              </h2>
              <p
                className="mt-0.5 text-[11px] sm:text-[12px]"
                style={{ color: "var(--pdp-stat-fg-muted)" }}
              >
                Mentor: {currentGroup.mentor} • {currentGroup.modulesInfo}
              </p>
            </div>
          </div>

          <div className="w-full max-w-[320px]">
            <div className="mb-1.5 flex items-center justify-between text-[11px] sm:text-[12px]">
              <span style={{ color: "var(--pdp-stat-fg-muted)" }}>
                Umumiy progress
              </span>
              <span className="font-semibold text-[#22c55e] tabular-nums">
                {currentGroup.progress}%
              </span>
            </div>
            <div
              className="h-1.5 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: "var(--pdp-card-border)" }}
            >
              <motion.div
                initial={reduce ? false : { width: 0 }}
                animate={{ width: `${currentGroup.progress}%` }}
                transition={{ duration: 0.8, ease: EASE }}
                className="h-full rounded-full bg-[#22c55e]"
              />
            </div>
            <p
              className="mt-1.5 text-right text-[11px]"
              style={{ color: "var(--pdp-stat-fg-muted)" }}
            >
              {currentGroup.progressNote}
            </p>
          </div>
        </section>

        {/* Lessons list */}
        <motion.ul
          variants={listVariants}
          initial={reduce ? false : "hidden"}
          animate="show"
          className="space-y-3"
        >
          {lessons.map((lesson) => (
            <LessonRow key={lesson.id} lesson={lesson} reduce={reduce} />
          ))}
        </motion.ul>
      </div>
    </main>
  );
};

export default TeacherLessonsPage;
