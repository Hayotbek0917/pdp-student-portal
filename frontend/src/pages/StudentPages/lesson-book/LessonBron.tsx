import { useMemo, useState } from "react";
import { isAxiosError } from "axios";
import {
  ChevronLeft,
  ChevronRight,
  User,
  CalendarPlus,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";
import { useTranslation } from "react-i18next";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Button } from "../../../shared/ui/Button/Button";
import {
  useBookingAvailabilityQuery,
  useCancelBookingMutation,
  useCreateBookingMutation,
} from "../../../shared/api/queries/student.queries";

const SPRING = { type: "spring", stiffness: 400, damping: 26 } as const;
const EASE = [0.22, 1, 0.36, 1] as const;

function toIsoDate(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

function getTodayIso(): string {
  const now = new Date();
  return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
}

const LessonBronSkeleton = () => (
  <div className="max-w-6xl mx-auto">
    <div className="flex items-center gap-4 mb-6">
      <Skeleton
        circle
        height={40}
        width={40}
        baseColor="var(--lesson-bron-card)"
        highlightColor="var(--border)"
      />
      <Skeleton
        height={36}
        width={220}
        borderRadius={8}
        baseColor="var(--lesson-bron-card)"
        highlightColor="var(--border)"
      />
    </div>
    <div className="bg-[var(--lesson-bron-card)] rounded-[24px] p-4 flex items-center gap-4 mb-8 border border-[var(--border)]">
      <Skeleton
        circle
        height={48}
        width={48}
        baseColor="var(--lesson-bron-card)"
        highlightColor="var(--border)"
      />
      <div>
        <Skeleton
          height={20}
          width={150}
          baseColor="var(--lesson-bron-card)"
          highlightColor="var(--border)"
        />
        <Skeleton
          height={14}
          width={120}
          className="mt-1"
          baseColor="var(--lesson-bron-card)"
          highlightColor="var(--border)"
        />
      </div>
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <Skeleton
          height={32}
          width={160}
          borderRadius={8}
          className="mb-4"
          baseColor="var(--lesson-bron-card)"
          highlightColor="var(--border)"
        />
        <div className="flex justify-between items-center mb-6">
          <Skeleton
            circle
            height={32}
            width={32}
            baseColor="var(--lesson-bron-card)"
            highlightColor="var(--border)"
          />
          <Skeleton
            height={28}
            width={140}
            baseColor="var(--lesson-bron-card)"
            highlightColor="var(--border)"
          />
          <Skeleton
            circle
            height={32}
            width={32}
            baseColor="var(--lesson-bron-card)"
            highlightColor="var(--border)"
          />
        </div>
        <div className="grid grid-cols-7 gap-2 mb-6">
          {Array.from({ length: 7 }).map((_, i) => (
            <Skeleton
              key={i}
              height={20}
              width={30}
              baseColor="var(--lesson-bron-card)"
              highlightColor="var(--border)"
            />
          ))}
        </div>
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 31 }).map((_, i) => (
            <Skeleton
              key={i}
              height={40}
              borderRadius={20}
              baseColor="var(--lesson-bron-card)"
              highlightColor="var(--border)"
            />
          ))}
        </div>
      </div>
      <div className="bg-[var(--lesson-bron-card)] rounded-[24px] p-5 border border-[var(--border)] h-fit">
        <Skeleton
          height={28}
          width={180}
          baseColor="var(--lesson-bron-card)"
          highlightColor="var(--border)"
        />
        <Skeleton
          height={16}
          width={140}
          className="mt-2"
          baseColor="var(--lesson-bron-card)"
          highlightColor="var(--border)"
        />
        <div className="flex flex-wrap gap-2 mt-6 mb-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton
              key={i}
              height={40}
              width={70}
              borderRadius={12}
              baseColor="var(--lesson-bron-card)"
              highlightColor="var(--border)"
            />
          ))}
        </div>
        <Skeleton
          height={48}
          borderRadius={12}
          baseColor="var(--lesson-bron-card)"
          highlightColor="var(--border)"
        />
      </div>
    </div>
  </div>
);

export default function LessonBron() {
  const { t } = useLazyTranslation("lessonBron");
  const { i18n } = useTranslation();
  const reduce = useReducedMotion() ?? false;
  const todayIso = useMemo(() => getTodayIso(), []);
  const [viewMonth, setViewMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [selectedDay, setSelectedDay] = useState(() => new Date().getDate());
  const [selectedTime, setSelectedTime] = useState("");
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const daysInMonth = useMemo(
    () => new Date(viewMonth.year, viewMonth.month + 1, 0).getDate(),
    [viewMonth.year, viewMonth.month],
  );
  const clampedDay = Math.min(selectedDay, daysInMonth);
  const selectedDateIso = toIsoDate(viewMonth.year, viewMonth.month, clampedDay);
  const leadingBlanks = useMemo(() => {
    const jsDay = new Date(viewMonth.year, viewMonth.month, 1).getDay();
    return (jsDay + 6) % 7; // Monday-first
  }, [viewMonth.year, viewMonth.month]);

  const monthLabel = useMemo(() => {
    const locale = i18n.language === "ru" ? "ru-RU" : i18n.language === "en" ? "en-US" : "uz-UZ";
    return new Intl.DateTimeFormat(locale, {
      month: "long",
      year: "numeric",
    }).format(new Date(viewMonth.year, viewMonth.month, 1));
  }, [viewMonth.year, viewMonth.month, i18n.language]);

  const { data: availability, isLoading, isFetching } =
    useBookingAvailabilityQuery(selectedDateIso);
  const createBookingMutation = useCreateBookingMutation();
  const cancelBookingMutation = useCancelBookingMutation();

  const slots = useMemo(() => availability?.slots ?? [], [availability?.slots]);
  const upcomingBookings = availability?.upcoming_bookings ?? [];
  const mentorName = availability?.mentor?.name || t("mentor.name");
  const mentorRole = availability?.mentor?.role || t("mentor.role");

  const effectiveTime = useMemo(() => {
    if (selectedTime && slots.some((s) => s.time === selectedTime && !s.is_busy)) {
      return selectedTime;
    }
    return slots.find((s) => !s.is_busy)?.time ?? "";
  }, [selectedTime, slots]);

  const shiftMonth = (delta: number) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setViewMonth((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const handleBook = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!effectiveTime) {
      setErrorMsg("Bo'sh vaqt oralig'ini tanlang.");
      return;
    }
    try {
      await createBookingMutation.mutateAsync({
        date: selectedDateIso,
        time_slot: effectiveTime,
      });
      setSuccessMsg(t("success"));
    } catch (err: unknown) {
      const msg = isAxiosError<{ error?: { message?: string }; detail?: string }>(err)
        ? err.response?.data?.error?.message || err.response?.data?.detail
        : undefined;
      setErrorMsg(msg || "Darsni band qilishda xatolik yuz berdi.");
    }
  };

  const handleCancel = async (bookingId: string) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await cancelBookingMutation.mutateAsync(bookingId);
    } catch (err: unknown) {
      const msg = isAxiosError<{ error?: { message?: string }; detail?: string }>(err)
        ? err.response?.data?.error?.message || err.response?.data?.detail
        : undefined;
      setErrorMsg(msg || "Bronni bekor qilishda xatolik yuz berdi.");
    }
  };

  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <div className="min-h-screen bg-[var(--lesson-bron-bg)] text-[var(--lesson-bron-text)] p-4 sm:p-8 transition-colors duration-300">
      <AnimatePresence mode="wait">
        {isLoading && !availability ? (
          <motion.div
            key="skeleton"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <LessonBronSkeleton />
          </motion.div>
        ) : (
          <motion.div
            key="content"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="max-w-6xl mx-auto"
          >
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/20 pb-4">
              <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto min-w-0">
                <span
                  className="inline-flex size-10 shrink-0 items-center justify-center rounded-[14px]
                 bg-[#00b533]/10 text-[#00b533]
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.08)]"
                >
                  <CalendarPlus className="size-5" />
                </span>
                <h1
                  className="min-w-0 flex-1 truncate text-xl font-bold tracking-[-0.02em]
                 sm:text-2xl lg:text-3xl text-[var(--lesson-bron-text)]"
                >
                  {t("title")}
                </h1>
              </div>

              <div className="flex w-full sm:w-auto shrink-0">
                <div
                  className="flex w-full sm:w-auto bg-[var(--lesson-bron-card)]
                 border border-[var(--border)]
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 rounded-[14px] p-1.5
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.10)]"
                >
                  <Link
                    to="/lessonhistory"
                    className="flex-1 sm:flex-none rounded-[10px] px-4 py-2 text-sm font-bold
                     text-[var(--lesson-bron-text-muted)] transition-colors
                     hover:text-[var(--lesson-bron-text)]
                     hover:bg-black/[0.03] dark:hover:bg-white/[0.05] text-center"
                  >
                    {t("History")}
                  </Link>
                </div>
              </div>
            </div>
            <div
              className="group relative overflow-hidden bg-[var(--lesson-bron-card)]
                            rounded-[24px] p-4 flex items-center gap-4 mb-8
                            border border-[var(--border)]
                            ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                            shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.10)]
                            transition-colors duration-300
                            before:pointer-events-none before:absolute before:inset-0
                            before:rounded-[inherit]
                            before:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-10"
              >
                {!reduce && (
                  <span
                    className="absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                               -translate-x-full group-hover:translate-x-[340%]
                               transition-transform duration-[900ms] ease-out
                               bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent"
                  />
                )}
                <span
                  className="absolute inset-0
                             bg-[radial-gradient(120%_120%_at_50%_0%,transparent_55%,rgba(0,0,0,0.18)_100%)]
                             opacity-70"
                />
              </span>
              <div
                className="relative z-20 size-12 rounded-full bg-gray-700 overflow-hidden
                              flex items-center justify-center shrink-0
                              ring-1 ring-white/20 dark:ring-white/10
                              shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_2px_8px_rgba(0,0,0,0.18)]"
              >
                <User className="size-6 text-gray-400" />
              </div>
              <div className="relative z-20">
                <h3 className="font-semibold tracking-[-0.01em]">
                  {mentorName}
                </h3>
                <p className="text-sm text-[var(--lesson-bron-text-muted)]">
                  {mentorRole}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              <div className="lg:col-span-2">
                <div className="flex justify-between items-center mb-6">
                  <motion.button
                    type="button"
                    onClick={() => shiftMonth(-1)}
                    whileHover={reduce ? undefined : { scale: 1.06 }}
                    whileTap={reduce ? undefined : { scale: 0.94 }}
                    transition={SPRING}
                    className="p-2 rounded-[12px] transition-colors cursor-pointer
                               hover:bg-black/5 dark:hover:bg-white/5
                               ring-1 ring-inset ring-transparent hover:ring-white/10"
                  >
                    <ChevronLeft className="size-5" />
                  </motion.button>
                  <h2 className="text-xl font-bold capitalize tracking-[-0.02em]">
                    {monthLabel}
                  </h2>
                  <motion.button
                    type="button"
                    onClick={() => shiftMonth(1)}
                    whileHover={reduce ? undefined : { scale: 1.06 }}
                    whileTap={reduce ? undefined : { scale: 0.94 }}
                    transition={SPRING}
                    className="p-2 rounded-[12px] transition-colors cursor-pointer
                               hover:bg-black/5 dark:hover:bg-white/5
                               ring-1 ring-inset ring-transparent hover:ring-white/10"
                  >
                    <ChevronRight className="size-5" />
                  </motion.button>
                </div>

                <div className="grid grid-cols-7 text-center text-sm text-[var(--lesson-bron-text-muted)] font-semibold mb-2 tracking-[-0.01em]">
                  <span>{t("weekdays.mon")}</span>
                  <span>{t("weekdays.tue")}</span>
                  <span>{t("weekdays.wed")}</span>
                  <span>{t("weekdays.thu")}</span>
                  <span>{t("weekdays.fri")}</span>
                  <span>{t("weekdays.sat")}</span>
                  <span>{t("weekdays.sun")}</span>
                </div>

                <div className="grid grid-cols-7 gap-2">
                  {Array.from({ length: leadingBlanks }).map((_, i) => (
                    <div key={`blank-${i}`} className="aspect-square" />
                  ))}
                  {days.map((day) => {
                    const iso = toIsoDate(viewMonth.year, viewMonth.month, day);
                    const isSelected = day === clampedDay;
                    const isPast = iso < todayIso;
                    const isToday = iso === todayIso;
                    return (
                      <button
                        type="button"
                        key={day}
                        onClick={() => {
                          setErrorMsg(null);
                          setSuccessMsg(null);
                          setSelectedDay(day);
                        }}
                        disabled={isPast}
                        className={`group relative overflow-hidden aspect-square
                          flex items-center justify-center rounded-full text-sm font-semibold
                          transition-all cursor-pointer
                          ring-1 ring-inset
                          ${
                            isPast
                              ? "opacity-30 cursor-not-allowed text-[var(--lesson-bron-text-muted)] ring-transparent"
                              : "hover:bg-black/5 dark:hover:bg-white/10 ring-white/10 dark:ring-white/[0.06]"
                          }
                          ${
                            isSelected
                              ? "bg-[#00b533] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_4px_14px_rgba(0,181,51,0.4)]"
                              : "bg-[var(--lesson-bron-card)] border border-transparent"
                          }
                          ${isToday ? "border-2 border-[#3b82f6]" : ""}
                        `}
                      >
                        {!isPast && !reduce && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                                       -translate-x-full group-hover:translate-x-[340%]
                                       transition-transform duration-[900ms] ease-out
                                       bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                                       z-10"
                          />
                        )}
                        <span className="relative z-20">{day}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col h-full">
                <div
                  className="bg-[var(--lesson-bron-card)] rounded-[24px] p-5
                                border border-[var(--border)]
                                ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                                shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.10)]
                                h-full flex flex-col transition-colors duration-300"
                >
                  <div>
                    <h3 className="text-lg font-bold mb-1 tracking-[-0.01em]">
                      {t("dateLabel", { day: clampedDay })}
                    </h3>
                    <p className="text-sm text-[var(--lesson-bron-text-muted)] mb-5">
                      {t("mentorShort")}
                    </p>

                    <div className="flex-1 flex flex-col justify-between min-h-0">
                      {isFetching && slots.length === 0 ? (
                        <div className="grid grid-cols-3 gap-3">
                          {Array.from({ length: 9 }).map((_, idx) => (
                            <Skeleton key={idx} height={44} borderRadius={14} />
                          ))}
                        </div>
                      ) : slots.length === 0 ? (
                        <p className="py-6 text-center text-sm text-[var(--lesson-bron-text-muted)]">
                          Ushbu sana uchun bo'sh vaqt topilmadi.
                        </p>
                      ) : (
                        <div className="grid grid-cols-3 gap-3 h-full">
                          {slots.map((slot) => {
                            const isBusy = slot.is_busy;
                            const isSelected = slot.time === effectiveTime && !isBusy;
                            return (
                              <button
                                type="button"
                                key={slot.time}
                                disabled={isBusy}
                                onClick={() => {
                                  setErrorMsg(null);
                                  setSuccessMsg(null);
                                  setSelectedTime(slot.time);
                                }}
                                className={`group relative overflow-hidden flex items-center justify-center
                                  py-3 rounded-[14px] text-sm font-medium
                                  transition-colors border cursor-pointer
                                  ring-1 ring-inset
                                  ${
                                    isBusy
                                      ? "bg-red-500/10 text-red-500/50 border-red-500/20 cursor-not-allowed ring-transparent"
                                      : ""
                                  }
                                  ${
                                    !isBusy && !isSelected
                                      ? "border-transparent ring-white/10 dark:ring-white/[0.06] hover:bg-black/5 dark:hover:bg-white/5 text-[var(--lesson-bron-text)]"
                                      : ""
                                  }
                                  ${
                                    isSelected
                                      ? "border-[#00b533] bg-[#00b533]/10 text-[#00b533] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
                                      : ""
                                  }
                                `}
                              >
                                {!isBusy && !reduce && (
                                  <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                                               -translate-x-full group-hover:translate-x-[340%]
                                               transition-transform duration-[900ms] ease-out
                                               bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                                               z-10"
                                  />
                                )}
                                <span className="relative z-20">{slot.time}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {errorMsg && (
                    <p
                      role="alert"
                      className="mt-4 flex items-center gap-2 rounded-[12px] border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-500"
                    >
                      <AlertCircle className="size-4 shrink-0" />
                      {errorMsg}
                    </p>
                  )}
                  {successMsg && (
                    <p
                      role="status"
                      className="mt-4 flex items-center gap-2 rounded-[12px] border border-[#00b533]/30 bg-[#00b533]/10 px-3 py-2 text-xs font-medium text-[#00b533]"
                    >
                      <CheckCircle2 className="size-4 shrink-0" />
                      {successMsg}
                    </p>
                  )}

                  <div className="mt-6 pt-4 border-t border-[var(--border)]">
                    <Button
                      type="button"
                      disabled={createBookingMutation.isPending || !effectiveTime}
                      onClick={handleBook}
                      className="w-full py-3 rounded-[16px]
                                 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_rgba(0,0,0,0.18)]"
                    >
                      {createBookingMutation.isPending ? (
                        <span className="inline-flex items-center gap-2">
                          <Loader2 className="size-4 animate-spin" />
                          {t("continue")}
                        </span>
                      ) : (
                        t("continue")
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-8 space-y-3">
              {upcomingBookings.length === 0 ? (
                <p className="rounded-[18px] border border-dashed border-[var(--border)] p-5 text-center text-sm text-[var(--lesson-bron-text-muted)]">
                  Rejalashtirilgan qo'shimcha darslar yo'q.
                </p>
              ) : (
                upcomingBookings.map((lesson) => (
                  <div
                    key={lesson.id}
                    className="relative overflow-hidden rounded-[18px]
                   border border-[var(--border)]
                   ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                   bg-[var(--lesson-bron-card)]
                   shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.10)]
                   transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
                  >
                    {/* зелёная полоска слева */}
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-0 left-0 w-1 bg-[#00b533]"
                    />

                    <div className="flex items-center justify-between p-4 pl-5 gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="size-10 shrink-0 rounded-full bg-[#00b533]/10 text-[#00b533]
                            flex items-center justify-center font-bold text-sm
                            ring-1 ring-inset ring-[#00b533]/20
                            shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
                        >
                          {lesson.date_formatted.slice(0, 2)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-sm tracking-[-0.01em] truncate">
                            {lesson.topic || t("lesson")}
                          </p>
                          <p className="text-xs text-[var(--lesson-bron-text-muted)] truncate">
                            {lesson.mentor_name} · {lesson.date_formatted}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="text-sm font-medium text-[var(--lesson-bron-text-muted)] tabular-nums">
                          {lesson.time_slot}
                        </div>
                        <button
                          type="button"
                          disabled={cancelBookingMutation.isPending}
                          onClick={() => handleCancel(lesson.id)}
                          aria-label="Bekor qilish"
                          className="rounded-lg p-1.5 text-red-500 transition-colors hover:bg-red-500/10 disabled:opacity-40"
                        >
                          <X className="size-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
