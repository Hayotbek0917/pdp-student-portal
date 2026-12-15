import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Clock,
  Calendar,
  ArrowRight,
  CheckCircle2,
  Timer,
} from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

interface LessonItem {
  id: number;
  titleKey: string;
  dateKey: string;
  timeKey: string;
  mentorKey: string;
  roleKey: string;
  statusKey: "confirmed" | "pending";
  statusColor: string;
}

const MOCK_LESSONS: LessonItem[] = [
  {
    id: 1,
    titleKey: "lessons.react.title",
    dateKey: "lessons.react.date",
    timeKey: "lessons.react.time",
    mentorKey: "lessons.react.mentor",
    roleKey: "lessons.react.role",
    statusKey: "confirmed",
    statusColor: "bg-emerald-500/15 text-emerald-500 border-emerald-500/20",
  },
  {
    id: 2,
    titleKey: "lessons.js.title",
    dateKey: "lessons.js.date",
    timeKey: "lessons.js.time",
    mentorKey: "lessons.js.mentor",
    roleKey: "lessons.js.role",
    statusKey: "pending",
    statusColor: "bg-amber-500/15 text-amber-500 border-amber-500/20",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring" as const,
      stiffness: 300,
      damping: 25,
    },
  },
  hover: { scale: 1.02, transition: { duration: 0.2 } },
};

export default function ExtraLesson() {
  const { t } = useTranslation("extraLesson");
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const reduce = useReducedMotion() ?? false;

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      className="min-h-screen bg-[var(--lesson-bron-bg)] p-4
                    text-[var(--lesson-bron-text)] transition-colors duration-300
                    sm:p-6 lg:p-10"
    >
      <div className="max-w-6xl mx-auto">
        <div
          className="flex bg-[var(--lesson-bron-card)] rounded-[16px] p-1.5 mb-8
                        border border-[var(--border)]
                        ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                        shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.06)]
                        w-full max-w-md"
        >
          <motion.button
            whileTap={reduce ? undefined : { scale: 0.97 }}
            transition={{ type: "spring", stiffness: 400, damping: 26 }}
            className="flex-1 relative bg-[#00b533]/10 text-[#00b533] py-2.5
                       text-sm font-bold rounded-[12px] transition-colors
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
          >
            {t("tabs.upcoming")}
          </motion.button>
          <motion.button
            whileTap={reduce ? undefined : { scale: 0.97 }}
            transition={{ type: "spring", stiffness: 400, damping: 26 }}
            className="flex-1 text-[var(--lesson-bron-text-muted)]
                       hover:text-[var(--lesson-bron-text)] py-2.5
                       text-sm font-bold rounded-[12px] transition-colors"
          >
            {t("tabs.history")}
          </motion.button>
        </div>

        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col gap-5"
            >
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="bg-[var(--lesson-bron-card)] rounded-[28px] p-6
                             border border-[var(--border)]
                             ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                             shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]"
                >
                  <Skeleton
                    height={28}
                    width={120}
                    borderRadius={12}
                    className="mb-4"
                    baseColor="var(--lesson-bron-card)"
                    highlightColor="var(--border)"
                  />
                  <Skeleton
                    height={32}
                    width="60%"
                    borderRadius={8}
                    className="mb-3"
                    baseColor="var(--lesson-bron-card)"
                    highlightColor="var(--border)"
                  />
                  <Skeleton
                    height={20}
                    width="40%"
                    borderRadius={6}
                    className="mb-6"
                    baseColor="var(--lesson-bron-card)"
                    highlightColor="var(--border)"
                  />
                  <div className="flex items-center gap-4">
                    <Skeleton
                      circle
                      height={56}
                      width={56}
                      baseColor="var(--lesson-bron-card)"
                      highlightColor="var(--border)"
                    />
                    <div>
                      <Skeleton
                        height={20}
                        width={150}
                        borderRadius={6}
                        className="mb-2"
                        baseColor="var(--lesson-bron-card)"
                        highlightColor="var(--border)"
                      />
                      <Skeleton
                        height={16}
                        width={100}
                        borderRadius={4}
                        baseColor="var(--lesson-bron-card)"
                        highlightColor="var(--border)"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="content"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="flex flex-col gap-5"
            >
              {MOCK_LESSONS.map((lesson) => (
                <motion.div
                  key={lesson.id}
                  variants={itemVariants}
                  whileHover="hover"
                  onClick={() => navigate("/lesson-bron")}
                  className="group relative bg-[var(--lesson-bron-card)] rounded-[28px]
                             p-6 sm:p-8 border border-[var(--border)]
                             ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                             cursor-pointer overflow-hidden
                             shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                             transition-[border-color,box-shadow,transform] duration-300
                             hover:border-[#00b533]/40 hover:shadow-[var(--pdp-card-hover-sh)]
                             before:pointer-events-none before:absolute before:inset-0
                             before:rounded-[inherit]
                             before:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                             after:pointer-events-none after:absolute after:inset-x-5 after:top-0
                             after:h-px after:bg-gradient-to-r after:from-transparent
                             after:via-white/25 after:to-transparent"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-10"
                  >
                    {!reduce && (
                      <span
                        className="absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 -translate-x-full
                                   bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                                   transition-transform duration-[900ms] ease-out
                                   group-hover:translate-x-[340%]"
                      />
                    )}
                    <span
                      className="absolute inset-0
                                 bg-[radial-gradient(120%_120%_at_50%_0%,transparent_55%,rgba(0,0,0,0.18)_100%)]
                                 opacity-70"
                    />
                  </span>

                  <div
                    className="absolute inset-0 bg-gradient-to-r from-[#00b533]/5 to-transparent
                                  opacity-0 group-hover:opacity-100
                                  transition-opacity duration-500 pointer-events-none z-10"
                  />

                  <div className="relative z-20">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5
                                  text-xs font-semibold rounded-full border mb-5
                                  shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]
                                  ${lesson.statusColor}`}
                    >
                      {lesson.statusKey === "confirmed" ? (
                        <CheckCircle2 className="size-3.5" />
                      ) : (
                        <Timer className="size-3.5" />
                      )}
                      {t(`status.${lesson.statusKey}`)}
                    </span>

                    <h3
                      className="text-xl sm:text-2xl font-bold tracking-[-0.01em] mb-2
                                   transition-colors group-hover:text-[#00b533]"
                    >
                      {t(lesson.titleKey)}
                    </h3>

                    <div
                      className="flex items-center gap-4 text-sm font-medium
                                    text-[var(--lesson-bron-text-muted)] mb-6"
                    >
                      <span className="flex items-center gap-1.5">
                        <Calendar className="size-4" /> {t(lesson.dateKey)}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="size-4" /> {t(lesson.timeKey)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-auto">
                      <div className="flex items-center gap-3">
                        <div
                          className="size-12 rounded-full bg-gray-700 overflow-hidden
                                        flex items-center justify-center shrink-0
                                        border-2 border-[var(--lesson-bron-card)]
                                        ring-1 ring-white/20 dark:ring-white/10
                                        shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_2px_8px_rgba(0,0,0,0.18)]"
                        >
                          <User className="size-6 text-gray-400" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold tracking-[-0.01em]">
                            {t(lesson.mentorKey)}
                          </h4>
                          <p className="text-xs text-[var(--lesson-bron-text-muted)]">
                            {t(lesson.roleKey)}
                          </p>
                        </div>
                      </div>

                      <div
                        className="size-10 rounded-full bg-[#00b533]/10
                                      flex items-center justify-center text-[#00b533]
                                      ring-1 ring-inset ring-[#00b533]/20
                                      shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]
                                      opacity-0 -translate-x-4
                                      group-hover:opacity-100 group-hover:translate-x-0
                                      transition-all duration-300"
                      >
                        <ArrowRight className="size-5" />
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
