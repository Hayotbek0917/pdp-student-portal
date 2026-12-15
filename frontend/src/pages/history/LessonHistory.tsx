import { useState, useEffect } from "react";
import {
  User,
  ArrowBigLeft,
  Clock,
  Calendar,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const LessonHistorySkeleton = () => (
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
    <div className="bg-[var(--lesson-bron-card)] rounded-2xl p-4 flex items-center gap-4 mb-8 border border-[var(--border)]">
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
    <div className="space-y-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="bg-[var(--lesson-bron-card)] rounded-2xl p-4 flex items-center justify-between border border-[var(--border)]"
        >
          <div className="flex items-center gap-4">
            <Skeleton
              circle
              height={44}
              width={44}
              baseColor="var(--lesson-bron-card)"
              highlightColor="var(--border)"
            />
            <div>
              <Skeleton
                height={18}
                width={160}
                baseColor="var(--lesson-bron-card)"
                highlightColor="var(--border)"
              />
              <Skeleton
                height={14}
                width={110}
                className="mt-1"
                baseColor="var(--lesson-bron-card)"
                highlightColor="var(--border)"
              />
            </div>
          </div>
          <Skeleton
            height={32}
            width={90}
            borderRadius={10}
            baseColor="var(--lesson-bron-card)"
            highlightColor="var(--border)"
          />
        </div>
      ))}
    </div>
  </div>
);

// Demo ma'lumotlar — keyin API bilan almashtirasiz
const HISTORY_LESSONS = [
  {
    id: 1,
    date: "22.11.2025",
    time: "16:00",
    mentor: "Aziz Karimov",
    status: "completed",
  },
  {
    id: 2,
    date: "20.11.2025",
    time: "10:00",
    mentor: "Aziz Karimov",
    status: "completed",
  },
  {
    id: 3,
    date: "18.11.2025",
    time: "14:30",
    mentor: "Aziz Karimov",
    status: "cancelled",
  },
  {
    id: 4,
    date: "15.11.2025",
    time: "18:00",
    mentor: "Aziz Karimov",
    status: "completed",
  },
  {
    id: 5,
    date: "12.11.2025",
    time: "11:30",
    mentor: "Aziz Karimov",
    status: "completed",
  },
];

export default function LessonHistory() {
  const { t } = useTranslation("lessonBron");
  const navigate = useNavigate();
  const reduce = useReducedMotion() ?? false;
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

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
            <LessonHistorySkeleton />
          </motion.div>
        ) : (
          <motion.div
            key="content"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="max-w-6xl mx-auto"
          >
            {/* Sarlavha */}
            <div className="mb-6 flex flex-col justify-between gap-4 border-b border-white/20 pb-4 sm:flex-row sm:items-center">
              <div className="flex min-w-0 w-full items-center gap-3 sm:w-auto sm:gap-4">
                <button
                  onClick={() => navigate("/dashboard")}
                  aria-label={t("back")}
                  className="group grid size-10 sm:size-11 shrink-0 place-items-center rounded-xl border border-[var(--border)] bg-[var(--lesson-bron-card)] text-[var(--lesson-bron-text)] transition-all hover:-translate-x-0.5 hover:border-[#00b533]/40 hover:bg-[#00b533]/10 hover:text-[#00b533] active:scale-95 cursor-pointer"
                >
                  <ArrowBigLeft className="size-5 transition-transform group-hover:-translate-x-0.5" />
                </button>

                <h1 className="min-w-0 flex-1 truncate text-xl font-extrabold tracking-tight sm:text-2xl lg:text-3xl text-[var(--lesson-bron-text)]">
                  {t("title")}
                </h1>
              </div>

              <div className="flex w-full sm:w-auto shrink-0">
                <div className="flex w-full sm:w-auto bg-[var(--lesson-bron-card)] border border-[var(--border)] rounded-xl p-1.5 shadow-sm">
                  <button className="flex-1 sm:flex-none rounded-lg px-4 py-2 text-sm font-bold text-[var(--lesson-bron-text-muted)] transition-all hover:text-[var(--lesson-bron-text)] hover:bg-black/[0.03] dark:hover:bg-white/[0.05]">
                    {t("History")}
                  </button>
                </div>
              </div>
            </div>

            {/* Mentor */}
            <div className="group relative overflow-hidden bg-[var(--lesson-bron-card)] rounded-2xl p-4 flex items-center gap-4 mb-8 border border-[var(--border)] transition-colors duration-300">
              {!reduce && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                             -translate-x-full group-hover:translate-x-[320%]
                             transition-transform duration-[900ms]
                             bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                             z-10"
                />
              )}
              <div className="relative z-20 size-12 rounded-full bg-gray-700 overflow-hidden flex items-center justify-center shrink-0">
                <User className="size-6 text-gray-400" />
              </div>
              <div className="relative z-20">
                <h3 className="font-semibold">{t("mentor.name")}</h3>
                <p className="text-sm text-[var(--lesson-bron-text-muted)]">
                  {t("mentor.role")}
                </p>
              </div>
            </div>

            {/* O'tgan darslar ro'yxati */}
            <div className="space-y-3">
              {HISTORY_LESSONS.map((lesson) => {
                const isCancelled = lesson.status === "cancelled";
                return (
                  <div
                    key={lesson.id}
                    className="group relative overflow-hidden bg-[var(--lesson-bron-card)] rounded-2xl p-4 flex items-center justify-between gap-4 border border-[var(--border)] transition-colors duration-300 hover:border-[#00b533]/30"
                  >
                    {!reduce && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                                   -translate-x-full group-hover:translate-x-[320%]
                                   transition-transform duration-[900ms]
                                   bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                                   z-10"
                      />
                    )}

                    <div className="relative z-20 flex items-center gap-3 sm:gap-4 min-w-0">
                      <div
                        className={`size-11 shrink-0 rounded-full flex items-center justify-center
                          ${isCancelled ? "bg-red-500/10 text-red-500" : "bg-[#00b533]/10 text-[#00b533]"}`}
                      >
                        {isCancelled ? (
                          <XCircle className="size-5" />
                        ) : (
                          <CheckCircle2 className="size-5" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="font-semibold text-sm truncate">
                          {t("lesson")}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-0.5 text-xs text-[var(--lesson-bron-text-muted)]">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="size-3.5" />
                            {lesson.date}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="size-3.5" />
                            {lesson.time}
                          </span>
                          <span className="truncate">{lesson.mentor}</span>
                        </div>
                      </div>
                    </div>

                    <div className="relative z-20 shrink-0">
                      <span
                        className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-bold
                          ${
                            isCancelled
                              ? "bg-red-500/10 text-red-500 border border-red-500/20"
                              : "bg-[#00b533]/10 text-[#00b533] border border-[#00b533]/20"
                          }`}
                      >
                        {isCancelled ? t("cancelled") : t("completed")}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
