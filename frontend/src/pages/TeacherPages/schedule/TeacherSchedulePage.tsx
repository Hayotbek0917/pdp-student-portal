import {
  memo,
  useEffect,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValue,
  useSpring,
} from "framer-motion";
import NumberFlow from "@number-flow/react";
import {
  BookOpen,
  Calendar,
  CalendarDays,
  CheckCircle2,
  Clock,
  Layers,
  Loader2,
  MapPin,
  Plus,
  Users,
  XCircle,
} from "lucide-react";
import AddNewLesson from "./ui/AddNewLesson";
import {
  useActOnBookingMutation,
  useCreateScheduleSlotMutation,
  useTeacherBookingsQuery,
  useTeacherGroups,
  useTeacherScheduleQuery,
} from "../../../features/teacher-dashboard/models/teacherDashboard.queries";

const EASE = [0.22, 1, 0.36, 1] as const;
const SMOOTH = { duration: 0.7, ease: EASE } as const;
const GLIDE = { type: "spring", duration: 0.7, bounce: 0 } as const;

interface Lesson {
  time: string;
  title: string;
  meta: string;
  room: string;
  students: number;
}

const schedule: { day: string; short: string; items: Lesson[] }[] = [
  { day: "Dushanba", short: "Du", items: [] },
  { day: "Seshanba", short: "Se", items: [] },
  { day: "Chorshanba", short: "Cho", items: [] },
  { day: "Payshanba", short: "Pa", items: [] },
  { day: "Juma", short: "Ju", items: [] },
  { day: "Shanba", short: "Sha", items: [] },
];
type Day = (typeof schedule)[number];

const MONTHS = [
  "Yanvar",
  "Fevral",
  "Mart",
  "Aprel",
  "May",
  "Iyun",
  "Iyul",
  "Avgust",
  "Sentabr",
  "Oktabr",
  "Noyabr",
  "Dekabr",
];
const STATS = [
  { label: "Haftalik darslar", value: 0, Icon: BookOpen },
  { label: "Guruhlar", value: 0, Icon: Layers },
  {
    label: "O'quvchilar",
    value: 0,
    Icon: Users,
  },
];

const ACCENT =
  "border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]";
const MUTED = "text-[var(--pdp-stat-fg-muted)]";
const FOCUS =
  "pdp-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)]";

/** Доля прошедшего времени урока: 0..1, если урок идёт сейчас, иначе null */
function progressOf(time: string, now: Date) {
  const [start, end] = time.split(" - ").map((t) => {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
  });
  const current = now.getHours() * 60 + now.getMinutes();
  return current >= start && current < end
    ? (current - start) / (end - start)
    : null;
}

/** Карточка с мягким свечением за курсором (двигается только transform) */
function GlowCard({
  active,
  children,
}: {
  active: boolean;
  children: ReactNode;
}) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 90, damping: 22 });
  const y = useSpring(my, { stiffness: 90, damping: 22 });

  const move = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(e.clientX - r.left - 180);
    my.set(e.clientY - r.top - 180);
  };

  return (
    <motion.article
      onPointerMove={move}
      whileHover={{ y: -4 }}
      transition={SMOOTH}
      className="group relative flex h-full flex-col overflow-hidden rounded-[22px] p-px"
    >
      {active && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid place-items-center motion-reduce:hidden"
        >
          <span className="block size-[240%] shrink-0 animate-[spin_9s_linear_infinite] bg-[conic-gradient(from_0deg,transparent_0_55%,var(--pdp-card-accent)_85%,transparent)]" />
        </span>
      )}
      <div
        className={`relative flex flex-1 flex-col overflow-hidden rounded-[21px] border bg-[var(--pdp-card-bg)] shadow-[var(--pdp-stat-shadow)] transition-[border-color] duration-700 ${active ? "border-[var(--pdp-lib-accent-fg)]/50" : "border-[var(--pdp-card-border)] group-hover:border-[var(--pdp-card-hover-br)]"}`}
      >
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 size-[360px] rounded-full opacity-0 transition-opacity duration-700 group-hover:opacity-100"
          style={{
            x,
            y,
            background:
              "radial-gradient(closest-side, var(--pdp-card-shine), transparent)",
          }}
        />
        {children}
      </div>
    </motion.article>
  );
}

const DayCard = memo(function DayCard({
  day,
  isToday,
  now,
}: {
  day: Day;
  isToday: boolean;
  now: Date;
}) {
  return (
    <GlowCard active={isToday}>
      <div
        className={`relative flex items-center justify-between border-b px-4 py-3 ${isToday ? "border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)]" : "border-[var(--pdp-card-border)]"}`}
      >
        <h3 className="text-[15px] font-bold text-[var(--foreground)]">
          {day.day}
        </h3>
        <div className="flex items-center gap-2 text-[11px] font-medium">
          {isToday && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-semibold ${ACCENT}`}
            >
              <span className="size-1.5 rounded-full bg-current motion-safe:animate-pulse" />
              Bugun
            </span>
          )}
          <span className={MUTED}>{day.items.length} ta dars</span>
        </div>
      </div>

      <ol className="relative flex flex-col gap-3 p-4 pl-9">
        {/* линия расписания, которая прорисовывается */}
        <motion.span
          aria-hidden="true"
          className="absolute bottom-6 left-[18px] top-6 w-px origin-top bg-[var(--pdp-lib-accent-fg)] opacity-40"
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 1.4, delay: 0.3, ease: EASE }}
        />
        {day.items.map((item, i) => {
          const progress = isToday ? progressOf(item.time, now) : null;
          return (
            <motion.li
              key={`${day.day}-${item.time}-${item.room}-${i}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...SMOOTH, delay: 0.15 + i * 0.12 }}
              className="relative rounded-[14px] border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] p-3.5 transition-colors duration-500 hover:border-[var(--pdp-card-hover-br)]"
            >
              <span
                aria-hidden="true"
                className="absolute -left-[22px] top-5 size-2.5 rounded-full border-2 border-[var(--pdp-lib-accent-fg)] bg-[var(--pdp-card-bg)]"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-[9px] border px-2 py-1 text-[11px] font-semibold tabular-nums ${ACCENT}`}
                >
                  <Clock className="size-3.5" aria-hidden="true" />
                  {item.time}
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-medium ${MUTED}`}
                >
                  <MapPin className="size-3.5" aria-hidden="true" />
                  {item.room}
                </span>
              </div>
              <p className="mt-2 text-[15px] font-bold tracking-[-0.02em] text-[var(--foreground)]">
                {item.title}
              </p>
              <p
                className={`mt-1 flex flex-wrap items-center gap-x-3 text-[12px] ${MUTED}`}
              >
                <span>{item.meta}</span>
                <span className="inline-flex items-center gap-1">
                  <Users className="size-3.5" aria-hidden="true" />
                  {item.students} o'quvchi
                </span>
              </p>
              {progress !== null && (
                <div className="mt-3 flex items-center gap-2 text-[11px] font-semibold text-[var(--pdp-lib-accent-fg)]">
                  Hozir
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--pdp-hw-track)]">
                    <motion.span
                      className="block h-full origin-left rounded-full bg-[var(--pdp-lib-accent-fg)]"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: progress }}
                      transition={{ duration: 1.4, ease: EASE }}
                    />
                  </span>
                </div>
              )}
            </motion.li>
          );
        })}
      </ol>
    </GlowCard>
  );
});

const TeacherSchedulePage = () => {
  const [lessonModalOpen, setLessonModalOpen] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [now, setNow] = useState(() => new Date());
  const [ready, setReady] = useState(false);
  const { data: schedData, isError: schedError } = useTeacherScheduleQuery();
  const { data: groupsList = [], isError: groupsError } = useTeacherGroups();
  const { data: bookings = [] } = useTeacherBookingsQuery("upcoming");
  const actOnBookingMutation = useActOnBookingMutation();
  const createSlotMutation = useCreateScheduleSlotMutation();
  const [actionError, setActionError] = useState<string | null>(null);

  const liveDays: Day[] = schedData?.days?.length
    ? schedData.days.map((d) => ({
        day: d.day,
        short: d.short,
        items: d.items.map((item) => ({
          time: item.time_range,
          title: item.group_name,
          meta: item.course_title,
          room: item.room,
          students: item.students_count,
        })),
      }))
    : schedule;

  const summaryStats = schedData?.days?.length
    ? [
        {
          label: "Haftalik darslar",
          value: schedData.summary.weekly_lessons_count,
          Icon: BookOpen,
        },
        {
          label: "Guruhlar",
          value: schedData.summary.groups_count,
          Icon: Layers,
        },
        {
          label: "O'quvchilar",
          value: schedData.summary.students_count,
          Icon: Users,
        },
      ]
    : STATS;

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => setReady(true));
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearInterval(id);
    };
  }, []);

  const todayIndex = now.getDay() - 1; // воскресенье = -1
  const todayName = liveDays[todayIndex]?.day ?? "Yakshanba";
  const tabs = [
    { short: "Hafta", index: null },
    ...liveDays.map((d, index) => ({ short: d.short, index })),
  ];
  const visible = liveDays
    .map((day, index) => ({ day, index }))
    .filter((d) => selected === null || d.index === selected);

  return (
    <MotionConfig reducedMotion="user">
      <main className="pdp-app-bg relative isolate min-h-screen w-full overflow-hidden px-3 py-5 sm:px-5 sm:py-6 lg:px-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          {[
            { pos: "-left-32 -top-40", color: "var(--pdp-card-glow-a)", x: 80 },
            {
              pos: "-bottom-48 -right-32",
              color: "var(--pdp-card-glow-b)",
              x: -70,
            },
          ].map((b) => (
            <motion.div
              key={b.pos}
              className={`absolute size-[540px] rounded-full opacity-30 ${b.pos}`}
              style={{
                background: `radial-gradient(closest-side, ${b.color}, transparent)`,
              }}
              animate={{ x: [0, b.x, 0] }}
              transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
            />
          ))}
        </div>

        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5">
          <motion.header
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={SMOOTH}
            className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <div className="flex items-start gap-3">
                <motion.span
                  initial={{ rotate: -180, scale: 0 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 28 }}
                  className="grid size-11 shrink-0 place-items-center rounded-[14px] border border-[var(--pdp-lib-accent-fg)]/30 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]"
                >
                  <CalendarDays className="size-5" aria-hidden="true" />
                </motion.span>
                <div>
                  <h1 className="font-heading text-[26px] font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-[32px]">
                    Haftalik dars jadvali
                  </h1>
                </div>
              </div>

              <p
                className={`mt-1 flex items-center gap-1.5 text-[13px] ${MUTED}`}
              >
                <Calendar className="size-3.5" aria-hidden="true" />
                {todayName}, {now.getDate()}-{MONTHS[now.getMonth()]},{" "}
                {now.getFullYear()}
              </p>
            </div>
            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={GLIDE}
              onClick={() => setLessonModalOpen(true)}
              className={`${FOCUS} group inline-flex w-fit items-center gap-1.5 rounded-[12px] border px-4 py-2.5 text-[13px] font-semibold ${ACCENT}`}
            >
              <Plus
                className="size-4 transition-transform duration-700 group-hover:rotate-90"
                aria-hidden="true"
              />
              Dars qo'shish
            </motion.button>
          </motion.header>

          {/* white line */}
          <span
            aria-hidden
            className="mb-6 block h-px w-full bg-gradient-to-r from-transparent via-white/25 to-transparent"
          />
          <section className="grid grid-cols-3 gap-3">
            {summaryStats.map(({ label, value, Icon }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...SMOOTH, delay: i * 0.1 }}
                className="flex flex-col gap-2 rounded-[18px] border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] p-3 shadow-[var(--pdp-stat-shadow)] sm:flex-row sm:items-center sm:gap-3 sm:p-4"
              >
                <span
                  className={`grid size-10 place-items-center rounded-[12px] border ${ACCENT}`}
                >
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[24px] font-bold leading-none tabular-nums text-[var(--foreground)]">
                    <NumberFlow value={ready ? value : 0} />
                  </p>
                  <p className={`mt-1 text-[11px] font-medium ${MUTED}`}>
                    {label}
                  </p>
                </div>
              </motion.div>
            ))}
          </section>

          {(schedError || groupsError || actionError) && (
            <p
              role="alert"
              className="rounded-[12px] border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-[12px] font-medium text-red-500"
            >
              {actionError ||
                "Jadvalni yuklab bo'lmadi (server/API xatosi). Backend ishlayotganini tekshiring."}
            </p>
          )}

          {/* выбор дня */}
          <nav
            aria-label="Hafta kunlari"
            className="grid grid-cols-7 gap-1 rounded-[18px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] p-1.5 shadow-[var(--pdp-stat-shadow)]"
          >
            {tabs.map(({ short, index }) => {
              const active = selected === index;
              return (
                <motion.button
                  key={short}
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  aria-pressed={active}
                  onClick={() => setSelected(index)}
                  className={`${FOCUS} relative rounded-[13px] py-2.5 text-[12px] font-semibold ${active ? "text-[var(--pdp-lib-accent-fg)]" : `${MUTED} hover:bg-[var(--pdp-nav-hover-bg)]`}`}
                >
                  {active && (
                    <motion.span
                      layoutId="day-tab"
                      transition={GLIDE}
                      className="absolute inset-0 rounded-[13px] border border-[var(--pdp-lib-accent-fg)]/40 bg-[var(--pdp-lib-accent-soft)]"
                    />
                  )}
                  <span className="relative">{short}</span>
                  {index !== null && index === todayIndex && (
                    <span className="absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-[var(--pdp-lib-accent-fg)]" />
                  )}
                </motion.button>
              );
            })}
          </nav>

          <AnimatePresence mode="wait">
            <motion.div
              key={selected ?? "week"}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0, transition: SMOOTH }}
              exit={{
                opacity: 0,
                y: -8,
                transition: { duration: 0.25, ease: "easeInOut" },
              }}
              className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
            >
              {visible.map(({ day, index }) => (
                <div
                  key={day.day}
                  className={
                    selected === null ? "" : "md:col-span-2 xl:col-span-3"
                  }
                >
                  <DayCard day={day} isToday={index === todayIndex} now={now} />
                </div>
              ))}
            </motion.div>
          </AnimatePresence>

          {/* Extra-lesson student bookings */}
          {bookings.length > 0 && (
            <section className="rounded-3xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] p-5 shadow-lg">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-9 place-items-center rounded-xl border border-[#00b533]/30 bg-[#00b533]/10 text-[#00b533]">
                    <Calendar className="size-4" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-[var(--foreground)]">
                      Qo&apos;shimcha dars so&apos;rovlari
                    </h2>
                    <p className="text-xs text-[var(--pdp-stat-fg-muted)]">
                      O&apos;quvchilar band qilgan uchrashuvlar
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] px-2.5 py-1 text-xs font-medium text-[var(--pdp-stat-fg-muted)]">
                  {bookings.length} ta
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {bookings.map((b) => (
                  <div
                    key={b.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] p-4"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="truncate text-sm font-bold text-[var(--foreground)]">
                          {b.student_name}
                        </p>
                        <span className="rounded-lg border border-[#00b533]/30 bg-[#00b533]/10 px-2 py-0.5 text-[11px] font-semibold text-[#26ae4d]">
                          {b.date_formatted} · {b.time_slot}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs text-[var(--pdp-stat-fg-muted)]">
                        {b.topic}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={actOnBookingMutation.isPending}
                        onClick={() =>
                          actOnBookingMutation.mutate({
                            bookingId: b.id,
                            payload: { action: "complete" },
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#00b533] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#00a12d] disabled:opacity-50"
                      >
                        {actOnBookingMutation.isPending ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="size-3.5" />
                        )}
                        Yakunlash
                      </button>
                      <button
                        type="button"
                        disabled={actOnBookingMutation.isPending}
                        onClick={() =>
                          actOnBookingMutation.mutate({
                            bookingId: b.id,
                            payload: { action: "cancel" },
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
                      >
                        <XCircle className="size-3.5" />
                        Bekor qilish
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <AddNewLesson
          open={lessonModalOpen}
          groups={groupsList.map((g) => g.name)}
          onClose={() => setLessonModalOpen(false)}
          onSave={async (data) => {
            setActionError(null);
            const weekdayMap: Record<string, number> = {
              Dushanba: 0,
              Seshanba: 1,
              Chorshanba: 2,
              Payshanba: 3,
              Juma: 4,
              Shanba: 5,
            };
            const targetGroup =
              groupsList.find((g) => g.name === data.group) || groupsList[0];
            const [startRaw, endRaw] = data.time
              .split("-")
              .map((s) => s.trim());
            const timeRe = /^([01]\d|2[0-3]):[0-5]\d$/;
            if (
              !targetGroup ||
              !startRaw ||
              !endRaw ||
              !timeRe.test(startRaw) ||
              !timeRe.test(endRaw)
            ) {
              setActionError(
                "Jadvalga dars qo'shish uchun guruh va to'g'ri vaqt oralig'i (masalan, 10:00 - 12:00) kerak.",
              );
              setLessonModalOpen(false);
              return;
            }
            try {
              await createSlotMutation.mutateAsync({
                group_id: targetGroup.id,
                weekday: weekdayMap[data.day] ?? 0,
                start_time: startRaw,
                end_time: endRaw,
                room: data.room,
              });
            } catch {
              setActionError(
                "Dars jadvaliga qo'shishda xatolik yuz berdi (vaqt to'qnashuvi yoki server xatosi).",
              );
            }
            setLessonModalOpen(false);
          }}
        />
      </main>
    </MotionConfig>
  );
};

export default TeacherSchedulePage;
