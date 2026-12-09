import { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { CheckCircle2, PlayCircle, Lock, User, Star } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Button } from "../../shared/ui/Button/Button";

// Namuna ma'lumotlar
const STUDENT_INFO = {
  name: "Azizbek Karimov",
  role: "Frontend · Junior",
  progress: "8-modul / 12 · 32 dars tugallandi",
  percent: 66,
};

const LESSONS = [
  {
    id: 1,
    title: "8.1 Git basics",
    sub: "Nazariya · Kod · Amaliyot",
    status: "done",
  },
  {
    id: 2,
    title: "8.2 Git & GitHub",
    sub: "Nazariya · Kod · Amaliyot",
    status: "done",
  },
  {
    id: 3,
    title: "8.3 REST API",
    sub: "26-oktyabr, 2026 · 45 daqiqa",
    status: "continue",
  },
  {
    id: 4,
    title: "8.4 Async / Await",
    sub: "Nazariya · Kod · Amaliyot",
    status: "start",
  },
  {
    id: 5,
    title: "8.5 Unit test",
    sub: "Nazariya · Kod · Amaliyot",
    status: "start",
  },
  {
    id: 6,
    title: "8.6 Mini project · Weather app",
    sub: "Avvalgi darslarni yakunlang",
    status: "locked",
  },
  {
    id: 7,
    title: "8.7 Final project · DevHub",
    sub: "Avvalgi darslarni yakunlang",
    status: "locked",
  },
];

// ─── Skeleton komponenti ───
const LessonsSkeleton = () => (
  <div className="max-w-5xl mx-auto space-y-6">
    {/* Student Info Skeleton */}
    <div className="bg-[var(--settings-card)] rounded-3xl p-6 border border-[var(--settings-border)]">
      <div className="flex items-center gap-5 mb-5">
        <Skeleton
          circle
          height={64}
          width={64}
          baseColor="var(--settings-card)"
          highlightColor="var(--settings-border)"
        />
        <div>
          <Skeleton
            height={28}
            width={200}
            baseColor="var(--settings-card)"
            highlightColor="var(--settings-border)"
          />
          <Skeleton
            height={18}
            width={120}
            className="mt-2"
            baseColor="var(--settings-card)"
            highlightColor="var(--settings-border)"
          />
        </div>
      </div>
      <Skeleton
        height={16}
        width="40%"
        className="mb-3"
        baseColor="var(--settings-card)"
        highlightColor="var(--settings-border)"
      />
      <Skeleton
        height={10}
        borderRadius={5}
        baseColor="var(--settings-card)"
        highlightColor="var(--settings-border)"
      />
    </div>

    <Skeleton
      height={32}
      width={250}
      className="mt-10 mb-6"
      baseColor="var(--settings-card)"
      highlightColor="var(--settings-border)"
    />

    {/* Lessons List Skeleton */}
    {[1, 2, 3, 4, 5].map((i) => (
      <div
        key={i}
        className="bg-[var(--settings-card)] rounded-3xl p-5 border border-[var(--settings-border)] flex items-center gap-5"
      >
        <Skeleton
          height={80}
          width={100}
          borderRadius={16}
          baseColor="var(--settings-card)"
          highlightColor="var(--settings-border)"
        />
        <div className="flex-1">
          <Skeleton
            height={24}
            width="45%"
            baseColor="var(--settings-card)"
            highlightColor="var(--settings-border)"
          />
          <Skeleton
            height={16}
            width="65%"
            className="mt-2"
            baseColor="var(--settings-card)"
            highlightColor="var(--settings-border)"
          />
        </div>
        <Skeleton
          height={40}
          width={120}
          borderRadius={12}
          baseColor="var(--settings-card)"
          highlightColor="var(--settings-border)"
        />
      </div>
    ))}
  </div>
);

export default function LessonsPage() {
  const [isLoading, setIsLoading] = useState(true);
  const reduce = useReducedMotion() ?? false;

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const getStatusButton = (status: string) => {
    switch (status) {
      case "done":
        return (
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#00b533] bg-[#00b533]/10 px-4 py-2 rounded-xl">
            <CheckCircle2 className="size-4" /> Tugallandi
          </span>
        );
      case "continue":
        return (
          <Button
            variant="primary"
            size="md"
            className="px-6 py-2 text-sm shadow-md"
          >
            Davom etish
          </Button>
        );
      case "start":
        return (
          <Button variant="secondary" size="md" className="px-6 py-2 text-sm">
            Boshlash
          </Button>
        );
      case "locked":
        return (
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--muted-foreground)] bg-[var(--muted)] px-4 py-2 rounded-xl">
            <Lock className="size-4" /> Yopiq
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[var(--settings-bg)] text-[var(--settings-text)] p-4 sm:p-8 lg:p-12 transition-colors duration-300">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-8">
          Darslar
        </h1>

        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <LessonsSkeleton />
            </motion.div>
          ) : (
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              {/* Student Info Card */}
              <div className="group relative bg-[var(--settings-card)] rounded-3xl p-6 sm:p-8 border border-[var(--settings-border)] mb-10 shadow-sm overflow-hidden">
                {/* ✨ Hover shine-эффект */}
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

                {/* Orqa fondagi yengil yorug'lik */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-[#00b533]/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />

                <div className="relative z-20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                  <div className="flex items-center gap-5">
                    <div className="size-16 sm:size-20 rounded-full bg-gradient-to-br from-gray-600 to-gray-800 p-1">
                      <div className="w-full h-full rounded-full bg-[var(--settings-card)] flex items-center justify-center overflow-hidden">
                        <User className="size-8 sm:size-10 text-gray-400" />
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-xl sm:text-2xl font-bold text-[var(--settings-text)]">
                          Azizbek Karimov
                        </h2>
                        <CheckCircle2 className="size-5 text-[#00b533]" />
                      </div>
                      <p className="text-base text-[var(--settings-text-muted)] mt-1">
                        Frontend · Junior
                      </p>
                    </div>
                  </div>

                  <div className="w-full sm:w-64 shrink-0">
                    <div className="flex justify-between text-sm font-medium text-[var(--settings-text-muted)] mb-2">
                      <span>Umumiy progress</span>
                      <span className="text-[#00b533]">
                        {STUDENT_INFO.percent}%
                      </span>
                    </div>
                    <div className="h-2.5 w-full bg-[var(--settings-border)] rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-[#00b533] rounded-full shadow-[0_0_10px_rgba(0,181,51,0.5)]"
                        initial={{ width: 0 }}
                        animate={{ width: `${STUDENT_INFO.percent}%` }}
                        transition={{
                          duration: 1.2,
                          ease: "easeOut",
                          delay: 0.2,
                        }}
                      />
                    </div>
                    <p className="text-xs text-[var(--settings-text-muted)] mt-2 text-right">
                      {STUDENT_INFO.progress}
                    </p>
                  </div>
                </div>
              </div>

              {/* Module Title */}
              <div className="flex items-center gap-3 mb-6">
                <h2 className="text-xl sm:text-2xl font-bold text-[var(--settings-text)]">
                  08 · Asboblar va API
                </h2>
                <span className="text-xs font-bold bg-[var(--settings-card)] border border-[var(--settings-border)] px-3 py-1 rounded-full text-[var(--settings-text-muted)]">
                  7 ta dars
                </span>
              </div>

              {/* Lessons List */}
              <div className="flex flex-col gap-4">
                {LESSONS.map((lesson, index) => (
                  <motion.div
                    key={lesson.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.08 }}
                    className="group relative overflow-hidden flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 bg-[var(--settings-card)] rounded-3xl p-4 sm:p-5 border border-[var(--settings-border)] hover:border-[#00b533]/40 hover:shadow-lg dark:hover:shadow-[#00b533]/5 transition-all duration-300"
                  >
                    {/* ✨ Hover shine-эффект */}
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

                    {/* Thumbnail */}
                    <div className="relative z-20 w-full sm:w-32 h-40 sm:h-20 shrink-0 rounded-2xl overflow-hidden bg-[var(--muted)]">
                      <img
                        src="https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=300&auto=format&fit=crop"
                        alt="Lesson"
                        className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-[2px]">
                        {lesson.status === "done" && (
                          <CheckCircle2 className="size-8 text-white drop-shadow-md" />
                        )}
                        {lesson.status === "continue" && (
                          <PlayCircle className="size-10 text-white drop-shadow-md animate-pulse" />
                        )}
                        {lesson.status === "locked" && (
                          <Lock className="size-7 text-white/60" />
                        )}
                        {lesson.status === "start" && (
                          <PlayCircle className="size-8 text-white/80" />
                        )}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="relative z-20 flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg sm:text-xl font-bold text-[var(--settings-text)] truncate">
                          {lesson.title}
                        </h3>
                      </div>
                      <p className="text-sm sm:text-base text-[var(--settings-text-muted)] truncate">
                        {lesson.sub}
                      </p>
                    </div>

                    {/* Action Button */}
                    <div className="relative z-20 shrink-0 mt-2 sm:mt-0">
                      {getStatusButton(lesson.status)}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
