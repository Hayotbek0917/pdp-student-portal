import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CalendarDays, Clock, DoorOpen, Plus, Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "../../../shared/utils/cn";

const SPRING = { type: "spring", stiffness: 380, damping: 26 } as const;
const SOFT_SPRING = { type: "spring", stiffness: 240, damping: 24 } as const;

interface Lesson {
  id: string;
  time: string;
  roomKey: string;
  group: string;
  stack: string;
  students: number;
}

interface Day {
  id: string;
  isToday?: boolean;
  lessons: Lesson[];
}

const WEEK: Day[] = [
  {
    id: "mon",
    lessons: [
      {
        id: "mon-1",
        time: "10:00 – 12:00",
        roomKey: "r105",
        group: "Frontend N32",
        stack: "JavaScript & TypeScript",
        students: 12,
      },
    ],
  },
  {
    id: "tue",
    lessons: [
      {
        id: "tue-1",
        time: "14:00 – 16:00",
        roomKey: "r304",
        group: "Python Backend #12",
        stack: "Python & Django",
        students: 14,
      },
      {
        id: "tue-2",
        time: "16:30 – 18:30",
        roomKey: "r201",
        group: "Web Dasturlash #08",
        stack: "Frontend React & Tailwind",
        students: 16,
      },
    ],
  },
  {
    id: "wed",
    lessons: [
      {
        id: "wed-1",
        time: "10:00 – 12:00",
        roomKey: "r105",
        group: "Frontend N32",
        stack: "JavaScript & TypeScript",
        students: 12,
      },
    ],
  },
  {
    id: "thu",
    isToday: true,
    lessons: [
      {
        id: "thu-1",
        time: "14:00 – 16:00",
        roomKey: "r304",
        group: "Python Backend #12",
        stack: "Python & Django",
        students: 14,
      },
      {
        id: "thu-2",
        time: "16:30 – 18:30",
        roomKey: "r201",
        group: "Web Dasturlash #08",
        stack: "Frontend React & Tailwind",
        students: 16,
      },
    ],
  },
  {
    id: "fri",
    lessons: [
      {
        id: "fri-1",
        time: "10:00 – 12:00",
        roomKey: "r105",
        group: "Frontend N32",
        stack: "JavaScript & TypeScript",
        students: 12,
      },
    ],
  },
  {
    id: "sat",
    lessons: [
      {
        id: "sat-1",
        time: "14:00 – 16:00",
        roomKey: "r304",
        group: "Python Backend #12",
        stack: "Python & Django",
        students: 14,
      },
      {
        id: "sat-2",
        time: "16:30 – 18:30",
        roomKey: "r201",
        group: "Web Dasturlash #08",
        stack: "Frontend React & Tailwind",
        students: 16,
      },
    ],
  },
];

const TeacherSchedulePage = () => {
  const { t, i18n } = useTranslation("teacherSchedule");
  const reduce = useReducedMotion() ?? false;

  const todayId = useMemo(() => WEEK.find((d) => d.isToday)?.id ?? null, []);
  const [activeDayId, setActiveDayId] = useState<string | null>(todayId);

  const todayRef = useRef<HTMLDivElement>(null);

  const dateLabel = useMemo(() => {
    const localeMap: Record<string, string> = {
      en: "en-US",
      ru: "ru-RU",
      uz: "uz-UZ",
    };
    const locale = localeMap[i18n.language] ?? "en-US";
    return new Intl.DateTimeFormat(locale, {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date());
  }, [i18n.language]);

  const todayDay = useMemo(() => WEEK.find((d) => d.isToday), []);
  const todayLabel = todayDay ? t(`days.${todayDay.id}`) : "";
  const totalToday = todayDay?.lessons.length ?? 0;

  const scrollToToday = () => {
    todayRef.current?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "center",
    });
    setActiveDayId(todayId);
  };

  const container = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: reduce ? 0 : 0.05,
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
        className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold leading-tight tracking-tight text-[var(--foreground)] sm:text-3xl lg:text-[34px]">
            {t("title")}
          </h1>
          <p className="mt-1 text-xs text-[var(--muted-foreground)] sm:text-sm">
            {dateLabel}
          </p>
        </div>

        <button
          type="button"
          className="inline-flex items-center gap-1.5 self-start rounded-xl bg-[#26ae4d]
                     px-4 py-2.5 text-xs font-semibold text-[#06130b]
                     transition-colors hover:bg-[#1f9942]
                     focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50
                     active:scale-[0.98] sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          {t("add")}
        </button>
      </motion.header>

      {/* SUBHEADER PANEL */}
      <motion.section
        variants={fadeUp}
        className="flex flex-col gap-3 rounded-2xl border border-[var(--border)]
                   bg-[var(--card)]/70 p-4 backdrop-blur-xl
                   shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_10px_30px_-20px_rgba(0,0,0,0.7)]
                   sm:flex-row sm:items-center sm:justify-between sm:p-5"
      >
        <div>
          <h2 className="text-base font-semibold text-[var(--foreground)] sm:text-[17px]">
            {t("panelTitle")}
          </h2>
          <p className="mt-0.5 text-xs text-[var(--muted-foreground)] sm:text-sm">
            {t("panelSubtitle")}
          </p>
        </div>

        <button
          type="button"
          onClick={scrollToToday}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-[#26ae4d]/40
                     bg-[#00b533]/10 px-3.5 py-2 text-xs font-semibold text-[#26ae4d]
                     transition-colors hover:bg-[#00b533]/16
                     focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/50
                     active:scale-[0.98] sm:self-auto sm:text-sm"
        >
          <CalendarDays className="h-4 w-4" />
          {t("todayBadge")}: {todayLabel}
        </button>
      </motion.section>

      {/* WEEK GRID */}
      <motion.section
        variants={fadeUp}
        className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
      >
        {WEEK.map((day, idx) => (
          <motion.div
            key={day.id}
            ref={day.isToday ? todayRef : undefined}
            layout
            variants={fadeUp}
            transition={{ ...SPRING, delay: reduce ? 0 : idx * 0.04 }}
            whileHover={reduce ? undefined : { y: -3 }}
            onClick={() => setActiveDayId(day.id)}
            className={cn(
              "relative flex flex-col overflow-hidden rounded-2xl border backdrop-blur-xl transition-colors",
              day.isToday
                ? "border-[#26ae4d]/70 bg-[var(--card)]/80 shadow-[0_0_0_1px_rgba(38,174,77,0.35),0_24px_60px_-30px_rgba(38,174,77,0.7)]"
                : "border-[var(--border)] bg-[var(--card)]/70",
            )}
          >
            <div
              className={cn(
                "flex items-center justify-between px-4 py-3.5",
                day.isToday
                  ? "bg-[#26ae4d] text-[#06130b]"
                  : "border-b border-[var(--border)] text-[var(--foreground)]",
              )}
            >
              <h3 className="text-sm font-bold sm:text-[15px]">
                {t(`days.${day.id}`)}
              </h3>

              {day.isToday ? (
                <span className="relative inline-flex items-center gap-1.5 rounded-lg bg-[#06130b]/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#06130b]">
                  <span className="relative inline-flex h-1.5 w-1.5">
                    <span className="absolute inset-0 rounded-full bg-[#06130b]/70" />
                    <motion.span
                      aria-hidden
                      animate={
                        reduce
                          ? undefined
                          : { scale: [1, 2.4, 1], opacity: [0.7, 0, 0.7] }
                      }
                      transition={{
                        duration: 1.8,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="absolute inset-0 rounded-full bg-[#06130b]/50"
                    />
                  </span>
                  {t("todayTag")}
                </span>
              ) : (
                <span className="text-[11px] font-medium text-[var(--muted-foreground)]">
                  {t("lessonsCount", { count: day.lessons.length })}
                </span>
              )}
            </div>

            <div className="flex flex-1 flex-col gap-2.5 p-3.5 sm:p-4">
              <AnimatePresence mode="popLayout" initial={false}>
                {day.lessons.length > 0 ? (
                  day.lessons.map((l, i) => (
                    <motion.div
                      key={l.id}
                      layout
                      initial={reduce ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduce ? undefined : { opacity: 0, y: -8 }}
                      transition={{
                        ...SOFT_SPRING,
                        delay: reduce ? 0 : i * 0.04,
                      }}
                      className="group flex flex-col gap-1.5 rounded-xl border border-[var(--border)]
                                 bg-[var(--background)]/40 p-3
                                 transition-colors hover:border-[#00b533]/35"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#26ae4d] tabular-nums sm:text-xs">
                          <Clock className="h-3 w-3" />
                          {l.time}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-[var(--muted-foreground)]">
                          <DoorOpen className="h-3 w-3" />
                          {t(`rooms.${l.roomKey}`)}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold leading-tight text-[var(--foreground)]">
                        {l.group}
                      </h4>

                      <p className="flex items-center gap-1.5 text-[11px] text-[var(--muted-foreground)] sm:text-xs">
                        <span className="truncate">{l.stack}</span>
                        <span aria-hidden>•</span>
                        <span className="inline-flex shrink-0 items-center gap-1">
                          <Users className="h-3 w-3" />
                          {t("studentsCount", { count: l.students })}
                        </span>
                      </p>
                    </motion.div>
                  ))
                ) : (
                  <motion.div
                    key="empty"
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-[var(--border)] py-8 text-center text-xs text-[var(--muted-foreground)]"
                  >
                    {t("noLessons")}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {activeDayId === day.id && !day.isToday && (
              <motion.span
                layoutId="schedule-active-ring"
                transition={SPRING}
                className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-[#26ae4d]/30"
              />
            )}
          </motion.div>
        ))}
      </motion.section>

      {/* FOOTER HINT */}
      <motion.p
        variants={fadeUp}
        className="text-center text-[11px] text-[var(--muted-foreground)]"
      >
        {t("footerHint")}: {WEEK.reduce((s, d) => s + d.lessons.length, 0)}{" "}
        {t("lessonsCount", {
          count: WEEK.reduce((s, d) => s + d.lessons.length, 0),
        })}{" "}
        • {t("todayLoad")}: {t("lessonsCount", { count: totalToday })}
      </motion.p>
    </motion.div>
  );
};

export default TeacherSchedulePage;
