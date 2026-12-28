// src/pages/parent/ClassSchedulePage.tsx
import {
  MotionConfig,
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react";
import { Building2, CalendarDays, Clock, Info } from "lucide-react";
import { Link } from "react-router-dom";

const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { type: "spring", stiffness: 300, damping: 28 } as const;

const MUTED = "text-[var(--pdp-stat-fg-muted)]";
const CARD =
  "border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] shadow-[var(--pdp-stat-shadow)]";
const FOCUS =
  "pdp-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)]";
const ACCENT =
  "border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]";

type LessonStatus = "next" | "planned";

interface ScheduleLesson {
  id: string;
  day: string;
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
    day: "Seshanba",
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
    day: "Payshanba",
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
    day: "Shanba",
    date: "2-Yanvar, 2027",
    status: "planned",
    group: "Web Dasturlash #08",
    topic: "10.4 — Amaliyot va Mini-loyiha himoyasi",
    time: "16:30 – 18:30",
    room: "201-xona",
    mentor: "Sardorbek Alimov",
  },
];

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: SPRING },
};

const ClassSchedulePage = () => {
  const reduce = useReducedMotion() ?? false;

  return (
    <MotionConfig reducedMotion="user">
      <main className="pdp-app-bg relative isolate min-h-screen w-full overflow-x-clip px-3 py-5 tabular-nums sm:px-5 sm:py-6 lg:px-6">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5">
          {/* Header */}
          <motion.header
            initial={reduce ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="flex items-center justify-between gap-3"
          >
            <h1 className="font-heading text-[24px] font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-[30px]">
              Dars jadvali
            </h1>

            <div
              className={`inline-flex items-center gap-2 rounded-[11px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-3 py-2 text-[12px] font-medium ${MUTED}`}
            >
              <CalendarDays
                className="size-3.5 text-[var(--pdp-lib-accent-fg)]"
                aria-hidden="true"
              />
              Haftada 3 kun • 16:30 – 18:30
            </div>
          </motion.header>

          {/* Lessons grid */}
          <motion.section
            variants={stagger}
            initial={reduce ? false : "hidden"}
            animate="show"
            className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
          >
            {LESSONS.map((lesson) => {
              const isNext = lesson.status === "next";
              return (
                <motion.article
                  key={lesson.id}
                  variants={rise}
                  whileHover={reduce ? undefined : { y: -4 }}
                  transition={SPRING}
                  className={`relative flex flex-col overflow-hidden rounded-[22px] p-px ${
                    isNext
                      ? "border border-[var(--pdp-lib-accent-fg)]/40"
                      : "border border-transparent"
                  }`}
                >
                  {/* мягкое свечение для активной (следующей) карточки */}
                  {isNext && !reduce && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-16 -top-16 size-44 rounded-full opacity-45 blur-2xl"
                      style={{
                        background:
                          "radial-gradient(closest-side, var(--pdp-lib-accent-fg), transparent)",
                      }}
                    />
                  )}

                  <div
                    className={`relative flex flex-1 flex-col rounded-[21px] p-5 transition-colors duration-500 ${
                      isNext
                        ? "bg-[var(--pdp-lib-accent-soft)]/60"
                        : "bg-[var(--pdp-stat-bg)]"
                    } border border-[var(--pdp-card-border)] ${
                      isNext
                        ? "hover:border-[var(--pdp-lib-accent-fg)]/50"
                        : "hover:border-[var(--pdp-card-hover-br)]"
                    }`}
                  >
                    {/* Top row: day/date + status pill */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[14px] font-bold text-[var(--foreground)]">
                          {lesson.day}
                        </p>
                        <p
                          className={`mt-0.5 text-[12px] font-medium ${MUTED}`}
                        >
                          {lesson.date}
                        </p>
                      </div>

                      {isNext ? (
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold ${ACCENT}`}
                        >
                          Keyingi dars
                        </span>
                      ) : (
                        <span
                          className={`inline-flex items-center rounded-full border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-2.5 py-1 text-[11px] font-semibold ${MUTED}`}
                        >
                          Rejalashtirilgan
                        </span>
                      )}
                    </div>

                    {/* Group + topic */}
                    <div className="mt-5">
                      <h2 className="font-heading text-[18px] font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-[20px]">
                        {lesson.group}
                      </h2>
                      <p
                        className={`mt-1.5 text-[13px] font-medium ${
                          isNext ? "text-[var(--pdp-lib-accent-fg)]" : MUTED
                        }`}
                      >
                        {lesson.topic}
                      </p>
                    </div>

                    {/* Divider */}
                    <div className="my-4 h-px w-full bg-[var(--pdp-card-border)]" />

                    {/* Meta: time + room/mentor */}
                    <div className="mt-auto flex flex-col gap-2 text-[12px]">
                      <div className="flex items-center gap-2">
                        <Clock
                          className={`size-3.5 shrink-0 ${
                            isNext ? "text-[var(--pdp-lib-accent-fg)]" : MUTED
                          }`}
                          aria-hidden="true"
                        />
                        <span
                          className={`font-semibold ${
                            isNext
                              ? "text-[var(--pdp-lib-accent-fg)]"
                              : "text-[var(--foreground)]"
                          }`}
                        >
                          {lesson.time}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Building2
                          className={`size-3.5 shrink-0 ${MUTED}`}
                          aria-hidden="true"
                        />
                        <span className={MUTED}>
                          {lesson.room} • {lesson.mentor}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </motion.section>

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
                <Info className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[14px] font-bold text-[var(--foreground)]">
                  Darsga kelish tartibi
                </p>
                <p className={`mt-0.5 text-[12px] sm:text-[13px] ${MUTED}`}>
                  O‘quvchilar mashg‘ulot boshlanishidan 10 daqiqa oldin (16:20
                  da) 201-xonada bo‘lishlari tavsiya etiladi.
                </p>
              </div>
            </div>

            <Link
              to="/parent/attendance"
              className={`${FOCUS} group inline-flex w-fit shrink-0 items-center gap-1.5 rounded-[10px] px-2 py-1 text-[12px] font-semibold text-[var(--pdp-lib-accent-fg)] transition-colors hover:text-[var(--pdp-lib-accent-fg)]/80`}
            >
              Davomatni ko&apos;rish
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-300 group-hover:translate-x-0.5"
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
