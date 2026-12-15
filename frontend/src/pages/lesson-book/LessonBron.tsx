import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, User, ArrowBigLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Button } from "../../shared/ui/Button/Button";

const SPRING = { type: "spring", stiffness: 400, damping: 26 } as const;
const EASE = [0.22, 1, 0.36, 1] as const;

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
  const { t } = useTranslation("lessonBron");
  const navigate = useNavigate();
  const reduce = useReducedMotion() ?? false;
  const [selectedDate, setSelectedDate] = useState(28);
  const [selectedTime, setSelectedTime] = useState("16:00");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const days = Array.from({ length: 31 }, (_, i) => i + 1);

  return (
    <div className="min-h-screen bg-[var(--lesson-bron-bg)] text-[var(--lesson-bron-text)] p-4 sm:p-8 transition-colors duration-300">
      <AnimatePresence mode="wait">
        {isLoading ? (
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
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto min-w-0">
                <motion.button
                  onClick={() => navigate("/dashboard")}
                  aria-label={t("back")}
                  whileHover={reduce ? undefined : { scale: 1.06, x: -2 }}
                  whileTap={reduce ? undefined : { scale: 0.94 }}
                  transition={SPRING}
                  className="group grid size-10 sm:size-11 shrink-0 place-items-center rounded-[14px]
                             border border-[var(--border)]
                             ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                             bg-[var(--lesson-bron-card)] text-[var(--lesson-bron-text)]
                             shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.10)]
                             transition-colors
                             hover:border-[#00b533]/40 hover:bg-[#00b533]/10 hover:text-[#00b533]
                             cursor-pointer"
                >
                  <ArrowBigLeft className="size-5" />
                </motion.button>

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
                  <Link to="/lessonhistory">
                    <button
                      className="flex-1 sm:flex-none rounded-[10px] px-4 py-2 text-sm font-bold
                                       text-[var(--lesson-bron-text-muted)] transition-colors
                                       hover:text-[var(--lesson-bron-text)]
                                       hover:bg-black/[0.03] dark:hover:bg-white/[0.05]"
                    >
                      {t("History")}
                    </button>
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
                  {t("mentor.name")}
                </h3>
                <p className="text-sm text-[var(--lesson-bron-text-muted)]">
                  {t("mentor.role")}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              <div className="lg:col-span-2">
                <div className="flex items-center gap-2 mb-4">
                  <span
                    className="bg-[var(--lesson-bron-card)] text-[var(--pdp-stat-success)]
                                   text-xs font-semibold uppercase tracking-[0.12em]
                                   px-3 py-1.5 rounded-full
                                   border border-[var(--pdp-stat-success)]/30
                                   ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                                   shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(0,0,0,0.10)]"
                  >
                    {t("step")}
                  </span>
                </div>

                <div className="flex justify-between items-center mb-6">
                  <motion.button
                    whileHover={reduce ? undefined : { scale: 1.06 }}
                    whileTap={reduce ? undefined : { scale: 0.94 }}
                    transition={SPRING}
                    className="p-2 rounded-[12px] transition-colors cursor-pointer
                               hover:bg-black/5 dark:hover:bg-white/5
                               ring-1 ring-inset ring-transparent hover:ring-white/10"
                  >
                    <ChevronLeft className="size-5" />
                  </motion.button>
                  <h2 className="text-xl font-bold tracking-[-0.02em]">
                    {t("month")}
                  </h2>
                  <motion.button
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
                  <div className="aspect-square"></div>
                  <div className="aspect-square"></div>
                  <div className="aspect-square"></div>
                  {days.map((day) => {
                    const isSelected = day === selectedDate;
                    const isPast = day < 24;
                    return (
                      <button
                        key={day}
                        onClick={() => setSelectedDate(day)}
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
                          ${day === 24 ? "border-2 border-[#3b82f6]" : ""}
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
                      {t("dateLabel", { day: selectedDate })}
                    </h3>
                    <p className="text-sm text-[var(--lesson-bron-text-muted)] mb-5">
                      {t("mentorShort")}
                    </p>

                    <div className="flex-1 flex flex-col justify-between min-h-0">
                      <div className="grid grid-cols-3 gap-3 h-full">
                        {(() => {
                          const times = [];
                          let hour = 10;
                          let minute = 0;

                          while (hour <= 20) {
                            if (hour === 20 && minute > 0) break;

                            const timeStr = `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;
                            const isBusy =
                              timeStr === "11:30" ||
                              timeStr === "16:00" ||
                              timeStr === "18:30";
                            const isSelected = timeStr === selectedTime;

                            times.push(
                              <button
                                key={timeStr}
                                disabled={isBusy}
                                onClick={() => setSelectedTime(timeStr)}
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
                                <span className="relative z-20">{timeStr}</span>
                              </button>,
                            );

                            minute += 30;
                            if (minute >= 60) {
                              hour += 1;
                              minute = 0;
                            }
                          }
                          return times;
                        })()}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[var(--border)]">
                    <Button
                      onClick={() => alert(t("success"))}
                      className="w-full py-3 rounded-[16px]
                                 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_4px_14px_rgba(0,0,0,0.18)]"
                    >
                      {t("continue")}
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <h2 className="text-lg font-bold mb-4 tracking-[-0.01em]">
                {t("title")}
              </h2>
              <div
                className="bg-[var(--lesson-bron-card)] rounded-[24px]
                              border border-[var(--border)]
                              ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                              shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.10)]
                              divide-y divide-[var(--border)]"
              >
                {[
                  { date: "28", time: "16:00" },
                  { date: "30", time: "10:00" },
                  { date: "31", time: "14:30" },
                ].map((lesson, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-4 first:rounded-t-[24px] last:rounded-b-[24px]
                               hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="size-10 rounded-full bg-[#00b533]/10 text-[#00b533]
                                      flex items-center justify-center font-bold text-sm
                                      ring-1 ring-inset ring-[#00b533]/20
                                      shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
                      >
                        {lesson.date}
                      </div>
                      <div>
                        <p className="font-semibold text-sm tracking-[-0.01em]">
                          {t("lesson")}
                        </p>
                        <p className="text-xs text-[var(--lesson-bron-text-muted)]">
                          {t("mentor.name")}
                        </p>
                      </div>
                    </div>
                    <div className="text-sm font-medium text-[var(--lesson-bron-text-muted)] tabular-nums">
                      {lesson.time}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
