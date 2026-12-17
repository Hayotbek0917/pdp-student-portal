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
  BookOpen,
  CheckCircle2,
  FileText,
  PlayCircle,
  Plus,
  Star,
  Users,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "../../../shared/utils/cn";

const SPRING = { type: "spring", stiffness: 380, damping: 26 } as const;
const SOFT_SPRING = { type: "spring", stiffness: 240, damping: 24 } as const;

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
  return <motion.span ref={ref}>{text}</motion.span>;
}

interface Lesson {
  id: string;
  index: string;
  title: string;
  metaKey: string;
  status: "done" | "current" | "upcoming";
}

interface Group {
  id: string;
  name: string;
  mentor: string;
  moduleInfo: { current: number; total: number };
  progress: number;
  progressMeta: { module: number; total: number; done: number };
  lessons: Lesson[];
}

const GROUPS: Group[] = [
  {
    id: "frontend-32",
    name: "Frontend N32",
    mentor: "Sardorbek Alimov",
    moduleInfo: { current: 2, total: 5 },
    progress: 68,
    progressMeta: { module: 8, total: 12, done: 32 },
    lessons: [
      {
        id: "8-1",
        index: "01",
        title: "8.1 Git basics",
        metaKey: "f1",
        status: "done",
      },
      {
        id: "8-2",
        index: "02",
        title: "8.2 Git & GitHub",
        metaKey: "f2",
        status: "done",
      },
      {
        id: "8-3",
        index: "03",
        title: "8.3 REST API",
        metaKey: "f3",
        status: "current",
      },
      {
        id: "8-4",
        index: "04",
        title: "8.4 Async / Await",
        metaKey: "f4",
        status: "upcoming",
      },
      {
        id: "8-5",
        index: "05",
        title: "8.5 Unit test",
        metaKey: "f5",
        status: "upcoming",
      },
    ],
  },
  {
    id: "python-12",
    name: "Python Backend #12",
    mentor: "Sardorbek Alimov",
    moduleInfo: { current: 3, total: 6 },
    progress: 74,
    progressMeta: { module: 12, total: 16, done: 48 },
    lessons: [
      {
        id: "p-1",
        index: "01",
        title: "12.1 Django ORM",
        metaKey: "p1",
        status: "done",
      },
      {
        id: "p-2",
        index: "02",
        title: "12.2 QuerySet",
        metaKey: "p2",
        status: "done",
      },
      {
        id: "p-3",
        index: "03",
        title: "12.3 Migrations",
        metaKey: "p3",
        status: "current",
      },
      {
        id: "p-4",
        index: "04",
        title: "12.4 DRF Serializers",
        metaKey: "p4",
        status: "upcoming",
      },
    ],
  },
  {
    id: "web-08",
    name: "Web Dasturlash #08",
    mentor: "Sardorbek Alimov",
    moduleInfo: { current: 1, total: 4 },
    progress: 45,
    progressMeta: { module: 4, total: 10, done: 18 },
    lessons: [
      {
        id: "w-1",
        index: "01",
        title: "4.1 React asoslari",
        metaKey: "w1",
        status: "done",
      },
      {
        id: "w-2",
        index: "02",
        title: "4.2 Tailwind CSS",
        metaKey: "w2",
        status: "current",
      },
      {
        id: "w-3",
        index: "03",
        title: "4.3 Komponentlar",
        metaKey: "w3",
        status: "upcoming",
      },
    ],
  },
];

const TeacherLessonsPage = () => {
  const { t } = useTranslation("teacherLessons");
  const reduce = useReducedMotion() ?? false;

  const [activeGroupId, setActiveGroupId] = useState<string>(GROUPS[0].id);
  const activeGroup = useMemo(
    () => GROUPS.find((g) => g.id === activeGroupId) ?? GROUPS[0],
    [activeGroupId],
  );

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
      {/* HEADER */}
      <motion.header
        variants={fadeUp}
        className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#00b533]/30 bg-[#00b533]/10 text-[#26ae4d]">
            <BookOpen className="h-5 w-5" />
          </span>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#26ae4d]">
              {t("kicker")}
            </div>
            <h1 className="text-2xl font-bold leading-tight tracking-tight text-[var(--foreground)] sm:text-3xl">
              {t("title")}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {GROUPS.map((g) => {
            const active = g.id === activeGroupId;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setActiveGroupId(g.id)}
                className={cn(
                  "relative rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm",
                  active
                    ? "text-[#06130b]"
                    : "border border-[var(--border)] bg-[var(--card)]/70 text-[var(--muted-foreground)] hover:text-[var(--foreground)]",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="active-group-tab"
                    transition={SPRING}
                    className="absolute inset-0 rounded-xl bg-[#26ae4d]"
                  />
                )}
                <span className="relative z-10">{g.name}</span>
              </button>
            );
          })}

          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#26ae4d] px-3.5 py-2 text-xs font-semibold text-[#06130b] transition-colors hover:bg-[#1f9942] active:scale-[0.98] sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            {t("addLesson")}
          </button>
        </div>
      </motion.header>

      {/* GROUP SUMMARY */}
      <motion.section
        variants={fadeUp}
        className="rounded-2xl border border-[var(--border)] bg-[var(--card)]/70
                   p-4 sm:p-5 backdrop-blur-xl
                   shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_-20px_rgba(0,0,0,0.7)]"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-full border-2 border-[#00b533]/40 bg-[#00b533]/10 text-[#26ae4d]">
              <Users className="h-6 w-6" />
              <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-[var(--card)] bg-[#26ae4d]" />
            </span>
            <div className="min-w-0">
              <h2 className="text-xl font-bold leading-tight text-[var(--foreground)] sm:text-2xl">
                {activeGroup.name}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--muted-foreground)] sm:text-sm">
                {t("mentor")}: {activeGroup.mentor} •{" "}
                {t("currentModule", activeGroup.moduleInfo)}
              </p>
            </div>
          </div>

          <div className="w-full max-w-md lg:w-[380px]">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="text-[var(--muted-foreground)]">
                {t("totalProgress")}
              </span>
              <span className="font-bold text-[#26ae4d] tabular-nums">
                <AnimatedNumber value={activeGroup.progress} suffix="%" />
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--muted)]">
              <ProgressBar value={activeGroup.progress} reduce={reduce} />
            </div>
            <div className="mt-1.5 text-right text-[11px] text-[var(--muted-foreground)]">
              {t("progressMeta", activeGroup.progressMeta)}
            </div>
          </div>
        </div>
      </motion.section>

      {/* LESSONS LIST */}
      <motion.section variants={fadeUp} className="flex flex-col gap-2.5">
        <AnimatePresence mode="popLayout">
          {activeGroup.lessons.map((lesson, i) => (
            <LessonRow
              key={lesson.id}
              lesson={lesson}
              reduce={reduce}
              index={i}
            />
          ))}
        </AnimatePresence>
      </motion.section>
    </motion.div>
  );
};

export default TeacherLessonsPage;

function ProgressBar({ value, reduce }: { value: number; reduce: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 110, damping: 22 });
  const scaleX = useTransform(spring, (v) => v / 100);

  useEffect(() => {
    if (inView) mv.set(value);
  }, [inView, value, mv]);

  return (
    <motion.div
      ref={ref}
      style={{ scaleX, transformOrigin: "left" }}
      initial={reduce ? false : { scaleX: 0 }}
      className="h-full w-full rounded-full bg-[linear-gradient(90deg,#00b533,#26ae4d)]"
    />
  );
}

function LessonRow({
  lesson,
  reduce,
  index,
}: {
  lesson: Lesson;
  reduce: boolean;
  index: number;
}) {
  const { t } = useTranslation("teacherLessons");
  const isDone = lesson.status === "done";
  const isCurrent = lesson.status === "current";
  const isUpcoming = lesson.status === "upcoming";

  const fadeUp = {
    hidden: reduce
      ? { opacity: 1 }
      : { opacity: 0, y: 12, filter: "blur(6px)" },
    show: { opacity: 1, y: 0, filter: "blur(0px)", transition: SOFT_SPRING },
  };

  return (
    <motion.div
      layout
      variants={fadeUp}
      initial="hidden"
      animate="show"
      exit={reduce ? undefined : { opacity: 0, y: -8 }}
      transition={{ ...SPRING, delay: reduce ? 0 : index * 0.035 }}
      whileHover={reduce ? undefined : { y: -2 }}
      className={cn(
        "group relative flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:p-4",
        "backdrop-blur-xl transition-colors",
        isCurrent
          ? "border-[#26ae4d]/50 bg-[linear-gradient(90deg,rgba(0,181,51,0.14),rgba(0,181,51,0.04))] shadow-[0_0_0_1px_rgba(38,174,77,0.25),0_16px_40px_-24px_rgba(38,174,77,0.6)]"
          : "border-[var(--border)] bg-[var(--card)]/70 hover:border-[#00b533]/35",
      )}
    >
      <div className="flex min-w-0 items-center gap-3.5">
        <span
          className={cn(
            "w-7 shrink-0 text-right text-xs font-semibold tabular-nums",
            isCurrent ? "text-[#26ae4d]" : "text-[var(--muted-foreground)]/60",
          )}
        >
          {lesson.index}
        </span>

        <span
          className={cn(
            "grid h-10 w-10 shrink-0 place-items-center rounded-xl border",
            isCurrent
              ? "border-[#26ae4d]/50 bg-[#00b533]/15 text-[#26ae4d]"
              : "border-[var(--border)] bg-[var(--background)]/50 text-[var(--muted-foreground)]",
          )}
        >
          {isDone ? (
            <CheckCircle2 className="h-5 w-5 text-[#26ae4d]" />
          ) : isCurrent ? (
            <motion.span
              animate={reduce ? undefined : { scale: [1, 1.08, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="inline-flex"
            >
              <PlayCircle className="h-5 w-5" />
            </motion.span>
          ) : (
            <PlayCircle className="h-5 w-5" />
          )}
        </span>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-sm font-bold text-[var(--foreground)] sm:text-base">
              {lesson.title}
            </h3>
            {isCurrent && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#26ae4d]/40 bg-[#00b533]/12 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#26ae4d]">
                <Star className="h-3 w-3" />
                {t("currentBadge")}
              </span>
            )}
          </div>
          <p className="mt-0.5 truncate text-[11px] text-[var(--muted-foreground)] sm:text-xs">
            {t(`meta.${lesson.metaKey}`, lesson.metaKey)}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 self-end sm:self-auto">
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[#00b533]/40 hover:bg-[#00b533]/10 hover:text-[#26ae4d] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50 active:scale-[0.98]"
        >
          <FileText className="h-3.5 w-3.5" />
          {t("material")}
        </button>

        {isDone && (
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#26ae4d]/40 bg-[#00b533]/12 px-3 py-2 text-xs font-semibold text-[#26ae4d]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {t("done")}
          </span>
        )}

        {isCurrent && (
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#26ae4d] px-3 py-2 text-xs font-semibold text-[#06130b] transition-colors hover:bg-[#1f9942] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50 active:scale-[0.98]"
          >
            {t("continue")}
            <span aria-hidden>›</span>
          </button>
        )}

        {isUpcoming && (
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--background)]/40 px-3 py-2 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[#00b533]/40 hover:bg-[#00b533]/10 hover:text-[#26ae4d] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50 active:scale-[0.98]"
          >
            {t("start")}
          </button>
        )}
      </div>
    </motion.div>
  );
}
