// src/pages/parent/ClassSchedulePage.tsx
import { useState, type PointerEvent } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Clock,
  GraduationCap,
  Info,
  User,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";

/* ------------------------------------------------------------------ */
/*  MOTION                                                             */
/* ------------------------------------------------------------------ */

const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;

const MUTED = "text-[var(--pdp-stat-fg-muted)]";
const CARD =
  "border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] shadow-[var(--pdp-stat-shadow)]";
const FOCUS =
  "pdp-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)]";
const ACCENT =
  "border-[var(--pdp-lib-accent-fg)]/35 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]";

/* ------------------------------------------------------------------ */
/*  TYPES + MOCK                                                       */
/* ------------------------------------------------------------------ */

type LessonStatus = "next" | "planned";

interface ScheduleLesson {
  id: string;
  dayKey: "tuesday" | "thursday" | "saturday";
  date: string;
  status: LessonStatus;
  group: string;
  topic: string;
  time: string;
  room: string;
  mentor: string;
}

const LESSONS: ScheduleLesson[] = [
  {
    id: "1",
    dayKey: "tuesday",
    date: "29-Dekabr, 2026",
    status: "next",
    group: "Web Dasturlash #08",
    topic: "10.2 — Next.js Routing",
    time: "16:30 – 18:30",
    room: "201-xona",
    mentor: "Sardorbek Alimov",
  },
  {
    id: "2",
    dayKey: "thursday",
    date: "31-Dekabr, 2026",
    status: "planned",
    group: "Web Dasturlash #08",
    topic: "10.3 — Server Components va Ma'lumot olish",
    time: "16:30 – 18:30",
    room: "201-xona",
    mentor: "Sardorbek Alimov",
  },
  {
    id: "3",
    dayKey: "saturday",
    date: "2-Yanvar, 2027",
    status: "planned",
    group: "Web Dasturlash #08",
    topic: "10.4 — Amaliyot va Mini-loyiha himoyasi",
    time: "16:30 – 18:30",
    room: "201-xona",
    mentor: "Sardorbek Alimov",
  },
];

const META = {
  daysPerWeek: 3,
  start: "16:30",
  end: "18:30",
  room: "201-xona",
  arriveAt: "16:20",
};

/* ------------------------------------------------------------------ */
/*  MOTION VARIANTS                                                    */
/* ------------------------------------------------------------------ */

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.985, filter: "blur(6px)" },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: SPRING,
  },
};

/* ------------------------------------------------------------------ */
/*  POINTER GLOW                                                       */
/* ------------------------------------------------------------------ */

const trackPointer = (e: PointerEvent<HTMLElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - rect.top}px`);
};

/* ------------------------------------------------------------------ */
/*  LESSON CARD                                                        */
/* ------------------------------------------------------------------ */

function LessonCard({
  lesson,
  reduce,
}: {
  lesson: ScheduleLesson;
  reduce: boolean;
}) {
  const { t } = useLazyTranslation("parentClassSchedule");
  const isNext = lesson.status === "next";

  return (
    <motion.li
      layout="position"
      variants={rise}
      whileHover={reduce ? undefined : { y: -4, scale: 1.008 }}
      transition={SPRING}
      onPointerMove={trackPointer}
      className="group relative sm:pl-9"
    >
      {/* timeline dot */}
      <span
        aria-hidden
        className="absolute left-0 top-1/2 hidden size-5 -translate-y-1/2 place-items-center sm:grid"
      >
        {isNext && !reduce && (
          <span className="absolute size-3 animate-ping rounded-full bg-[#00b533] opacity-60 motion-reduce:animate-none" />
        )}
        <motion.span
          key={lesson.status}
          initial={reduce ? false : { scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 14 }}
          className={`relative size-3 rounded-full ${
            isNext ? "bg-[#00b533] shadow-[0_0_12px_#00b533]" : "bg-amber-400"
          }`}
        />
      </span>

      <article
        className={`relative flex flex-col overflow-hidden rounded-[22px] border p-5 transition-[border-color,box-shadow] duration-300 ${
          isNext
            ? "border-[#00b533]/45 bg-[var(--pdp-card-bg)] hover:border-[#00b533]/70 hover:shadow-[0_18px_40px_-22px_rgba(0,181,51,0.6)]"
            : "border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] hover:border-[#00b533]/40 hover:shadow-[0_18px_40px_-24px_rgba(0,181,51,0.45)]"
        }`}
      >
        {/* pointer glow */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(320px_circle_at_var(--x)_var(--y),#00b533,transparent)] opacity-0 transition-opacity duration-300 group-hover:opacity-[0.08]"
        />

        {/* soft halo for next */}
        {isNext && !reduce && (
          <span
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-16 size-44 rounded-full opacity-45 blur-2xl"
            style={{
              background:
                "radial-gradient(closest-side, var(--pdp-lib-accent-fg), transparent)",
            }}
          />
        )}

        {/* top row: date badge + status pill */}
        <div className="relative flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className={`grid size-11 shrink-0 place-items-center rounded-2xl border ${
                isNext
                  ? "border-[#00b533]/40 bg-[#00b533]/10 text-[#00b533]"
                  : "border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] text-[var(--pdp-stat-fg-muted)]"
              }`}
            >
              <CalendarDays className="size-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-[14px] font-bold text-[var(--foreground)]">
                {t(`weekdays.${lesson.dayKey}`)}
              </p>
              <p className={`mt-0.5 text-[12px] font-medium ${MUTED}`}>
                {lesson.date}
              </p>
            </div>
          </div>

          {isNext ? (
            <span
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${ACCENT}`}
            >
              <span className="size-1.5 rounded-full bg-current" />
              {t("status.next")}
            </span>
          ) : (
            <span
              className={`inline-flex shrink-0 items-center rounded-full border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-2.5 py-1 text-[11px] font-semibold ${MUTED}`}
            >
              {t("status.planned")}
            </span>
          )}
        </div>

        {/* group + topic */}
        <div className="relative mt-5">
          <h2 className="font-heading text-[18px] font-extrabold tracking-[-0.02em] text-[var(--foreground)] sm:text-[20px]">
            {lesson.group}
          </h2>
          <p
            className={`mt-1.5 text-[13px] font-medium ${
              isNext ? "text-[#00b533]" : MUTED
            }`}
          >
            {lesson.topic}
          </p>
        </div>

        {/* divider */}
        <div className="relative my-4 h-px w-full bg-[var(--pdp-card-border)]" />

        {/* meta */}
        <div className="relative mt-auto flex flex-col gap-2 text-[12px]">
          <div className="flex items-center gap-2">
            <Clock
              className={`size-3.5 shrink-0 ${
                isNext ? "text-[#00b533]" : MUTED
              }`}
              aria-hidden
            />
            <span
              className={`font-semibold tabular-nums ${
                isNext ? "text-[#00b533]" : "text-[var(--foreground)]"
              }`}
            >
              {lesson.time}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className={`inline-flex items-center gap-1.5 ${MUTED}`}>
              <Building2 className="size-3.5 shrink-0" aria-hidden />
              {lesson.room}
            </span>
            <span className={`inline-flex items-center gap-1.5 ${MUTED}`}>
              <User className="size-3.5 shrink-0" aria-hidden />
              {lesson.mentor}
            </span>
          </div>
        </div>
      </article>
    </motion.li>
  );
}

/* ------------------------------------------------------------------ */
/*  PAGE                                                               */
/* ------------------------------------------------------------------ */

const ClassSchedulePage = () => {
  const { t, ready } = useLazyTranslation("parentClassSchedule");
  const reduce = useReducedMotion() ?? false;
  const [lessons] = useState<ScheduleLesson[]>(LESSONS);

  return (
    <MotionConfig reducedMotion="user">
      <main className="pdp-app-bg relative isolate min-h-screen w-full overflow-x-clip px-3 py-5 tabular-nums sm:px-5 sm:py-6 lg:px-6">
        {/* background glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <motion.div
            className="absolute -top-40 -left-32 size-[480px] rounded-full opacity-30 blur-[120px]"
            style={{
              background:
                "radial-gradient(closest-side, rgba(0,181,51,0.55), transparent)",
            }}
            animate={reduce ? undefined : { x: [0, 26, 0], y: [0, 18, 0] }}
            transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute -bottom-48 -right-32 size-[520px] rounded-full opacity-25 blur-[120px]"
            style={{
              background:
                "radial-gradient(closest-side, var(--pdp-card-glow-b), transparent)",
            }}
            animate={reduce ? undefined : { x: [0, -22, 0], y: [0, -16, 0] }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 2,
            }}
          />
        </div>

        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5">
          {/* Header */}
          <motion.header
            initial={reduce ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label={t("actions.back")}
                className={`${FOCUS} grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] text-[var(--foreground)] transition-colors hover:border-[#00b533]/50`}
              >
                <ArrowLeft className="size-4" aria-hidden />
              </button>
              <div className="min-w-0">
                <h1 className="font-heading text-[24px] font-extrabold tracking-[-0.02em] text-[var(--foreground)] sm:text-[30px]">
                  {ready ? t("page.title") : "\u00A0"}
                </h1>
                <p className={`mt-1 text-[13px] ${MUTED}`}>
                  {ready ? t("page.subtitle") : "\u00A0"}
                </p>
              </div>
            </div>

            <div
              className={`inline-flex w-fit shrink-0 items-center gap-2 rounded-[11px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-3 py-2 text-[12px] font-medium ${MUTED}`}
            >
              <CalendarDays className="size-3.5 text-[#00b533]" aria-hidden />
              {t("meta.daysPerWeek", { count: META.daysPerWeek })} •{" "}
              {t("meta.timeRange", { start: META.start, end: META.end })}
            </div>
          </motion.header>

          {/* Timeline + lessons */}
          {lessons.length > 0 ? (
            <motion.section
              variants={stagger}
              initial={reduce ? false : "hidden"}
              animate="show"
              className="relative"
            >
              {/* vertical timeline line */}
              <motion.span
                aria-hidden
                initial={reduce ? false : { scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.9, delay: 0.15 }}
                className="absolute bottom-6 left-[7px] top-6 hidden w-0.5 origin-top bg-gradient-to-b from-[#00b533] via-[#00b533]/60 to-amber-500/40 sm:block"
              />

              <ul className="relative flex flex-col gap-4">
                <AnimatePresence mode="popLayout">
                  {lessons.map((lesson) => (
                    <LessonCard
                      key={lesson.id}
                      lesson={lesson}
                      reduce={reduce}
                    />
                  ))}
                </AnimatePresence>
              </ul>
            </motion.section>
          ) : (
            <motion.section
              initial={reduce ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={SPRING}
              className={`${CARD} flex flex-col items-center gap-3 rounded-[22px] px-6 py-16 text-center`}
            >
              <span className="grid size-14 place-items-center rounded-full bg-[#00b533]/10 text-[#00b533]">
                <GraduationCap className="size-7" aria-hidden />
              </span>
              <div>
                <p className="font-semibold text-[var(--foreground)]">
                  {t("empty.title")}
                </p>
                <p className={`mt-1 text-xs ${MUTED}`}>{t("empty.hint")}</p>
              </div>
            </motion.section>
          )}

          {/* Bottom info banner */}
          <motion.section
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.15 }}
            className={`${CARD} flex flex-col gap-3 rounded-[18px] p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-5`}
          >
            <div className="flex items-start gap-3">
              <span
                className={`grid size-9 shrink-0 place-items-center rounded-[11px] border ${ACCENT}`}
              >
                <Info className="size-4" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="text-[14px] font-bold text-[var(--foreground)]">
                  {t("info.title")}
                </p>
                <p className={`mt-0.5 text-[12px] sm:text-[13px] ${MUTED}`}>
                  {t("info.text", {
                    time: META.arriveAt,
                    room: META.room,
                  })}
                </p>
              </div>
            </div>

            <Link
              to="/parent/attendance"
              className={`${FOCUS} group relative inline-flex w-fit shrink-0 cursor-pointer items-center gap-1.5 overflow-hidden rounded-xl bg-[#00b533] px-4 py-2.5 text-[12px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_8px_22px_-8px_rgba(0,181,51,0.7)]`}
            >
              {!reduce && (
                <motion.span
                  aria-hidden
                  animate={{ x: ["-150%", "250%"] }}
                  transition={{
                    duration: 1.1,
                    repeat: Infinity,
                    repeatDelay: 2.2,
                  }}
                  className="absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent"
                />
              )}
              <span className="relative">{t("info.cta")}</span>
              <span
                aria-hidden
                className="relative inline-block transition-transform duration-300 group-hover:translate-x-0.5"
              >
                →
              </span>
            </Link>
          </motion.section>
        </div>
      </main>
    </MotionConfig>
  );
};

export default ClassSchedulePage;
