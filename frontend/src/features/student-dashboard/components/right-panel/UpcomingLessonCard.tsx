import { memo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  CalendarDays,
  Sparkles,
  Video,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { UpcomingLesson } from "../../types/dashboard.types";
import asd123 from "../../../../shared/assets/images/asd123.jpg";

export const UpcomingLessonCard = memo(function UpcomingLessonCard({
  lesson,
}: {
  lesson: UpcomingLesson;
}) {
  const { t } = useTranslation("dashboard");
  const reduce = useReducedMotion() ?? false;
  const navigate = useNavigate();

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 28 }}
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl
                 border border-[var(--pdp-card-border)]
                 bg-[var(--pdp-card-bg)]
                 text-[var(--pdp-lib-fg)]
                 shadow-[0_1px_0_rgba(255,255,255,0.06)_inset,0_12px_40px_-12px_rgba(0,0,0,0.45)]
                 transition-all duration-300
                 hover:border-[var(--pdp-lib-accent)]/40
                 hover:shadow-[0_1px_0_rgba(255,255,255,0.08)_inset,0_18px_50px_-12px_rgba(0,181,51,0.18)]"
    >
      {/* Фоновые слои */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60
                   bg-[radial-gradient(var(--pdp-card-border)_1px,transparent_1px)]
                   [background-size:18px_18px]
                   [mask-image:linear-gradient(to_bottom,black,transparent_60%)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-16 size-56 rounded-full
                   bg-[var(--pdp-lib-accent)]/10 blur-3xl
                   transition-opacity duration-500 group-hover:opacity-80"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-36
                   bg-gradient-to-b from-[var(--pdp-lib-accent-soft)] to-transparent"
      />
      {!reduce && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                     -translate-x-full group-hover:translate-x-[320%]
                     transition-transform duration-[900ms] ease-out
                     bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                     z-10"
        />
      )}

      <div className="relative z-20 flex h-full flex-col p-5">
        {/* Верхняя строка: бейдж + иконка видео */}
        <div className="flex items-start justify-between gap-3">
          <span
            className="inline-flex items-center gap-2 rounded-full border border-[var(--pdp-card-border)]
                       px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider
                       bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]
                       backdrop-blur-sm"
          >
            <span className="relative flex size-2" aria-hidden="true">
              {!reduce && (
                <motion.span
                  animate={{ scale: [1, 2.2], opacity: [0.6, 0] }}
                  transition={{
                    duration: 1.8,
                    repeat: Infinity,
                    ease: "easeOut",
                  }}
                  className="absolute inset-0 rounded-full bg-[var(--pdp-lib-accent)]"
                />
              )}
              <span className="relative size-2 rounded-full bg-[var(--pdp-lib-accent)]" />
            </span>
            <CheckCircle2 className="size-3.5" aria-hidden="true" />
            {t("upcoming.badge")}
          </span>

          <span
            className="inline-flex size-9 items-center justify-center rounded-xl
                       border border-[var(--pdp-card-border)]
                       bg-[var(--pdp-card-bg)]/60 backdrop-blur-sm
                       text-[var(--pdp-lib-accent-fg)]
                       transition-transform duration-300 group-hover:scale-105"
            aria-hidden="true"
          >
            <Video className="size-4" />
          </span>
        </div>

        {/* Заголовок */}
        <div className="mt-4">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-[var(--pdp-lib-accent-fg)]/80">
            <Sparkles className="size-3" />
            <span>
              {t("upcoming.nextLesson", { defaultValue: "Next lesson" })}
            </span>
          </div>
          <h3 className="mt-1.5 line-clamp-2 break-words font-heading text-xl font-bold leading-tight">
            {lesson.title}
          </h3>
        </div>

        {/* Дата / время (если есть в lesson) */}
        {(lesson as any).date || (lesson as any).time ? (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {(lesson as any).date && (
              <span
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--pdp-card-border)]
                           bg-[var(--pdp-card-bg)]/50 px-2.5 py-1 text-[11px] font-medium
                           text-[var(--pdp-lib-fg)]/80 backdrop-blur-sm"
              >
                <CalendarDays className="size-3.5 text-[var(--pdp-lib-accent-fg)]" />
                {(lesson as any).date}
              </span>
            )}
            {(lesson as any).time && (
              <span
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--pdp-card-border)]
                           bg-[var(--pdp-card-bg)]/50 px-2.5 py-1 text-[11px] font-medium
                           text-[var(--pdp-lib-fg)]/80 backdrop-blur-sm"
              >
                <Clock className="size-3.5 text-[var(--pdp-lib-accent-fg)]" />
                {(lesson as any).time}
              </span>
            )}
          </div>
        ) : null}

        {/* Разделитель с градиентом */}
        <div
          aria-hidden="true"
          className="my-4 h-px w-full bg-gradient-to-r from-transparent via-[var(--pdp-card-border)] to-transparent"
        />

        {/* Учитель */}
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative shrink-0">
            <img
              src={asd123}
              alt={t("upcoming.teacherAlt", { name: lesson.teacherName })}
              width={48}
              height={48}
              className="size-12 rounded-full object-cover
                         ring-2 ring-[var(--pdp-lib-accent)] ring-offset-2
                         ring-offset-[var(--pdp-card-bg)]"
            />
            <span
              aria-hidden="true"
              className="absolute -bottom-0.5 -right-0.5 size-3.5 rounded-full
                         border-2 border-[var(--pdp-card-bg)]
                         bg-[var(--pdp-lib-accent)]"
            />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              {lesson.teacherName}
            </p>
            <p className="truncate text-[11px] text-[var(--pdp-lib-fg)]/60">
              {t("upcoming.teacherRole", { defaultValue: "Teacher" })}
            </p>
          </div>
        </div>

        {/* Кнопка */}
        <div className="mt-auto pt-4">
          <button
            type="button"
            onClick={() => navigate("/lesson-book")}
            className="group/btn relative flex w-full cursor-pointer items-center justify-center gap-2
                       overflow-hidden rounded-2xl px-5 py-2.5 text-[13px] font-semibold
                       bg-[var(--pdp-hw-coin)] text-[var(--pdp-hw-coin-fg)]
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_6px_18px_rgba(0,0,0,0.22)]
                       transition-all duration-300 hover:brightness-105 hover:-translate-y-0.5
                       focus-visible:outline-2 focus-visible:outline-offset-2
                       focus-visible:outline-[var(--pdp-lib-accent)]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full
                         bg-gradient-to-r from-transparent via-white/25 to-transparent
                         transition-transform duration-700 group-hover/btn:translate-x-full"
            />
            <span className="relative">{t("upcoming.bookLesson")}</span>
            <ArrowRight
              className="relative size-4 transition-transform duration-300
                         group-hover/btn:translate-x-1 motion-reduce:transition-none"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </motion.div>
  );
});
