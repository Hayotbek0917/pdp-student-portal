// pages/SupportPages/reserved/Reserved.tsx
import { useMemo, useState } from "react";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
} from "framer-motion";
import { Check } from "lucide-react";
import { useTranslation } from "react-i18next";

const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;
const EASE = [0.22, 1, 0.36, 1] as const;

type BookingStatus = "approved" | "pending";

type Booking = {
  id: number;
  weekday: string; // "Dushanba"
  timeRange: string; // "14:00 - 15:00"
  studentName: string;
  status: BookingStatus;
  group: string; // "Frontend N32"
  room: string; // "304-xona"
  topic: string; // "React Context API"
};

const MOCK_BOOKINGS: Booking[] = [
  {
    id: 1,
    weekday: "Dushanba",
    timeRange: "14:00 - 15:00",
    studentName: "Azizbek Karimov",
    status: "approved",
    group: "Frontend N32",
    room: "304-xona",
    topic: "React Context API",
  },
  {
    id: 2,
    weekday: "Dushanba",
    timeRange: "15:30 - 16:30",
    studentName: "Diyor Rustamov",
    status: "pending",
    group: "Frontend N32",
    room: "304-xona",
    topic: "Async / Await xatolari",
  },
  {
    id: 3,
    weekday: "Dushanba",
    timeRange: "17:00 - 18:00",
    studentName: "Kamola Nurmatova",
    status: "pending",
    group: "Web Dasturlash #08",
    room: "304-xona",
    topic: "Responsive Flexbox",
  },
];

/* ----------------------------- BADGE -------------------------------- */

function StatusBadge({
  status,
  reduce,
}: {
  status: BookingStatus;
  reduce: boolean;
}) {
  const { t } = useTranslation("supportDashboard");
  const approved = status === "approved";

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5
                  text-[11px] font-semibold
                  ${
                    approved
                      ? "bg-[#10b981]/15 text-[#10b981] border border-[#10b981]/30"
                      : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                  }`}
    >
      {approved && (
        <motion.span
          initial={reduce ? false : { scale: 0 }}
          animate={{ scale: 1 }}
          transition={SPRING}
          className="grid place-items-center"
        >
          <Check className="size-3" aria-hidden />
        </motion.span>
      )}
      {t(approved ? "reserved.statusApproved" : "reserved.statusPending")}
    </span>
  );
}

/* ------------------------------ ROW --------------------------------- */

function BookingRow({
  booking,
  reduce,
  onApprove,
  isLast,
}: {
  booking: Booking;
  reduce: boolean;
  onApprove: (id: number) => void;
  isLast: boolean;
}) {
  const { t } = useTranslation("supportDashboard");
  const approved = booking.status === "approved";

  return (
    <motion.li
      layout
      initial={reduce ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12 }}
      transition={SPRING}
      className={`relative flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 ${
        isLast ? "" : "border-b border-[var(--pdp-card-border)]"
      }`}
    >
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        {/* время-блок */}
        <div
          className="flex w-[92px] shrink-0 flex-col items-center justify-center gap-0.5
                     rounded-2xl border border-[var(--pdp-card-border)]
                     bg-black/25 px-2 py-2 text-center"
        >
          <span className="text-[11px] font-medium text-[var(--pdp-stat-fg-muted)]">
            {booking.weekday}
          </span>
          <span className="text-xs font-bold text-[#10b981] tabular-nums whitespace-nowrap">
            {booking.timeRange}
          </span>
        </div>

        {/* инфо */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="break-words text-sm font-bold text-[var(--foreground)] sm:text-base">
              {booking.studentName}
            </h3>
            <StatusBadge status={booking.status} reduce={reduce} />
          </div>

          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--pdp-stat-fg-muted)] sm:text-sm">
            <span>{booking.group}</span>
            <span aria-hidden>•</span>
            <span>{booking.room}</span>
            <span aria-hidden>•</span>
            <span className="break-words">
              {t("reserved.topicPrefix")}: {booking.topic}
            </span>
          </p>
        </div>
      </div>

      {/* действие */}
      <div className="shrink-0 self-start sm:self-center">
        {approved ? (
          <span
            className="inline-flex items-center gap-1.5 rounded-xl
                       bg-[#10b981]/12 px-3.5 py-2 text-xs font-semibold
                       text-[#10b981] border border-[#10b981]/30"
          >
            <Check className="size-3.5" aria-hidden />
            {t("reserved.statusApproved")}
          </span>
        ) : (
          <motion.button
            type="button"
            onClick={() => onApprove(booking.id)}
            whileHover={reduce ? undefined : { y: -2 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: "spring", stiffness: 350, damping: 24 }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl
                       bg-[var(--primary)] px-3.5 py-2 text-xs font-semibold
                       text-[var(--primary-foreground)]
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_6px_18px_-8px_rgba(16,185,129,0.6)]
                       transition-[filter] hover:brightness-105"
          >
            {t("reserved.approve")}
          </motion.button>
        )}
      </div>
    </motion.li>
  );
}

/* ------------------------------ PAGE -------------------------------- */

export default function Reserved() {
  const { t } = useTranslation("supportDashboard");
  const reduce = useReducedMotion() ?? false;

  const [bookings, setBookings] = useState<Booking[]>(MOCK_BOOKINGS);

  const pendingCount = useMemo(
    () => bookings.filter((b) => b.status === "pending").length,
    [bookings],
  );

  const handleApprove = (id: number) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: "approved" } : b)),
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative w-full overflow-x-clip tabular-nums">
        <div className="mx-auto max-w-[1600px] px-4 pt-6 sm:px-6 lg:px-8">
          {/* header */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={SPRING}
            className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
          >
            <div className="min-w-0">
              <h1 className="break-words text-2xl font-extrabold tracking-tight text-[var(--foreground)] sm:text-3xl">
                {t("reserved.title")}
              </h1>
              <p className="mt-1 text-sm text-[var(--pdp-stat-fg-muted)] sm:text-base">
                {t("reserved.subtitle")}
              </p>
            </div>

            <AnimatePresence mode="popLayout">
              {pendingCount > 0 && (
                <motion.span
                  key={pendingCount}
                  initial={reduce ? false : { opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={SPRING}
                  className="inline-flex shrink-0 items-center self-start rounded-full
                             border border-amber-500/30 bg-amber-500/10 px-3 py-1.5
                             text-xs font-semibold text-amber-400"
                >
                  {t("reserved.pendingBadge", { count: pendingCount })}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.div>

          {/* card */}
          <motion.section
            initial={reduce ? false : { opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ ...SPRING, delay: 0.05 }}
            className="relative overflow-hidden rounded-3xl
                       border border-[var(--pdp-card-border)]
                       bg-[var(--pdp-card-bg)]
                       ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_2px_12px_rgba(0,0,0,0.06)]
                       mb-8"
          >
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
            />

            {/* card header */}
            <div className="border-b border-[var(--pdp-card-border)] px-4 py-4 sm:px-6 sm:py-5">
              <h2 className="text-base font-bold text-[var(--foreground)] sm:text-lg">
                {t("reserved.listTitle")}
              </h2>
              <p className="mt-1 text-xs text-[var(--pdp-stat-fg-muted)] sm:text-sm">
                {t("reserved.listSubtitle")}
              </p>
            </div>

            {/* list */}
            <ul className="px-4 sm:px-6">
              <AnimatePresence initial={false} mode="popLayout">
                {bookings.map((b, i) => (
                  <BookingRow
                    key={b.id}
                    booking={b}
                    reduce={reduce}
                    onApprove={handleApprove}
                    isLast={i === bookings.length - 1}
                  />
                ))}
              </AnimatePresence>
            </ul>
          </motion.section>
        </div>
      </div>
    </MotionConfig>
  );
}
