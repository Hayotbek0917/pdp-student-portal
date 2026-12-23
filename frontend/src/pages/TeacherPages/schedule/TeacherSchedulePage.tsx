import { memo, useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type Variants,
} from "framer-motion";
import { Plus, Calendar, Clock, MapPin, Users, Layers } from "lucide-react";
import AddNewLesson from "./ui/AddNewLesson";

const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { type: "spring", stiffness: 380, damping: 28 } as const;

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.03 } },
};

const dayVariants: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.97 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.5, ease: EASE },
  },
};

interface ScheduleItem {
  time: string;
  title: string;
  meta: string;
  room: string;
  students?: number;
}

interface DaySchedule {
  id: string;
  day: string;
  short: string;
  count: number;
  isToday?: boolean;
  items: ScheduleItem[];
}

const schedule: DaySchedule[] = [
  {
    id: "mon",
    day: "Dushanba",
    short: "Du",
    count: 1,
    items: [
      {
        time: "10:00 - 12:00",
        title: "Frontend N32",
        meta: "JavaScript & TypeScript",
        room: "105-xona",
        students: 12,
      },
    ],
  },
  {
    id: "tue",
    day: "Seshanba",
    short: "Se",
    count: 2,
    items: [
      {
        time: "14:00 - 16:00",
        title: "Python Backend #12",
        meta: "Python & Django",
        room: "304-xona (IT Lab)",
        students: 14,
      },
      {
        time: "16:30 - 18:30",
        title: "Web Dasturlash #08",
        meta: "Frontend React & Tailwind",
        room: "201-xona",
        students: 16,
      },
    ],
  },
  {
    id: "wed",
    day: "Chorshanba",
    short: "Cho",
    count: 1,
    items: [
      {
        time: "10:00 - 12:00",
        title: "Frontend N32",
        meta: "JavaScript & TypeScript",
        room: "105-xona",
        students: 12,
      },
    ],
  },
  {
    id: "thu",
    day: "Payshanba",
    short: "Pa",
    count: 2,
    isToday: true,
    items: [
      {
        time: "14:00 - 16:00",
        title: "Python Backend #12",
        meta: "Python & Django",
        room: "304-xona (IT Lab)",
        students: 14,
      },
      {
        time: "16:30 - 18:30",
        title: "Web Dasturlash #08",
        meta: "Frontend React & Tailwind",
        room: "201-xona",
        students: 16,
      },
    ],
  },
  {
    id: "fri",
    day: "Juma",
    short: "Ju",
    count: 1,
    items: [
      {
        time: "10:00 - 12:00",
        title: "Frontend N32",
        meta: "JavaScript & TypeScript",
        room: "105-xona",
        students: 12,
      },
    ],
  },
  {
    id: "sat",
    day: "Shanba",
    short: "Sha",
    count: 2,
    items: [
      {
        time: "14:00 - 16:00",
        title: "Python Backend #12",
        meta: "Python & Django",
        room: "304-xona (IT Lab)",
        students: 14,
      },
      {
        time: "16:30 - 18:30",
        title: "Web Dasturlash #08",
        meta: "Frontend React & Tailwind",
        room: "201-xona",
        students: 16,
      },
    ],
  },
];

const DayCard = memo(function DayCard({
  day,
  reduce,
}: {
  day: DaySchedule;
  reduce: boolean;
}) {
  const { isToday } = day;

  const cardRef = useRef<HTMLElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const mx = useMotionValue(-300);
  const my = useMotionValue(-300);
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(tiltY, { stiffness: 260, damping: 24 });
  const spotlight = useMotionTemplate`radial-gradient(260px circle at ${mx}px ${my}px, var(--pdp-card-shine), transparent 70%)`;

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  const handleMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const el = cardRef.current;
    if (!el || rafRef.current) return;
    const { clientX, clientY } = e;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const r = el.getBoundingClientRect();
      const x = clientX - r.left;
      const y = clientY - r.top;
      mx.set(x);
      my.set(y);
      tiltY.set((x / r.width - 0.5) * 4);
      tiltX.set((0.5 - y / r.height) * 4);
    });
  };

  const handleLeave = () => {
    mx.set(-300);
    my.set(-300);
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <motion.article
      ref={cardRef}
      variants={dayVariants}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      whileHover={reduce ? undefined : { y: -6 }}
      transition={SPRING}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      className="group relative flex h-full flex-col overflow-hidden rounded-[22px] p-px
                 [transform-style:preserve-3d]"
    >
      {/* conic-рамка */}
      {!reduce && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 grid place-items-center
                      transition-opacity duration-500 group-hover:opacity-100
                      ${isToday ? "opacity-80" : "opacity-0"}`}
        >
          <span
            className="block size-[240%] shrink-0
                       bg-[conic-gradient(from_0deg,transparent_0_68%,var(--pdp-card-accent)_88%,var(--pdp-card-accent)_100%)]
                       animate-[spin_4s_linear_infinite]
                       will-change-transform"
          />
        </span>
      )}

      {/* внутренняя карточка */}
      <div
        className={`relative flex size-full flex-col overflow-hidden rounded-[21px]
                    border bg-[var(--pdp-card-bg)] text-[var(--pdp-stat-fg)]
                    shadow-[var(--pdp-stat-shadow)]
                    transition-[border-color,box-shadow] duration-300
                    group-hover:shadow-[var(--pdp-card-hover-sh)]
                    ${
                      isToday
                        ? "border-[var(--pdp-lib-accent-fg)]/50"
                        : "border-[var(--pdp-card-border)] group-hover:border-[var(--pdp-card-hover-br)]"
                    }`}
      >
        {/* glow */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-12 size-44 rounded-full
                     blur-2xl opacity-45 transition-transform duration-700
                     group-hover:scale-150"
          style={{
            background: isToday
              ? "radial-gradient(closest-side, rgba(34,197,94,0.35), transparent)"
              : "radial-gradient(closest-side, var(--pdp-card-glow-a), transparent)",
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
                       -translate-x-full group-hover:translate-x-[420%]
                       transition-transform duration-[1000ms] ease-out
                       bg-gradient-to-r from-transparent via-[var(--pdp-card-shine)] to-transparent"
          />
        )}

        {/* верхний hairline */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-0 h-px
                     bg-gradient-to-r from-transparent via-white/40 to-transparent
                     dark:via-white/15"
        />

        {/* Header */}
        <div
          className={`relative z-10 flex items-center justify-between px-4 py-3 sm:px-5
                      ${
                        isToday
                          ? "border-b border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)]"
                          : "border-b border-[var(--pdp-card-border)]"
                      }`}
        >
          <div className="flex items-center gap-2.5">
            <span
              className={`grid size-8 shrink-0 place-items-center rounded-[10px] border
                          text-[11px] font-bold
                          ${
                            isToday
                              ? "border-[var(--pdp-lib-accent-fg)]/40 bg-[var(--pdp-card-bg)] text-[var(--pdp-lib-accent-fg)]"
                              : "border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] text-[var(--pdp-stat-fg-muted)]"
                          }`}
            >
              {day.short}
            </span>
            <span className="text-[14px] sm:text-[15px] font-bold tracking-[-0.02em] text-[var(--foreground)]">
              {day.day}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {isToday && (
              <span
                className="relative inline-flex items-center gap-1 rounded-full px-2 py-0.5
                           text-[10px] font-semibold uppercase tracking-wide
                           border border-[var(--pdp-lib-accent-fg)]/30
                           bg-[var(--pdp-card-bg)] text-[var(--pdp-lib-accent-fg)]"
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
            <span className="inline-flex items-center gap-1 rounded-[10px] border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] px-2 py-1 text-[11px] font-medium text-[var(--pdp-stat-fg-muted)]">
              <Layers className="size-3" aria-hidden="true" />
              {day.count} ta dars
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="relative z-10 flex flex-1 flex-col gap-3 p-3 sm:p-4">
          {day.items.map((item, idx) => (
            <motion.div
              key={idx}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.4,
                ease: EASE,
                delay: 0.15 + idx * 0.08,
              }}
              className="group/item relative overflow-hidden rounded-[14px] border
                         border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] p-3.5
                         transition-[border-color,box-shadow] duration-300
                         hover:border-[var(--pdp-card-hover-br)]
                         hover:shadow-[var(--pdp-card-hover-sh)]"
            >
              {/* hairline */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-4 top-0 h-px
                           bg-gradient-to-r from-transparent via-white/40 to-transparent
                           dark:via-white/15"
              />

              <div className="flex items-center justify-between gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-[9px] border
                             border-[var(--pdp-lib-accent-fg)]/30
                             bg-[var(--pdp-lib-accent-soft)] px-2 py-1
                             text-[11px] font-semibold tabular-nums
                             text-[var(--pdp-lib-accent-fg)]"
                >
                  <Clock className="size-3.5" aria-hidden="true" />
                  {item.time}
                </span>
                <span className="inline-flex items-center gap-1 truncate text-[11px] font-medium text-[var(--pdp-stat-fg-muted)]">
                  <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.room}</span>
                </span>
              </div>

              <p className="mt-2 text-[14px] sm:text-[15px] font-bold tracking-[-0.02em] text-[var(--foreground)]">
                {item.title}
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] sm:text-[12px] text-[var(--pdp-stat-fg-muted)]">
                <span className="truncate">{item.meta}</span>
                {typeof item.students === "number" && (
                  <span className="inline-flex items-center gap-1">
                    <Users className="size-3.5" aria-hidden="true" />
                    {item.students} o'quvchi
                  </span>
                )}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.article>
  );
});

const TeacherSchedulePage = () => {
  const reduce = useReducedMotion() ?? false;
  const [lessonModalOpen, setLessonModalOpen] = useState(false);

  return (
    <main className="pdp-app-bg relative isolate min-h-screen w-full overflow-hidden px-3 py-5 sm:px-5 sm:py-6 lg:px-6">
      {/* фоновые свечения */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        {[
          {
            pos: "-left-32 -top-40",
            color: "var(--pdp-card-glow-a)",
            x: 80,
            y: 50,
          },
          {
            pos: "-bottom-48 -right-32",
            color: "var(--pdp-card-glow-b)",
            x: -70,
            y: -45,
          },
        ].map((b) => (
          <motion.div
            key={b.pos}
            className={`absolute size-[540px] rounded-full opacity-40 blur-[120px] ${b.pos}`}
            style={{
              background: `radial-gradient(closest-side, ${b.color}, transparent)`,
            }}
            animate={
              reduce
                ? undefined
                : { x: [0, b.x, 0], y: [0, b.y, 0], scale: [1, 1.15, 1] }
            }
            transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
      </div>
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5 sm:gap-6">
        {/* Header */}
        <motion.header
          initial={reduce ? false : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <h1 className="font-heading text-[26px] sm:text-[32px] font-bold tracking-[-0.02em] text-[var(--foreground)]">
              Haftalik dars jadvali
            </h1>
            <p className="mt-1 text-[13px] text-[var(--pdp-stat-fg-muted)]">
              Payshanba, 17-Dekabr, 2026
            </p>
          </div>

          <motion.button
            type="button"
            whileHover={reduce ? undefined : { y: -1, scale: 1.03 }}
            onClick={() => setLessonModalOpen(true)}
            whileTap={reduce ? undefined : { scale: 0.97 }}
            transition={SPRING}
            className="pdp-focus inline-flex w-fit items-center gap-1.5 rounded-[12px]
                       border border-[var(--pdp-lib-accent-fg)]/40
                       bg-[var(--pdp-lib-accent-soft)] px-4 py-2.5
                       text-[12px] sm:text-[13px] font-semibold text-[var(--pdp-lib-accent-fg)]
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_6px_16px_-8px_rgba(0,0,0,0.3)]
                       transition-[border-color,background-color] duration-300
                       hover:border-[var(--pdp-card-hover-br)]
                       focus-visible:outline-2 focus-visible:outline-offset-2
                       focus-visible:outline-[var(--pdp-card-ring)]"
          >
            <Plus className="size-4" aria-hidden="true" />
            Dars qo'shish
          </motion.button>
        </motion.header>

        {/* Info card */}
        <motion.section
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.1 }}
          className="group relative overflow-hidden rounded-[24px] p-px"
        >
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

          <div
            className="relative flex flex-col gap-4 overflow-hidden rounded-[23px]
                       border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)]
                       px-4 py-4 shadow-[var(--pdp-stat-shadow)] sm:flex-row
                       sm:items-center sm:justify-between sm:px-5"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-12 size-44 rounded-full
                         blur-2xl opacity-45 transition-transform duration-700
                         group-hover:scale-125"
              style={{
                background:
                  "radial-gradient(closest-side, rgba(34,197,94,0.28), transparent)",
              }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 top-0 h-px
                         bg-gradient-to-r from-transparent via-white/40 to-transparent
                         dark:via-white/15"
            />

            <div className="relative z-10">
              <h2 className="font-heading text-[15px] sm:text-[17px] font-bold tracking-[-0.02em] text-[var(--foreground)]">
                Haftalik dars jadvali
              </h2>
              <p className="mt-0.5 text-[11px] sm:text-[12px] text-[var(--pdp-stat-fg-muted)]">
                Hafta kunlari kesimida barcha guruhlar va xonalar taqsimoti
              </p>
            </div>

            <span
              className="relative z-10 inline-flex w-fit items-center gap-1.5 rounded-[12px]
                         border border-[var(--pdp-lib-accent-fg)]/30
                         bg-[var(--pdp-lib-accent-soft)] px-3 py-1.5
                         text-[11px] sm:text-[12px] font-semibold
                         text-[var(--pdp-lib-accent-fg)]
                         shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]"
            >
              <Calendar className="size-3.5" aria-hidden="true" />
              Bugun: Payshanba
            </span>
          </div>
        </motion.section>

        {/* Weekly grid */}
        <motion.div
          variants={listVariants}
          initial={reduce ? false : "hidden"}
          animate="show"
          className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
        >
          {schedule.map((day) => (
            <DayCard key={day.id} day={day} reduce={reduce} />
          ))}
        </motion.div>
      </div>
      //{" "}
      <AddNewLesson
        open={lessonModalOpen}
        onClose={() => setLessonModalOpen(false)}
        onSave={(data) => console.log("lesson", data)}
      />
    </main>
  );
};

export default TeacherSchedulePage;
