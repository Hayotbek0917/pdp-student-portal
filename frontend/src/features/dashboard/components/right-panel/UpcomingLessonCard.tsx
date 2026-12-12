import { memo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CalendarClock, CheckCircle2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { UpcomingLesson } from "../../types/dashboard.types";
import asd123 from "../../../../shared/assets/images/asd123.png";
import { useNavigate } from "react-router-dom";

const EASE = [0.22, 1, 0.36, 1] as const;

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
      initial={reduce ? false : { opacity: 0, y: 26, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, ease: EASE }}
      className="group relative overflow-hidden
                 bg-[var(--pdp-card-bg)] text-[var(--pdp-lib-fg)]
                 border border-[var(--pdp-card-border)] rounded-2xl p-4 sm:p-5
                 hover:border-[var(--pdp-card-hover-br)]
                 hover:shadow-[var(--pdp-card-hover-sh)]
                 transition-[border-color,box-shadow] duration-300"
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

      {!reduce && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 size-36 rounded-full blur-2xl bg-[var(--pdp-lib-accent)] opacity-60"
          animate={{ x: [0, -30, 0], y: [0, 28, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
      )}

      <div className="relative z-20">
        <span
          className="inline-flex items-center gap-1.5
                     text-[10px] font-bold uppercase tracking-widest
                     text-[var(--pdp-lib-accent-fg)]
                     bg-[var(--pdp-lib-accent-soft)]
                     px-2 py-1 rounded-full"
        >
          <span className="relative grid place-items-center">
            {!reduce && (
              <motion.span
                aria-hidden="true"
                className="absolute size-3 rounded-full bg-[var(--pdp-lib-accent)]"
                animate={{ scale: [1, 2.2], opacity: [0.45, 0] }}
                transition={{
                  duration: 1.8,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
              />
            )}
            <CheckCircle2 className="relative size-3" aria-hidden="true" />
          </span>
          {t("upcoming.badge")}
        </span>

        <h3
          className="font-heading font-extrabold text-[var(--pdp-lib-fg)]
                     mt-2.5 mb-3 sm:mb-4 leading-tight line-clamp-2
                     text-[16px] sm:text-[18px] lg:text-xl"
        >
          {lesson.title}
        </h3>

        <div className="flex items-center gap-2.5 sm:gap-3 mb-3 sm:mb-4 min-w-0">
          <div className="relative shrink-0 size-12 sm:size-14 grid place-items-center">
            {!reduce && (
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 rounded-full opacity-70"
                style={{
                  background:
                    "conic-gradient(from 0deg, var(--pdp-lib-accent-fg), transparent 55%, var(--pdp-lib-accent-fg))",
                }}
                animate={{ rotate: 360 }}
                transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
              />
            )}
            <div
              className="relative rounded-full overflow-hidden bg-[var(--pdp-bg-elevated)]
                         border-2 border-[var(--pdp-card-bg)] size-10 sm:size-12"
            >
              <img
                src={asd123}
                alt={t("upcoming.teacherAlt", { name: lesson.teacherName })}
                width={40}
                height={40}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="size-full object-cover"
              />
            </div>
          </div>

          <div className="min-w-0">
            <p className="text-[13px] sm:text-sm font-semibold text-[var(--pdp-lib-fg)] leading-tight truncate">
              {lesson.teacherName}
            </p>
            <p className="flex items-center gap-1 text-[11px] sm:text-xs text-[var(--pdp-lib-fg-muted)] truncate mt-0.5">
              <CalendarClock className="size-3 shrink-0" aria-hidden="true" />
              {lesson.dateText}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("/lesson-bron")}
          className="w-full py-2.5 rounded-xl font-semibold transition-colors
         bg-[var(--pdp-btn-light-bg)] text-[var(--pdp-btn-light-fg)] hover:bg-[var(--pdp-btn-light-hover)]
         dark:bg-[var(--pdp-lib-play-bg)] dark:text-[var(--pdp-lib-play-fg)] dark:hover:bg-[var(--pdp-lib-accent-soft)]"
        >
          {t("upcoming.bookLesson")}
        </button>
      </div>
    </motion.div>
  );
});
