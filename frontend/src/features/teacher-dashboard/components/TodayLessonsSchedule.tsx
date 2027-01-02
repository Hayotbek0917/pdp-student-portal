import { memo, useEffect, useRef } from "react";
import type { TeacherDashboardData } from "../types/teacherDashboard-types";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type Variants,
} from "framer-motion";
import { ArrowRight, Clock, MapPin, Users } from "lucide-react";
import { Link } from "react-router-dom";

const EASE = [0.22, 1, 0.36, 1] as const;

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};

const rowVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};

const lessons: Array<{
  id: string;
  time: string;
  title: string;
  room: string;
  students: string;
  topic: string;
  isToday: boolean;
}> = [];

function LessonRow({
  lesson,
  reduce,
}: {
  lesson: (typeof lessons)[number];
  reduce: boolean;
  index: number;
}) {
  const rowRef = useRef<HTMLLIElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const mx = useMotionValue(-300);
  const my = useMotionValue(-300);
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(tiltY, { stiffness: 260, damping: 24 });
  const spotlight = useMotionTemplate`radial-gradient(220px circle at ${mx}px ${my}px, var(--pdp-card-shine), transparent 70%)`;

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  const handleMove = (e: React.PointerEvent<HTMLLIElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const el = rowRef.current;
    if (!el || rafRef.current) return;
    const { clientX, clientY } = e;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const r = el.getBoundingClientRect();
      const x = clientX - r.left;
      const y = clientY - r.top;
      mx.set(x);
      my.set(y);
      tiltY.set((x / r.width - 0.5) * 2.5);
      tiltX.set(-(y / r.height - 0.5) * 2.5);
    });
  };

  const handleLeave = () => {
    mx.set(-300);
    my.set(-300);
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <motion.li
      ref={rowRef}
      variants={rowVariants}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className="group relative overflow-hidden rounded-[16px] p-px
                 [transform-style:preserve-3d] [perspective:900px]
                 transition-[box-shadow] duration-300"
      style={{ rotateX, rotateY, transformPerspective: 900 }}
    >
      {/* conic-рамка на hover */}
      {!reduce && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid place-items-center
                     opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        >
          <span
            className="block size-[240%] shrink-0
                       bg-[conic-gradient(from_0deg,transparent_0_68%,var(--pdp-card-accent)_88%,var(--pdp-card-accent)_100%)]
                       animate-[spin_4s_linear_infinite]
                       [animation-play-state:paused] group-hover:[animation-play-state:running]
                       will-change-transform"
          />
        </span>
      )}

      {/* внутренняя строка */}
      <div
        className="relative flex flex-col gap-3 overflow-hidden rounded-[15px]
                   border border-[var(--pdp-card-border)]
                   bg-[var(--pdp-stat-bg)] px-4 py-3.5
                   shadow-[var(--pdp-stat-shadow)]
                   transition-[border-color,box-shadow] duration-300
                   group-hover:border-[var(--pdp-card-hover-br)]
                   group-hover:shadow-[var(--pdp-card-hover-sh)]
                   sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4"
      >
        {/* glow */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-14 -right-10 size-36 rounded-full
                     blur-2xl opacity-45 transition-transform duration-700 ease-out
                     group-hover:scale-125 group-hover:translate-x-2 group-hover:translate-y-2"
          style={{
            background:
              "radial-gradient(closest-side, rgba(34,197,94,0.28), transparent)",
          }}
        />

        {/* spotlight */}
        {!reduce && (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0
                       mix-blend-soft-light transition-opacity duration-500
                       group-hover:opacity-100"
            style={{ background: spotlight }}
          />
        )}

        {/* бегущий блик */}
        {!reduce && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                       -translate-x-full group-hover:translate-x-[320%]
                       transition-transform duration-[900ms] ease-out
                       bg-gradient-to-r from-transparent via-[var(--pdp-card-shine)] to-transparent"
          />
        )}

        {/* hairline */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-0 h-px
                     bg-gradient-to-r from-transparent via-white/40 to-transparent
                     dark:via-white/15"
        />

        <div className="relative z-10 flex min-w-0 items-center gap-3 sm:gap-4">
          {/* время */}
          <span
            className="inline-flex shrink-0 items-center gap-1.5 rounded-[12px] px-3 py-2
                       text-[11px] sm:text-[12px] font-semibold tabular-nums
                       border border-[var(--pdp-lib-accent-fg)]/30
                       bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_4px_12px_-6px_rgba(0,0,0,0.25)]
                       transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]
                       group-hover:scale-105 group-hover:-rotate-2"
          >
            <Clock className="size-3.5" aria-hidden="true" />
            {lesson.time}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="truncate text-[14px] sm:text-[16px] font-bold tracking-[-0.02em] text-[var(--foreground)]">
                {lesson.title}
              </p>
              {lesson.isToday && (
                <span
                  className="relative inline-flex items-center gap-1 rounded-full px-2 py-0.5
                             text-[10px] font-semibold
                             bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]
                             border border-[var(--pdp-lib-accent-fg)]/25"
                >
                  {!reduce && (
                    <span className="relative flex size-1.5">
                      <span className="absolute inset-0 rounded-full bg-current opacity-60 animate-ping" />
                      <span className="relative size-1.5 rounded-full bg-current" />
                    </span>
                  )}
                  Bugun
                </span>
              )}
            </div>

            <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] sm:text-[12px] text-[var(--pdp-stat-fg-muted)]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5" aria-hidden="true" />
                <span className="truncate">{lesson.room}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="size-3.5" aria-hidden="true" />
                <span className="truncate">{lesson.students}</span>
              </span>
              <span className="truncate">{lesson.topic}</span>
            </p>
          </div>
        </div>

        <Link to="/teacher/attendance">
          <motion.button
            type="button"
            whileHover={reduce ? undefined : { y: -1, scale: 1.03 }}
            whileTap={reduce ? undefined : { scale: 0.97 }}
            transition={{ type: "spring", stiffness: 420, damping: 24 }}
            className="pdp-focus relative z-10 inline-flex shrink-0 cursor-pointer items-center justify-center gap-2
                     rounded-[12px] border border-[var(--pdp-card-border)]
                     bg-[var(--pdp-card-bg)] px-4 py-2.5
                     text-[12px] font-semibold text-[var(--foreground)]
                     ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                     shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_4px_14px_-8px_rgba(0,0,0,0.35)]
                     transition-[border-color,color,background-color] duration-300
                     hover:border-[var(--pdp-card-hover-br)]
                     hover:text-[var(--pdp-lib-accent-fg)]
                     focus-visible:outline-2 focus-visible:outline-offset-2
                     focus-visible:outline-[var(--pdp-card-ring)]
                     sm:self-center"
          >
            Davomat qilish
            <ArrowRight
              className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </motion.button>
        </Link>
      </div>
    </motion.li>
  );
}

export const TodayLessonsSchedule = memo(function TodayLessonsSchedule({
  items,
}: {
  items?: TeacherDashboardData["today_schedule"];
} = {}) {
  const reduce = useReducedMotion() ?? false;
  const resolvedLessons = items
    ? items.map((item) => ({
        id: item.id,
        time: item.time,
        title: item.title,
        room: item.room,
        students: `${item.students_count} o'quvchi`,
        topic: item.topic,
        isToday: item.is_today,
      }))
    : lessons;

  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, ease: EASE, delay: 0.2 }}
      className="group relative overflow-hidden rounded-[22px] p-px
                 [transform-style:preserve-3d]"
      style={{
        backgroundColor: "transparent",
      }}
    >
      {/* внешняя conic-рамка на hover секции */}
      {!reduce && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid place-items-center
                     opacity-0 transition-opacity duration-700 group-hover:opacity-100"
        >
          <span
            className="block size-[180%] shrink-0
                       bg-[conic-gradient(from_0deg,transparent_0_70%,var(--pdp-card-accent)_90%,var(--pdp-card-accent)_100%)]
                       animate-[spin_6s_linear_infinite]
                       [animation-play-state:paused] group-hover:[animation-play-state:running]
                       will-change-transform"
          />
        </span>
      )}

      {/* внутренняя стеклянная карточка */}
      <div
        className="relative overflow-hidden rounded-[21px]
                   border border-[var(--pdp-card-border)]
                   bg-[var(--pdp-card-bg)]
                   p-5 sm:p-6
                   shadow-[var(--pdp-stat-shadow)]
                   transition-[border-color,box-shadow] duration-300"
      >
        {/* фон-glow */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 size-64 rounded-full blur-[64px] opacity-50
                     transition-transform duration-700 ease-out group-hover:scale-125"
          style={{
            background:
              "radial-gradient(closest-side, rgba(34,197,94,0.25), transparent)",
          }}
        />

        {/* верхний hairline */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px
                     bg-gradient-to-r from-transparent via-white/40 to-transparent
                     dark:via-white/15"
        />

        <div className="relative z-10 mb-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="relative inline-flex size-2 rounded-full bg-[var(--pdp-lib-accent-fg)]">
                {!reduce && (
                  <span
                    className="pdp-ping absolute inset-0 rounded-full bg-[var(--pdp-lib-accent-fg)]"
                    aria-hidden="true"
                  />
                )}
              </span>
              <h3 className="font-heading text-[16px] sm:text-[18px] font-bold tracking-[-0.02em] text-[var(--foreground)]">
                Bugungi darslar jadvali
              </h3>
            </div>
            <p className="mt-1 text-[12px] sm:text-[13px] text-[var(--pdp-stat-fg-muted)]">
              {[
                "Yakshanba",
                "Dushanba",
                "Seshanba",
                "Chorshanba",
                "Payshanba",
                "Juma",
                "Shanba",
              ][new Date().getDay()]}{" "}
              kuni o&apos;tiladigan mashg&apos;ulotlar
            </p>
          </div>

          <Link to="/teacher/schedule">
            <motion.button
              type="button"
              whileHover={reduce ? undefined : { x: 2 }}
              whileTap={reduce ? undefined : { scale: 0.97 }}
              transition={{ type: "spring", stiffness: 420, damping: 24 }}
              className="pdp-focus inline-flex shrink-0 cursor-pointer items-center gap-1.5
                       rounded-full border border-[var(--pdp-lib-accent-fg)]/25
                       bg-[var(--pdp-lib-accent-soft)] px-3 py-1.5
                       text-[11px] sm:text-[12px] font-semibold text-[var(--pdp-lib-accent-fg)]
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]
                       transition-[border-color,color,background-color] duration-300
                       hover:border-[var(--pdp-card-hover-br)]
                       focus-visible:outline-2 focus-visible:outline-offset-2
                       focus-visible:outline-[var(--pdp-card-ring)]"
            >
              To'liq jadval
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </motion.button>
          </Link>
        </div>

        <motion.ul
          variants={listVariants}
          initial={reduce ? false : "hidden"}
          animate="show"
          className="relative z-10 space-y-3"
        >
          {resolvedLessons.map((lesson, i) => (
            <LessonRow
              key={lesson.id}
              lesson={lesson}
              reduce={reduce}
              index={i}
            />
          ))}
        </motion.ul>
      </div>
    </motion.section>
  );
});
