// pages/SupportPages/reserved/Reserved.tsx
import { useState, type MouseEvent, type PointerEvent, type Ref } from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  MotionConfig,
  useReducedMotion,
} from "motion/react";
import NumberFlow from "@number-flow/react";
import confetti from "canvas-confetti";
import { Check, Clock, DoorOpen, GraduationCap, UserCheck } from "lucide-react";
import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";

const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;
const ACCENT = "#00b533";
const MUTED = "text-[var(--pdp-stat-fg-muted)]";

type BookingStatus = "approved" | "pending";
type Filter = "all" | BookingStatus;

type Booking = {
  id: number;
  weekday: string;
  timeRange: string;
  studentName: string;
  status: BookingStatus;
  group: string;
  room: string;
  topic: string;
};

const base = { weekday: "Dushanba", room: "304-xona" };
const MOCK_BOOKINGS: Booking[] = [
  {
    ...base,
    id: 1,
    timeRange: "14:00 - 15:00",
    studentName: "Azizbek Karimov",
    status: "approved",
    group: "Frontend N32",
    topic: "React Context API",
  },
  {
    ...base,
    id: 2,
    timeRange: "15:30 - 16:30",
    studentName: "Diyor Rustamov",
    status: "pending",
    group: "Frontend N32",
    topic: "Async / Await xatolari",
  },
  {
    ...base,
    id: 3,
    timeRange: "17:00 - 18:00",
    studentName: "Kamola Nurmatova",
    status: "pending",
    group: "Web Dasturlash #08",
    topic: "Responsive Flexbox",
  },
];

// свечение за курсором: только CSS-переменные, без ре-рендеров
const trackPointer = (e: PointerEvent<HTMLElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - rect.top}px`);
};

const burst = (e: MouseEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  confetti({
    particleCount: 60,
    spread: 70,
    startVelocity: 26,
    scalar: 0.8,
    colors: [ACCENT, "#ffffff"],
    origin: {
      x: (r.left + r.width / 2) / window.innerWidth,
      y: (r.top + r.height / 2) / window.innerHeight,
    },
    disableForReducedMotion: true,
  });
};

/* ------------------------------ ROW --------------------------------- */

function BookingRow({
  booking,
  order,
  reduce,
  onApprove,
  ref,
}: {
  booking: Booking;
  order: number;
  reduce: boolean;
  onApprove: (id: number) => void;
  ref?: Ref<HTMLLIElement>;
}) {
  const { t } = useLazyTranslation("supportDashboard");
  const approved = booking.status === "approved";
  const initials = booking.studentName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);

  return (
    <motion.li
      ref={ref}
      layout="position"
      initial={reduce ? false : { opacity: 0, x: -32, filter: "blur(8px)" }}
      animate={{
        opacity: 1,
        x: 0,
        filter: "blur(0px)",
        transition: { ...SPRING, delay: Math.min(order, 6) * 0.08 },
      }}
      exit={{ opacity: 0, x: reduce ? 0 : 48, transition: { duration: 0.2 } }}
      transition={SPRING}
      className="relative sm:pl-9"
    >
      {/* точка таймлайна */}
      <span
        aria-hidden
        className="absolute left-0 top-1/2 hidden size-5 -translate-y-1/2 place-items-center sm:grid"
      >
        {!approved && (
          <span className="absolute size-3 animate-ping rounded-full bg-amber-400 opacity-60 motion-reduce:animate-none" />
        )}
        <motion.span
          key={booking.status}
          initial={reduce ? false : { scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 14 }}
          className={`relative size-3 rounded-full ${approved ? "bg-[#00b533] shadow-[0_0_12px_#00b533]" : "bg-amber-400"}`}
        />
      </span>

      <motion.div
        whileHover={reduce ? undefined : { y: -4, scale: 1.008 }}
        transition={SPRING}
        onPointerMove={trackPointer}
        className="group relative flex flex-col gap-4 overflow-hidden rounded-2xl border border-[var(--pdp-card-border)] p-4 transition-[border-color,box-shadow] duration-300 hover:border-[#00b533]/50 hover:shadow-[0_18px_40px_-22px_rgba(0,181,51,0.6)] md:flex-row md:items-center"
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(320px_circle_at_var(--x)_var(--y),#00b533,transparent)] opacity-0 transition-opacity duration-300 group-hover:opacity-[0.1]"
        />
        {/* волна при подтверждении (только после клика, не при загрузке) */}
        <AnimatePresence initial={false}>
          {approved && !reduce && (
            <motion.span
              aria-hidden
              initial={{ x: "-100%", opacity: 1 }}
              animate={{ x: "100%", opacity: 0 }}
              transition={{ duration: 0.9, ease: "easeOut" }}
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-[#00b533]/30 to-transparent"
            />
          )}
        </AnimatePresence>

        <div className="relative flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-[var(--pdp-card-border)] bg-black/25 px-3 py-2 md:w-[120px] md:flex-col md:gap-0.5 md:py-3">
          <span className={`text-[11px] font-medium ${MUTED}`}>
            {booking.weekday}
          </span>
          <span className="whitespace-nowrap text-xs font-bold text-[#00b533]">
            {booking.timeRange}
          </span>
        </div>

        <div className="relative flex min-w-0 flex-1 items-center gap-3">
          <motion.span
            aria-hidden
            whileHover={reduce ? undefined : { rotate: 360 }}
            transition={{ duration: 0.6 }}
            className={`grid size-12 shrink-0 place-items-center rounded-full text-sm font-extrabold ring-2 ring-offset-2 ring-offset-[var(--pdp-card-bg)] ${
              approved
                ? "bg-[#00b533]/15 text-[#00b533] ring-[#00b533]/60"
                : "bg-amber-500/15 text-amber-400 ring-amber-500/50"
            }`}
          >
            {initials}
          </motion.span>

          <div className="min-w-0">
            <h3 className="break-words text-base font-bold text-[var(--foreground)]">
              {booking.studentName}
            </h3>
            <p className={`mt-0.5 break-words text-sm ${MUTED}`}>
              {t("reserved.topicPrefix")}: {booking.topic}
            </p>
            <p
              className={`mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs ${MUTED}`}
            >
              <span className="inline-flex items-center gap-1">
                <GraduationCap className="size-3.5" aria-hidden />
                {booking.group}
              </span>
              <span className="inline-flex items-center gap-1">
                <DoorOpen className="size-3.5" aria-hidden />
                {booking.room}
              </span>
            </p>
          </div>
        </div>

        <div className="relative shrink-0 self-start md:self-center">
          <AnimatePresence mode="wait" initial={false}>
            {approved ? (
              <motion.span
                key="approved"
                initial={reduce ? false : { opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 420, damping: 18 }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#00b533]/30 bg-[#00b533]/12 px-4 py-2.5 text-xs font-semibold text-[#00b533]"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="size-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <motion.path
                    d="M20 6 9 17l-5-5"
                    initial={reduce ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.45, delay: 0.1 }}
                  />
                </svg>
                {t("reserved.statusApproved")}
              </motion.span>
            ) : (
              <motion.button
                key="approve"
                type="button"
                onClick={(e) => {
                  burst(e);
                  onApprove(booking.id);
                }}
                exit={{ opacity: 0, scale: 0.8 }}
                whileHover={reduce ? undefined : { scale: 1.05 }}
                whileTap={{ scale: 0.93 }}
                className="pdp-focus relative inline-flex cursor-pointer items-center gap-1.5 overflow-hidden rounded-xl bg-[#00b533] px-4 py-2.5 text-xs font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_8px_22px_-8px_rgba(0,181,51,0.7)]"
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
                <UserCheck className="relative size-4" aria-hidden />
                <span className="relative">{t("reserved.approve")}</span>
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.li>
  );
}

/* ------------------------------ PAGE -------------------------------- */

export default function Reserved() {
  const { t } = useLazyTranslation("supportDashboard");
  const reduce = useReducedMotion() ?? false;
  const [bookings, setBookings] = useState<Booking[]>(MOCK_BOOKINGS);
  const [filter, setFilter] = useState<Filter>("all");

  const approvedCount = bookings.filter((b) => b.status === "approved").length;
  const pendingCount = bookings.length - approvedCount;
  const progress = bookings.length ? approvedCount / bookings.length : 0;
  const visible =
    filter === "all" ? bookings : bookings.filter((b) => b.status === filter);

  const handleApprove = (id: number) =>
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: "approved" } : b)),
    );

  const filters = [
    {
      key: "all",
      label: t("reserved.filterAll", { defaultValue: "Barchasi" }),
      count: bookings.length,
    },
    {
      key: "pending",
      label: t("reserved.filterPending", { defaultValue: "Kutilmoqda" }),
      count: pendingCount,
    },
    {
      key: "approved",
      label: t("reserved.filterApproved", { defaultValue: "Tasdiqlangan" }),
      count: approvedCount,
    },
  ] as const;

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative w-full overflow-x-clip tabular-nums">
        <div className="mx-auto max-w-[1600px] px-4 pt-6 sm:px-6 lg:px-8">
          {/* header */}
          <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-4">
                <motion.span
                  initial={reduce ? false : { scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={SPRING}
                  className="relative grid size-14 shrink-0 place-items-center rounded-2xl bg-[#00b533]/10 text-[#00b533]"
                >
                  {!reduce && (
                    <motion.span
                      aria-hidden
                      animate={{ scale: [1, 1.45], opacity: [0.7, 0] }}
                      transition={{ duration: 1.8, repeat: Infinity }}
                      className="absolute inset-0 rounded-2xl border-2 border-[#00b533]"
                    />
                  )}
                  <Clock className="size-7" aria-hidden />
                </motion.span>

                <motion.h1
                  initial={
                    reduce ? false : { opacity: 0, y: 24, filter: "blur(10px)" }
                  }
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ duration: 0.6 }}
                  className="break-words text-3xl font-extrabold tracking-tight text-[var(--foreground)] sm:text-4xl"
                >
                  {t("reserved.title")}
                </motion.h1>
              </div>
            </div>

            <AnimatePresence>
              {pendingCount > 0 && (
                <motion.span
                  key="pending"
                  initial={reduce ? false : { opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={SPRING}
                  className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs font-semibold text-amber-400 sm:self-center"
                >
                  <span className="size-2 animate-pulse rounded-full bg-amber-400 motion-reduce:animate-none" />
                  {t("reserved.pendingBadge", { count: pendingCount })}
                </motion.span>
              )}
            </AnimatePresence>
          </header>

          {/* white line — full width, без анимации */}
          <span
            aria-hidden
            className="mb-6 block h-px w-full bg-gradient-to-r from-transparent via-white/25 to-transparent"
          />

          {/* заголовок секции записей */}
          <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <h2 className="text-lg font-bold tracking-tight text-[var(--foreground)] sm:text-xl">
                {t("reserved.listTitle")}
              </h2>
              <p className={`mt-1 text-xs sm:text-sm ${MUTED}`}>
                {t("reserved.listSubtitle")}
              </p>
            </div>
          </div>

          {/* фильтр */}
          <LayoutGroup>
            <nav className="scrollbar-hide mb-5 flex gap-2 overflow-x-auto p-1">
              {filters.map((f) => {
                const active = filter === f.key;
                return (
                  <motion.button
                    key={f.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(f.key)}
                    whileTap={{ scale: 0.94 }}
                    className={`pdp-focus relative shrink-0 cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${active ? "text-white" : `${MUTED} hover:text-[var(--foreground)]`}`}
                  >
                    {active && (
                      <motion.span
                        layoutId="reserved-tab"
                        transition={SPRING}
                        className="absolute inset-0 rounded-full bg-[#00b533] shadow-[0_8px_20px_-8px_rgba(0,181,51,0.8)]"
                      />
                    )}
                    <span className="relative inline-flex items-center gap-2">
                      {f.label}
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] ${active ? "bg-white/20 text-white" : `bg-[var(--pdp-card-border)] ${MUTED}`}`}
                      >
                        <NumberFlow value={f.count} />
                      </span>
                    </span>
                  </motion.button>
                );
              })}
            </nav>
          </LayoutGroup>

          {/* карточка */}
          <motion.section
            initial={reduce ? false : { opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...SPRING, delay: 0.1 }}
            className="relative mb-8 overflow-hidden rounded-3xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] ring-1 ring-inset ring-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_2px_12px_rgba(0,0,0,0.06)] dark:ring-white/[0.06]"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[var(--pdp-card-border)] px-4 py-5 sm:px-6">
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-[var(--foreground)]">
                  {t("reserved.listTitle")}
                </h2>
                <p className={`mt-1 text-xs sm:text-sm ${MUTED}`}>
                  {t("reserved.listSubtitle")}
                </p>
              </div>

              {/* кольцо прогресса */}
              <div className="relative grid size-20 shrink-0 place-items-center">
                <svg
                  viewBox="0 0 80 80"
                  className="absolute inset-0 -rotate-90"
                  fill="none"
                  strokeWidth="7"
                  aria-hidden
                >
                  <circle
                    cx="40"
                    cy="40"
                    r="34"
                    className="stroke-amber-500/30"
                  />
                  <motion.circle
                    cx="40"
                    cy="40"
                    r="34"
                    stroke={ACCENT}
                    strokeLinecap="round"
                    initial={{ pathLength: reduce ? progress : 0 }}
                    animate={{ pathLength: progress }}
                    transition={{ duration: 0.9, ease: "easeOut" }}
                  />
                </svg>
                <span className="text-sm font-extrabold text-[var(--foreground)]">
                  <NumberFlow value={Math.round(progress * 100)} suffix="%" />
                </span>
              </div>
            </div>

            {/* таймлайн */}
            <div className="relative p-4 sm:p-6">
              {visible.length > 0 && (
                <motion.span
                  aria-hidden
                  initial={reduce ? false : { scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.9, delay: 0.2 }}
                  className="absolute bottom-10 left-[33px] top-10 hidden w-0.5 origin-top bg-gradient-to-b from-[#00b533] to-amber-500/40 sm:block"
                />
              )}
              <ul className="relative flex flex-col gap-3">
                <AnimatePresence mode="popLayout">
                  {visible.map((b, i) => (
                    <BookingRow
                      key={b.id}
                      booking={b}
                      order={i}
                      reduce={reduce}
                      onApprove={handleApprove}
                    />
                  ))}
                </AnimatePresence>

                {visible.length === 0 && (
                  <motion.li
                    initial={reduce ? false : { opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={SPRING}
                    className={`flex flex-col items-center gap-3 py-14 text-center text-sm ${MUTED}`}
                  >
                    <motion.span
                      animate={reduce ? undefined : { y: [0, -8, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="grid size-14 place-items-center rounded-full bg-[#00b533]/10 text-[#00b533]"
                    >
                      <Check className="size-7" aria-hidden />
                    </motion.span>
                    {t("reserved.empty", {
                      defaultValue: "Bu bo'limda hozircha yozuvlar yo'q.",
                    })}
                  </motion.li>
                )}
              </ul>
            </div>
          </motion.section>
        </div>
      </div>
    </MotionConfig>
  );
}
