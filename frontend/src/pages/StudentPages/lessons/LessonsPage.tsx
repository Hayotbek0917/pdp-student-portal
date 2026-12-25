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
  X,
} from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { useTranslation } from "react-i18next";
import { Button } from "../../../shared/ui/Button/Button";
import { studentApi } from "../../../shared/api/student.api";

const SPRING = { type: "spring", stiffness: 400, damping: 26 } as const;

type LessonStatus = "done" | "current" | "continue" | "start" | "locked";

type Lesson = {
  id: number;
  key: string;
  title: string;
  sub: string;
  status: LessonStatus;
  videoId: string;
  videoFileUrl?: string | null;
  materialUrl?: string;
};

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

const LessonsSkeleton = () => (
  <div className="space-y-6">
    <div
      className="rounded-[28px] border border-[var(--settings-border)]
                    ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                    bg-[var(--settings-card)] p-6
                    shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]"
    >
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

    <Skeleton
      height={22}
      width={220}
      baseColor="var(--settings-card)"
      highlightColor="var(--settings-border)"
    />

    {[1, 2, 3, 4, 5].map((i) => (
      <div
        key={i}
        className="flex items-center gap-4 rounded-[20px] border border-[var(--settings-border)]
                   ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                   bg-[var(--settings-card)] p-4
                   shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.06)]"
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

function VideoModal({
  lesson,
  onClose,
}: {
  lesson: Lesson | null;
  onClose: () => void;
}) {
  const { t } = useTranslation("studentLessons");

  useEffect(() => {
    if (!lesson) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [lesson, onClose]);

  return (
    <AnimatePresence>
      {lesson && (
        <motion.div
          key="video-modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-md"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
            className="relative z-10 w-full max-w-4xl overflow-hidden rounded-[28px]
                       border border-[var(--settings-border)]
                       ring-1 ring-inset ring-white/20
                       bg-[var(--settings-card)]
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_20px_60px_rgba(0,0,0,0.35)]"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[var(--settings-border)] px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--settings-text-muted)]">
                  {t("videoModal.eyebrow")}
                </p>
                <h3 className="truncate text-base font-bold tracking-[-0.01em] sm:text-lg">
                  {lesson.title}
                </h3>
              </div>
              <motion.button
                type="button"
                onClick={onClose}
                aria-label={t("videoModal.close")}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                transition={SPRING}
                className="grid size-9 shrink-0 place-items-center rounded-full
                           border border-[var(--settings-border)]
                           ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                           bg-[var(--settings-bg)] text-[var(--settings-text)]
                           shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_1px_2px_rgba(0,0,0,0.10)]
                           transition-colors hover:border-[#00b533]/50 hover:text-[#00b533]"
              >
                <X className="size-4" />
              </motion.button>
            </div>

            <div className="relative aspect-video w-full bg-black">
              {lesson.videoFileUrl ? (
                <video
                  key={lesson.videoFileUrl}
                  src={lesson.videoFileUrl}
                  controls
                  autoPlay
                  className="h-full w-full"
                />
              ) : lesson.videoId ? (
                <iframe
                  key={lesson.videoId}
                  className="h-full w-full"
                  src={`https://www.youtube.com/embed/${lesson.videoId}?autoplay=1&rel=0`}
                  title={lesson.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <div className="grid h-full w-full place-items-center text-sm text-white/70">
                  {t("videoModal.noVideo")}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function LessonRow({
  lesson,
  index,
  reduce,
  onPlay,
}: {
  lesson: Lesson;
  index: number;
  reduce: boolean;
  onPlay: (lesson: Lesson) => void;
}) {
  const { t } = useTranslation("studentLessons");

  const isContinue = lesson.status === "continue";
  const isLocked = lesson.status === "locked";
  const canPlay =
    !isLocked && Boolean(lesson.videoId || lesson.videoFileUrl);

  const STATUS = {
    done: {
      thumbOverlay: { Icon: CheckCircle2, cls: "text-white", dim: false },
      rowTone: "opacity-90",
    },
    current: {
      thumbOverlay: {
        Icon: PlayCircle,
        cls: "text-white animate-pulse",
        dim: false,
      },
      rowTone: "",
    },
    continue: {
      thumbOverlay: {
        Icon: PlayCircle,
        cls: "text-white animate-pulse",
        dim: false,
      },
      rowTone: "",
    },
    start: {
      thumbOverlay: { Icon: PlayCircle, cls: "text-white/80", dim: true },
      rowTone: "",
    },
    locked: {
      thumbOverlay: { Icon: Lock, cls: "text-white/60", dim: true },
      rowTone: "opacity-70",
    },
  }[lesson.status];

  return (
    <motion.li
      layout
      variants={rowVariants}
      whileHover={reduce || isLocked ? undefined : { y: -3 }}
      className={`group relative flex flex-col gap-4 overflow-hidden rounded-[20px]
                  border bg-[var(--settings-card)] p-4 pl-5
                  ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                  shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.06)]
                  sm:flex-row sm:items-center sm:gap-5 sm:p-5 sm:pl-6
                  transition-[border-color,box-shadow,transform] duration-300
                  ${
                    isContinue
                      ? "border-[#00b533]/50 ring-[#00b533]/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_8px_24px_rgba(0,181,51,0.12)]"
                      : "border-[var(--settings-border)] hover:border-[#00b533]/40 hover:shadow-[var(--pdp-card-hover-sh)]"
                  } ${STATUS.rowTone}`}
    >
      {/* зелёная линия слева */}
      <span
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 w-1 transition-colors duration-300 ${
          isContinue ? "bg-[#00b533]" : "bg-[#00b533]/50"
        }`}
      />

      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-10"
      >
        {!reduce && !isLocked && (
          <span
            className="absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 -translate-x-full
                       bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                       transition-transform duration-[900ms] ease-out
                       group-hover:translate-x-[340%]"
          />
        )}
        <span
          className="absolute inset-0
                     bg-[radial-gradient(120%_120%_at_50%_0%,transparent_55%,rgba(0,0,0,0.18)_100%)]
                     opacity-70"
        />
      </span>

      <div className="relative z-20 flex items-center gap-4 sm:gap-5">
        <span
          className={`hidden sm:flex w-8 shrink-0 justify-center text-xs font-semibold tabular-nums ${
            isContinue ? "text-[#00b533]" : "text-[var(--settings-text-muted)]"
          }`}
        >
          {String(index + 1).padStart(2, "0")}
        </span>

        <button
          type="button"
          onClick={() => canPlay && onPlay(lesson)}
          disabled={!canPlay}
          aria-label={
            canPlay ? `${lesson.title} ${t("videoModal.openAria")}` : undefined
          }
          className={`relative h-16 w-24 sm:h-14 sm:w-20 shrink-0 overflow-hidden rounded-[14px]
                      bg-[var(--muted)]
                      ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                      shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.10)]
                      ${canPlay ? "cursor-pointer" : "cursor-default"}`}
        >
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
              STATUS.thumbOverlay.dim ? "bg-black/40" : "bg-black/30"
            }`}
          >
            <STATUS.thumbOverlay.Icon
              className={`size-7 ${STATUS.thumbOverlay.cls}`}
            />
          </div>
        </button>
      </div>

      <div className="relative z-20 min-w-0 flex-1">
        <div className="mb-1 flex items-center gap-2">
          <h3
            className={`truncate text-base font-bold tracking-[-0.01em] sm:text-lg ${
              isLocked
                ? "text-[var(--settings-text-muted)]"
                : "text-[var(--settings-text)]"
            }`}
            title={lesson.title}
          >
            {lesson.title}
          </h3>
          {isContinue && (
            <span
              className="inline-flex shrink-0 items-center gap-1 rounded-full
                             bg-[#00b533]/10 px-2 py-0.5
                             text-[10px] font-semibold uppercase tracking-[0.12em] text-[#00b533]
                             ring-1 ring-inset ring-[#00b533]/20
                             shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
            >
              <Star className="size-3" /> {t("badges.current")}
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

      <div className="relative z-20 mt-1 flex shrink-0 items-center gap-2 sm:mt-0">
        {lesson.status === "done" && (
          <motion.button
            type="button"
            onClick={() => canPlay && onPlay(lesson)}
            disabled={!canPlay}
            whileHover={reduce ? undefined : { scale: 1.04 }}
            whileTap={reduce ? undefined : { scale: 0.96 }}
            transition={SPRING}
            className="inline-flex items-center gap-1.5 rounded-[14px]
                       border border-[#00b533]/20 bg-[#00b533]/10 px-3.5 py-2
                       text-xs font-semibold text-[#00b533]
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]
                       transition-colors hover:bg-[#00b533]/15"
          >
            <CheckCircle2 className="size-4" /> {t("statuses.done")}
          </motion.button>
        )}
        {lesson.status === "continue" && (
          <Button
            variant="primary"
            size="md"
            className="gap-1.5 px-5 py-2 text-sm rounded-[14px]
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_rgba(0,0,0,0.18)]"
            onClick={() => canPlay && onPlay(lesson)}
          >
            {t("statuses.continue")} <ChevronRight className="size-4" />
          </Button>
        )}
        {lesson.status === "start" && (
          <Button
            variant="secondary"
            size="md"
            className="px-5 py-2 text-sm rounded-[14px]
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.10)]"
            onClick={() => canPlay && onPlay(lesson)}
          >
            {t("statuses.start")}
          </Button>
        )}
        {lesson.status === "locked" && (
          <span
            className="inline-flex items-center gap-1.5 rounded-[14px]
                           border border-[var(--settings-border)]
                           ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                           bg-[var(--muted)] px-3.5 py-2
                           text-xs font-semibold text-[var(--muted-foreground)]
                           shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
          >
            <Lock className="size-4" /> {t("statuses.locked")}
          </span>
        )}
      </div>
    </motion.li>
  );
}

export default function LessonsPage() {
  const { t } = useTranslation("studentLessons");
  const [isLoading, setIsLoading] = useState(true);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [apiLessons, setApiLessons] = useState<Lesson[] | null>(null);
  const [apiStudentInfo, setApiStudentInfo] = useState<{
    name: string;
    role: string;
    progress: string;
    percent: number;
  } | null>(null);
  const reduce = useReducedMotion() ?? false;

  useEffect(() => {
    let cancelled = false;
    studentApi
      .getLessons()
      .then((res) => {
        if (cancelled) return;
        setApiStudentInfo(res.student_info);
        setApiLessons(
          res.lessons.map((l) => ({
            id: l.id,
            key: `l${l.id}`,
            title: l.title,
            sub: l.sub,
            status: l.status,
            videoId: l.youtube_id || "",
            videoFileUrl: l.video_file_url,
            materialUrl: l.material_url || l.materials[0]?.file_url || l.materials[0]?.url || "",
          })),
        );
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const lessons = apiLessons ?? [];
  const studentName = apiStudentInfo?.name ?? "";
  const studentRole = apiStudentInfo?.role ?? "";
  const studentPercentStr = apiStudentInfo
    ? `${apiStudentInfo.percent}%`
    : "0%";
  const studentProgressText = apiStudentInfo?.progress ?? "";

  const { done, total } = useMemo(
    () => ({
      done: lessons.filter((l) => l.status === "done").length,
      total: lessons.length,
    }),
    [lessons],
  );

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen bg-[var(--settings-bg)] p-4 text-[var(--settings-text)]
                      transition-colors duration-300 sm:p-8 lg:p-12"
      >
        <div className="mx-auto max-w-5xl">
          <motion.header
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 24 }}
            className="mb-8 border-b border-white/20 pb-4"
          >
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--settings-text-muted)]">
              {t("header.eyebrow")}
            </p>

            <div className="flex items-center gap-3">
              <span
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-[14px]
                 bg-[#00b533]/10 text-[#00b533]
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.08)]"
              >
                <BookOpen className="size-5" />
              </span>
              <h1 className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl">
                {t("header.title")}
              </h1>
            </div>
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
                <motion.section
                  variants={rowVariants}
                  className="relative overflow-hidden rounded-[28px]
                             border border-[var(--settings-border)]
                             ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                             bg-[var(--settings-card)] p-5 sm:p-6
                             shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                             before:pointer-events-none before:absolute before:inset-0
                             before:rounded-[inherit]
                             before:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                             after:pointer-events-none after:absolute after:inset-x-5 after:top-0
                             after:h-px after:bg-gradient-to-r after:from-transparent
                             after:via-white/25 after:to-transparent"
                >
                  <div
                    className="pointer-events-none absolute -right-20 -top-20 h-56 w-56
                                  rounded-full bg-[#00b533]/5 blur-[64px]"
                  />

                  <div className="relative z-20 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="relative shrink-0">
                        <div
                          className="flex size-14 items-center justify-center rounded-full
                                        border-2 border-[#00b533] bg-[var(--settings-bg)]
                                        ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                                        shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_4px_14px_rgba(0,0,0,0.18)]
                                        sm:size-16"
                        >
                          <User className="size-7 text-gray-400 sm:size-8" />
                        </div>
                        <span
                          className="absolute -bottom-0.5 -right-0.5 rounded-full
                                         border-2 border-[var(--settings-card)]
                                         bg-[#00b533] p-1 text-white
                                         shadow-[0_2px_8px_rgba(0,181,51,0.3)]"
                        >
                          <CheckCircle2 className="size-3" />
                        </span>
                      </div>
                      <div className="min-w-0">
                        <h2 className="truncate text-lg font-bold tracking-[-0.01em] sm:text-xl">
                          {studentName}
                        </h2>
                        <p className="truncate text-sm text-[var(--settings-text-muted)]">
                          {studentRole}
                        </p>
                      </div>
                    </div>

                    <div className="w-full shrink-0 sm:w-64">
                      <div className="mb-2 flex items-baseline justify-between text-xs font-semibold text-[var(--settings-text-muted)]">
                        <span>{t("progress.label")}</span>
                        <span className="text-[#00b533] tabular-nums">
                          {studentPercentStr}
                        </span>
                      </div>
                      <div
                        className="h-2 w-full overflow-hidden rounded-full
                                   bg-[var(--settings-border)]
                                   shadow-[inset_0_1px_2px_rgba(0,0,0,0.25),inset_0_-1px_0_rgba(255,255,255,0.08)]"
                        role="progressbar"
                        aria-valuenow={parseInt(studentPercentStr)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <motion.div
                          className="h-full rounded-full bg-[#00b533]
                                     shadow-[0_0_12px_#00b533,inset_0_1px_0_rgba(255,255,255,0.35)]"
                          initial={{
                            width: reduce ? studentPercentStr : 0,
                          }}
                          animate={{ width: studentPercentStr }}
                          transition={{
                            duration: 1.2,
                            ease: "easeOut",
                            delay: 0.2,
                          }}
                        />
                      </div>
                      <p className="mt-2 truncate text-right text-[11px] text-[var(--settings-text-muted)]">
                        {studentProgressText}
                      </p>
                    </div>
                  </div>
                </motion.section>

                <motion.div
                  variants={rowVariants}
                  className="flex flex-wrap items-center justify-between gap-3 border-b border-white/20 pb-3"
                >
                  <span className="text-xs font-semibold tabular-nums text-[var(--settings-text-muted)]">
                    {done} / {total}
                  </span>
                </motion.div>

                <motion.ul
                  layout
                  variants={listVariants}
                  className="flex flex-col gap-3 sm:gap-4"
                >
                  {lessons.map((lesson, i) => (
                    <LessonRow
                      key={lesson.id}
                      lesson={lesson}
                      index={i}
                      reduce={reduce}
                      onPlay={setActiveLesson}
                    />
                  ))}
                </motion.ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <VideoModal lesson={activeLesson} onClose={() => setActiveLesson(null)} />
    </MotionConfig>
  );
}
