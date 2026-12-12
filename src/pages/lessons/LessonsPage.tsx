import { useState, useEffect, useMemo } from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  MotionConfig,
  type Variants,
} from "motion/react";
import {
  CheckCircle2,
  PlayCircle,
  Lock,
  User,
  Star,
  Clock,
  BookOpen,
  ChevronRight,
} from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Button } from "../../shared/ui/Button/Button";

// ─── Ma'lumotlar (o'zgartirilmagan) ───
const STUDENT_INFO = {
  name: "Azizbek Karimov",
  role: "Frontend · Junior",
  progress: "8-modul / 12 · 32 dars tugallandi",
  percent: 66,
};

const LESSONS = [
  {
    id: 1,
    title: "8.1 Git basics",
    sub: "Nazariya · Kod · Amaliyot",
    status: "done",
  },
  {
    id: 2,
    title: "8.2 Git & GitHub",
    sub: "Nazariya · Kod · Amaliyot",
    status: "done",
  },
  {
    id: 3,
    title: "8.3 REST API",
    sub: "26-oktyabr, 2026 · 45 daqiqa",
    status: "continue",
  },
  {
    id: 4,
    title: "8.4 Async / Await",
    sub: "Nazariya · Kod · Amaliyot",
    status: "start",
  },
  {
    id: 5,
    title: "8.5 Unit test",
    sub: "Nazariya · Kod · Amaliyot",
    status: "start",
  },
  {
    id: 6,
    title: "8.6 Mini project · Weather app",
    sub: "Avvalgi darslarni yakunlang",
    status: "locked",
  },
  {
    id: 7,
    title: "8.7 Final project · DevHub",
    sub: "Avvalgi darslarni yakunlang",
    status: "locked",
  },
] as const;

type Lesson = (typeof LESSONS)[number];

// ─── Variants ───
const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
};
const rowVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 260, damping: 26 },
  },
};

// ─── Skeleton ───
const LessonsSkeleton = () => (
  <div className="space-y-6">
    {/* Student info */}
    <div className="rounded-3xl border border-[var(--settings-border)] bg-[var(--settings-card)] p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Skeleton
            circle
            height={56}
            width={56}
            baseColor="var(--settings-card)"
            highlightColor="var(--settings-border)"
          />
          <div>
            <Skeleton
              height={20}
              width={160}
              baseColor="var(--settings-card)"
              highlightColor="var(--settings-border)"
            />
            <Skeleton
              height={14}
              width={110}
              className="mt-2"
              baseColor="var(--settings-card)"
              highlightColor="var(--settings-border)"
            />
          </div>
        </div>
        <div className="w-full sm:w-64">
          <Skeleton
            height={10}
            borderRadius={6}
            baseColor="var(--settings-card)"
            highlightColor="var(--settings-border)"
          />
          <Skeleton
            height={12}
            width="70%"
            className="mt-2"
            baseColor="var(--settings-card)"
            highlightColor="var(--settings-border)"
          />
        </div>
      </div>
    </div>

    {/* Module title */}
    <Skeleton
      height={22}
      width={220}
      baseColor="var(--settings-card)"
      highlightColor="var(--settings-border)"
    />

    {/* Rows */}
    {[1, 2, 3, 4, 5].map((i) => (
      <div
        key={i}
        className="flex items-center gap-4 rounded-2xl border border-[var(--settings-border)] bg-[var(--settings-card)] p-4"
      >
        <Skeleton
          height={56}
          width={72}
          borderRadius={12}
          baseColor="var(--settings-card)"
          highlightColor="var(--settings-border)"
        />
        <div className="flex-1">
          <Skeleton
            height={18}
            width="40%"
            baseColor="var(--settings-card)"
            highlightColor="var(--settings-border)"
          />
          <Skeleton
            height={12}
            width="60%"
            className="mt-2"
            baseColor="var(--settings-card)"
            highlightColor="var(--settings-border)"
          />
        </div>
        <Skeleton
          height={36}
          width={100}
          borderRadius={10}
          baseColor="var(--settings-card)"
          highlightColor="var(--settings-border)"
        />
      </div>
    ))}
  </div>
);

// ─── Status visual meta ───
const STATUS = {
  done: {
    badge: {
      label: "Tugallandi",
      cls: "bg-[#00b533]/10 text-[#00b533] border-[#00b533]/20",
      Icon: CheckCircle2,
    },
    thumbOverlay: { Icon: CheckCircle2, cls: "text-white", dim: false },
    rowTone: "opacity-90",
  },
  continue: {
    badge: {
      label: "Davom etish",
      cls: "bg-[#00b533] text-white border-[#00b533]",
      Icon: PlayCircle,
    },
    thumbOverlay: {
      Icon: PlayCircle,
      cls: "text-white animate-pulse",
      dim: false,
    },
    rowTone: "",
  },
  start: {
    badge: {
      label: "Boshlash",
      cls: "bg-[var(--settings-bg)] text-[var(--settings-text)] border-[var(--settings-border)]",
      Icon: PlayCircle,
    },
    thumbOverlay: { Icon: PlayCircle, cls: "text-white/80", dim: true },
    rowTone: "",
  },
  locked: {
    badge: {
      label: "Yopiq",
      cls: "bg-[var(--muted)] text-[var(--muted-foreground)] border-[var(--settings-border)]",
      Icon: Lock,
    },
    thumbOverlay: { Icon: Lock, cls: "text-white/60", dim: true },
    rowTone: "opacity-70",
  },
} as const;

// ─── Row ───
function LessonRow({
  lesson,
  index,
  reduce,
}: {
  lesson: Lesson;
  index: number;
  reduce: boolean;
}) {
  const meta = STATUS[lesson.status];
  const isContinue = lesson.status === "continue";
  const isLocked = lesson.status === "locked";
  const isDone = lesson.status === "done";

  return (
    <motion.li
      layout
      variants={rowVariants}
      whileHover={reduce || isLocked ? undefined : { y: -3 }}
      className={`group relative flex flex-col gap-4 overflow-hidden rounded-2xl border bg-[var(--settings-card)] p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5 transition-all duration-300 ${
        isContinue
          ? "border-[#00b533]/50 ring-1 ring-[#00b533]/30 shadow-lg shadow-[#00b533]/5"
          : "border-[var(--settings-border)] hover:border-[#00b533]/40 hover:shadow-lg"
      } ${meta.rowTone}`}
    >
      {/* Shine (faqat hover uchun, reduce'da o'chirilgan) */}
      {!reduce && !isLocked && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 -left-1/2 z-20 w-1/2 -skew-x-12 -translate-x-full bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent transition-transform duration-[900ms] group-hover:translate-x-[320%]"
        />
      )}

      {/* Index + Thumbnail */}
      <div className="relative z-10 flex items-center gap-4 sm:gap-5">
        <span
          className={`hidden sm:flex w-8 shrink-0 justify-center text-xs font-extrabold tabular-nums ${
            isContinue ? "text-[#00b533]" : "text-[var(--settings-text-muted)]"
          }`}
        >
          {String(index + 1).padStart(2, "0")}
        </span>

        <div className="relative h-16 w-24 sm:h-14 sm:w-20 shrink-0 overflow-hidden rounded-xl bg-[var(--muted)]">
          <img
            src="https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=300&auto=format&fit=crop"
            alt=""
            className={`h-full w-full object-cover transition-transform duration-500 ${
              isLocked
                ? "opacity-50 grayscale"
                : "opacity-80 group-hover:scale-105"
            }`}
            loading="lazy"
          />
          <div
            className={`absolute inset-0 flex items-center justify-center ${
              meta.thumbOverlay.dim ? "bg-black/40" : "bg-black/30"
            }`}
          >
            <meta.thumbOverlay.Icon
              className={`size-7 ${meta.thumbOverlay.cls}`}
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 min-w-0 flex-1">
        <div className="mb-1 flex items-center gap-2">
          <h3
            className={`truncate text-base font-bold sm:text-lg ${
              isLocked
                ? "text-[var(--settings-text-muted)]"
                : "text-[var(--settings-text)]"
            }`}
            title={lesson.title}
          >
            {lesson.title}
          </h3>
          {isContinue && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#00b533]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[#00b533]">
              <Star className="size-3" /> Joriy
            </span>
          )}
        </div>
        <p
          className={`flex items-center gap-1.5 truncate text-sm ${
            isLocked
              ? "text-[var(--settings-text-muted)]/70"
              : "text-[var(--settings-text-muted)]"
          }`}
          title={lesson.sub}
        >
          {lesson.status === "continue" ? (
            <Clock className="size-3.5 shrink-0" />
          ) : (
            <BookOpen className="size-3.5 shrink-0" />
          )}
          <span className="truncate">{lesson.sub}</span>
        </p>
      </div>

      {/* Action */}
      <div className="relative z-10 mt-1 flex shrink-0 items-center gap-2 sm:mt-0">
        {lesson.status === "done" && (
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#00b533]/20 bg-[#00b533]/10 px-3.5 py-2 text-xs font-bold text-[#00b533]">
            <CheckCircle2 className="size-4" /> Tugallandi
          </span>
        )}
        {lesson.status === "continue" && (
          <Button
            variant="primary"
            size="md"
            className="gap-1.5 px-5 py-2 text-sm shadow-md"
          >
            Davom etish <ChevronRight className="size-4" />
          </Button>
        )}
        {lesson.status === "start" && (
          <Button variant="secondary" size="md" className="px-5 py-2 text-sm">
            Boshlash
          </Button>
        )}
        {lesson.status === "locked" && (
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--settings-border)] bg-[var(--muted)] px-3.5 py-2 text-xs font-bold text-[var(--muted-foreground)]">
            <Lock className="size-4" /> Yopiq
          </span>
        )}
      </div>
    </motion.li>
  );
}

// ─── Sahifa ───
export default function LessonsPage() {
  const [isLoading, setIsLoading] = useState(true);
  const reduce = useReducedMotion() ?? false;

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const { done, total } = useMemo(() => {
    return {
      done: LESSONS.filter((l) => l.status === "done").length,
      total: LESSONS.length,
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[var(--settings-bg)] p-4 text-[var(--settings-text)] transition-colors duration-300 sm:p-8 lg:p-12">
        <div className="mx-auto max-w-5xl">
          {/* ─── Header ─── */}
          <motion.header
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 24 }}
            className="mb-8"
          >
            <p className="mb-1 text-xs font-bold uppercase tracking-widest text-[var(--settings-text-muted)]">
              Ta'lim yo'lingiz
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Darslar
            </h1>
          </motion.header>

          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="skeleton"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <LessonsSkeleton />
              </motion.div>
            ) : (
              <motion.div
                key="content"
                initial="hidden"
                animate="show"
                variants={listVariants}
                className="space-y-6"
              >
                {/* ─── Student info ─── */}
                <motion.section
                  variants={rowVariants}
                  className="relative overflow-hidden rounded-3xl border border-[var(--settings-border)] bg-[var(--settings-card)] p-5 shadow-sm sm:p-6"
                >
                  {/* dekor yorug'lik */}
                  <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[#00b533]/5 blur-3xl" />

                  <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    {/* Avatar + info */}
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="relative shrink-0">
                        <div className="flex size-14 items-center justify-center rounded-full border-2 border-[#00b533] bg-[var(--settings-bg)] shadow-sm sm:size-16">
                          <User className="size-7 text-gray-400 sm:size-8" />
                        </div>
                        <span className="absolute -bottom-0.5 -right-0.5 rounded-full border-2 border-[var(--settings-card)] bg-[#00b533] p-1 text-white">
                          <CheckCircle2 className="size-3" />
                        </span>
                      </div>
                      <div className="min-w-0">
                        <h2 className="truncate text-lg font-bold sm:text-xl">
                          {STUDENT_INFO.name}
                        </h2>
                        <p className="truncate text-sm text-[var(--settings-text-muted)]">
                          {STUDENT_INFO.role}
                        </p>
                      </div>
                    </div>

                    {/* Progress */}
                    <div className="w-full shrink-0 sm:w-64">
                      <div className="mb-2 flex items-baseline justify-between text-xs font-semibold text-[var(--settings-text-muted)]">
                        <span>Umumiy progress</span>
                        <span className="text-[#00b533] tabular-nums">
                          {STUDENT_INFO.percent}%
                        </span>
                      </div>
                      <div
                        className="h-2 w-full overflow-hidden rounded-full bg-[var(--settings-border)]"
                        role="progressbar"
                        aria-valuenow={STUDENT_INFO.percent}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <motion.div
                          className="h-full rounded-full bg-[#00b533]"
                          initial={{
                            width: reduce ? `${STUDENT_INFO.percent}%` : 0,
                          }}
                          animate={{ width: `${STUDENT_INFO.percent}%` }}
                          transition={{
                            duration: 1.2,
                            ease: "easeOut",
                            delay: 0.2,
                          }}
                        />
                      </div>
                      <p className="mt-2 truncate text-right text-[11px] text-[var(--settings-text-muted)]">
                        {STUDENT_INFO.progress}
                      </p>
                    </div>
                  </div>
                </motion.section>

                {/* ─── Module title ─── */}
                <motion.div
                  variants={rowVariants}
                  className="flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <h2 className="text-xl font-bold sm:text-2xl">
                      08 · Asboblar va API
                    </h2>
                    <span className="rounded-full border border-[var(--settings-border)] bg-[var(--settings-card)] px-3 py-1 text-xs font-bold text-[var(--settings-text-muted)]">
                      {total} ta dars
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-[var(--settings-text-muted)] tabular-nums">
                    {done} / {total} tugallandi
                  </span>
                </motion.div>

                {/* ─── Lessons list ─── */}
                <motion.ul
                  layout
                  variants={listVariants}
                  className="flex flex-col gap-3 sm:gap-4"
                >
                  {LESSONS.map((lesson, i) => (
                    <LessonRow
                      key={lesson.id}
                      lesson={lesson}
                      index={i}
                      reduce={reduce}
                    />
                  ))}
                </motion.ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
