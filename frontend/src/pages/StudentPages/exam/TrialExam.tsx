// i18nTrialExam.tsx
import { useState, useEffect, useMemo, type PointerEvent } from "react";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useReducedMotion,
} from "motion/react";
import NumberFlow from "@number-flow/react";
import confetti from "canvas-confetti";
import {
  ChevronDown,
  CheckCircle2,
  BarChart3,
  FileText,
  Lightbulb,
} from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { Button } from "../../../shared/ui/Button/Button";
import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";
import {
  useTrialQuestionsQuery,
  useToggleTrialQuestionMutation,
} from "../../../shared/api/queries/student.queries";

type TierKey = "junior" | "middle" | "senior";

const EMPTY_STATS = {
  junior: { learned: 0, total: 0 },
  middle: { learned: 0, total: 0 },
  senior: { learned: 0, total: 0 },
};

const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;

const enter = (order: number) => ({
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { ...SPRING, delay: order * 0.08 },
});

function Count({ value, suffix }: { value: number; suffix?: string }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setShown(value), 300);
    return () => clearTimeout(timer);
  }, [value]);

  return <NumberFlow value={shown} suffix={suffix} />;
}

function Bar({ percent, className }: { percent: number; className: string }) {
  return (
    <motion.div
      className={`h-full w-full rounded-full ${className}`}
      initial={{ x: "-100%" }}
      animate={{ x: `${percent - 100}%` }}
      transition={{ type: "spring", stiffness: 60, damping: 20, delay: 0.3 }}
    />
  );
}

const trackPointer = (e: PointerEvent<HTMLDivElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - rect.top}px`);
};

const celebrate = (element: HTMLElement) => {
  const rect = element.getBoundingClientRect();
  confetti({
    particleCount: 60,
    spread: 60,
    startVelocity: 28,
    colors: ["#00b533", "#ffffff"],
    origin: {
      x: (rect.left + rect.width / 2) / window.innerWidth,
      y: (rect.top + rect.height / 2) / window.innerHeight,
    },
    disableForReducedMotion: true,
  });
};

const TrialExamSkeleton = () => {
  const colors = {
    borderRadius: 16,
    baseColor: "var(--settings-border)",
    highlightColor: "var(--settings-card)",
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-4">
        <Skeleton height={100} {...colors} />
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} height={80} {...colors} />
        ))}
      </div>
      <div className="space-y-4">
        <Skeleton height={200} {...colors} />
        <Skeleton height={120} {...colors} />
      </div>
    </div>
  );
};

export default function TrialExam() {
  const { t } = useLazyTranslation("studentTrialExam");
  const { data, isLoading } = useTrialQuestionsQuery();
  const toggleMutation = useToggleTrialQuestionMutation();

  const [expandedQuestion, setExpandedQuestion] = useState<number | null>(null);
  const [activeLevel, setActiveLevel] = useState<TierKey>("junior");
  const reduceMotion = useReducedMotion();

  const stats = data?.stats ?? EMPTY_STATS;
  const questions = useMemo(() => data?.questions ?? [], [data?.questions]);

  const levels = useMemo(
    () => [
      { labelKey: "levels.junior", key: "junior" as const, data: stats.junior },
      { labelKey: "levels.middle", key: "middle" as const, data: stats.middle },
      { labelKey: "levels.senior", key: "senior" as const, data: stats.senior },
    ],
    [stats],
  );

  const totalLearned =
    stats.junior.learned + stats.middle.learned + stats.senior.learned;
  const totalQuestions =
    stats.junior.total + stats.middle.total + stats.senior.total;
  const percent = totalQuestions
    ? Math.round((totalLearned / totalQuestions) * 100)
    : 0;

  const filteredQuestions = useMemo(
    () => questions.filter((q) => q.tier === activeLevel),
    [questions, activeLevel],
  );

  const toggleLearn = (id: number) => {
    toggleMutation.mutate(id);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[var(--settings-bg)] text-[var(--settings-text)] p-4 sm:p-8 transition-colors duration-300">
        <div className="max-w-7xl mx-auto">
          <motion.header {...enter(0)} className="mb-6">
            <div className="flex items-center gap-3">
              <span
                className="inline-flex size-10 items-center justify-center rounded-[14px]
                 bg-[#00b533]/10 text-[#00b533]
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.08)]"
              >
                <FileText className="size-5" />
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
                {t("page.title")}
              </h1>
            </div>

            <p className="mt-2 max-w-2xl text-sm sm:text-base text-[var(--settings-text-muted)]">
              {t("page.subtitle")}
            </p>
          </motion.header>

          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div key="skeleton" exit={{ opacity: 0 }}>
                <TrialExamSkeleton />
              </motion.div>
            ) : (
              <motion.div
                key="content"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                {/* Yo'nalish tanlash */}
                <motion.section
                  {...enter(1)}
                  className="border-y border-[var(--settings-border)] p-5 sm:p-6"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {levels.map(({ labelKey, key, data: tierStats }) => {
                      const isActive = activeLevel === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            setActiveLevel(key);
                            setExpandedQuestion(null);
                          }}
                          className={`rounded-[40px] sm:rounded-[60px] border p-4 sm:p-5 flex flex-col items-center justify-center text-center transition-colors cursor-pointer ${
                            isActive
                              ? "border-[#00b533] bg-[#00b533]/10"
                              : "border-[var(--settings-border)] hover:border-[#00b533]/40"
                          }`}
                        >
                          <span
                            className={`text-base sm:text-lg font-semibold break-words ${
                              isActive ? "text-[#00b533]" : ""
                            }`}
                          >
                            {t(labelKey)}
                          </span>
                          <span className="text-xs text-[var(--settings-text-muted)] mt-1 tabular-nums">
                            {tierStats.learned}/{tierStats.total}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </motion.section>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                  {/* Savollar */}
                  <div className="min-w-0 lg:col-span-2 space-y-4">
                    {filteredQuestions.length === 0 ? (
                      <motion.div
                        {...enter(2)}
                        className="rounded-2xl border border-[var(--settings-border)] p-8 text-center text-sm text-[var(--settings-text-muted)]"
                      >
                        {t("states.empty")}
                      </motion.div>
                    ) : (
                      filteredQuestions.map((q, index) => {
                        const isOpen = expandedQuestion === q.id;
                        const isLearned = q.is_learned;

                        return (
                          <motion.div
                            key={q.id}
                            {...enter(Math.min(index, 6) + 2)}
                            className="relative"
                          >
                            {isOpen && (
                              <motion.span
                                layoutId="active-question"
                                transition={SPRING}
                                className="absolute -left-2 top-4 bottom-4 w-1 rounded-full bg-[#00b533]"
                              />
                            )}
                            <div
                              onPointerMove={trackPointer}
                              className={`group relative overflow-hidden rounded-2xl border transition-colors duration-300 ${
                                isOpen
                                  ? "bg-[var(--settings-card)] border-[#00b533]/50 shadow-lg"
                                  : "border-[var(--settings-border)] hover:border-[#00b533]/30"
                              }`}
                            >
                              <div
                                aria-hidden
                                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-10 bg-[radial-gradient(280px_circle_at_var(--x)_var(--y),#00b533,transparent)]"
                              />
                              <motion.button
                                type="button"
                                aria-expanded={isOpen}
                                whileTap={{ scale: 0.99 }}
                                onClick={() =>
                                  setExpandedQuestion(isOpen ? null : q.id)
                                }
                                className="relative w-full flex items-start justify-between gap-4 p-4 sm:p-5 text-left cursor-pointer"
                              >
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-2">
                                    <span className="text-[11px] font-semibold text-[var(--settings-text-muted)]">
                                      {q.level}
                                    </span>
                                    {q.stat && (
                                      <span className="text-[11px] font-bold text-orange-500 tabular-nums">
                                        {q.stat}
                                      </span>
                                    )}
                                    {isLearned && (
                                      <CheckCircle2 className="size-3.5 text-[#00b533]" />
                                    )}
                                  </div>
                                  <h3
                                    className={`font-bold leading-snug break-words ${
                                      isOpen
                                        ? "text-lg sm:text-xl text-[#00b533]"
                                        : "text-sm sm:text-base"
                                    }`}
                                  >
                                    <span className="mr-2 text-[var(--settings-text-muted)] tabular-nums font-semibold">
                                      {q.order}.
                                    </span>
                                    {q.title}
                                  </h3>
                                </div>
                                <motion.span
                                  animate={{ rotate: isOpen ? 180 : 0 }}
                                  transition={SPRING}
                                  className="shrink-0 mt-1"
                                >
                                  <ChevronDown
                                    className={`size-5 ${isOpen ? "text-[#00b533]" : "text-[var(--settings-text-muted)]"}`}
                                  />
                                </motion.span>
                              </motion.button>

                              <AnimatePresence initial={false}>
                                {isOpen && (
                                  <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{
                                      duration: reduceMotion ? 0 : 0.3,
                                    }}
                                    className="relative overflow-hidden"
                                  >
                                    <div className="space-y-5 border-t border-[var(--settings-border)] p-4 sm:p-5">
                                      <div>
                                        <h4 className="text-xs font-semibold text-[var(--settings-text-muted)] mb-1.5">
                                          {t("states.sampleAnswer")}
                                        </h4>
                                        <p className="max-w-prose text-sm sm:text-base leading-relaxed break-words">
                                          {q.short_answer}
                                        </p>
                                      </div>

                                      {q.code_example && (
                                        <div className="bg-[#1e1e1e] rounded-xl p-4 overflow-x-auto border border-white/10">
                                          <pre className="text-xs text-green-400 font-mono leading-relaxed">
                                            {q.code_example}
                                          </pre>
                                        </div>
                                      )}

                                      {q.tip && (
                                        <div className="flex items-start gap-2.5 rounded-xl border border-[#00b533]/20 bg-[#00b533]/5 p-3.5 text-xs sm:text-sm text-[var(--settings-text)]">
                                          <Lightbulb className="size-4 shrink-0 text-[#00b533] mt-0.5" />
                                          <span className="leading-relaxed">
                                            {q.tip}
                                          </span>
                                        </div>
                                      )}

                                      <div className="flex flex-wrap items-center justify-between gap-3">
                                        <motion.div
                                          whileHover={{ scale: 1.03 }}
                                          whileTap={{ scale: 0.95 }}
                                          onClick={(e) => {
                                            if (!isLearned)
                                              celebrate(e.currentTarget);
                                          }}
                                        >
                                          <Button
                                            onClick={() => toggleLearn(q.id)}
                                            className={`gap-2 px-4 py-2 text-xs rounded-lg ${
                                              isLearned
                                                ? "bg-[#00b533] text-white"
                                                : "bg-[#00b533]/10 text-[#00b533] hover:bg-[#00b533]/20"
                                            }`}
                                          >
                                            <CheckCircle2 className="size-4" />{" "}
                                            {isLearned
                                              ? t("states.learnedDone")
                                              : t("states.learned")}
                                          </Button>
                                        </motion.div>
                                        <div className="flex items-center gap-3"></div>
                                      </div>
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          </motion.div>
                        );
                      })
                    )}
                  </div>

                  {/* Statistika */}
                  <motion.aside
                    {...enter(3)}
                    className="min-w-0 lg:sticky lg:top-6 lg:self-start rounded-3xl p-5 sm:p-6 border border-[var(--settings-border)]"
                  >
                    <h3 className="text-base font-bold mb-4 flex items-center gap-2">
                      <BarChart3 className="size-5 text-blue-500" />{" "}
                      {t("stats.title")}
                    </h3>

                    <div className="flex items-end justify-between gap-3 mb-2 tabular-nums">
                      <span className="text-[#00b533] text-sm font-medium">
                        <span className="text-4xl font-extrabold">
                          <Count value={percent} suffix="%" />
                        </span>{" "}
                        {t("stats.completed")}
                      </span>
                      <span className="text-sm text-[var(--settings-text-muted)]">
                        {totalLearned} / {totalQuestions}
                      </span>
                    </div>
                    <div className="h-2 bg-[var(--settings-card)] rounded-full overflow-hidden mb-6">
                      <Bar percent={percent} className="bg-[#00b533]" />
                    </div>

                    <div className="space-y-3">
                      {levels.map(({ labelKey, data: tierStats }) => {
                        const tierPercent = tierStats.total
                          ? (tierStats.learned / tierStats.total) * 100
                          : 0;
                        return (
                          <div
                            key={labelKey}
                            className="grid grid-cols-[4rem_1fr_3.5rem] items-center gap-3 text-sm tabular-nums"
                          >
                            <span className="text-[var(--settings-text-muted)] font-medium">
                              {t(labelKey)}
                            </span>
                            <div className="h-1.5 bg-[var(--settings-card)] rounded-full overflow-hidden">
                              <Bar
                                percent={tierPercent}
                                className="bg-[var(--settings-text)] opacity-70"
                              />
                            </div>
                            <span className="text-right font-semibold">
                              <Count value={tierStats.learned} />/
                              {tierStats.total}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </motion.aside>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
