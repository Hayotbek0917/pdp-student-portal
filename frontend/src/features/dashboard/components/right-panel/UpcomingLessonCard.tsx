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
      initial={reduce ? false : { opacity: 0, y: 22, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, ease: EASE }}
      className="group relative overflow-hidden
                 rounded-[28px] p-4 sm:p-5
                 bg-[var(--pdp-card-bg)] text-[var(--pdp-lib-fg)]
                 border border-[var(--pdp-card-border)]
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 hover:border-[var(--pdp-card-hover-br)]
                 hover:shadow-[var(--pdp-card-hover-sh)]
                 transition-[border-color,box-shadow,transform] duration-300
                 /* macOS-window inner highlight + top hairline */
                 before:pointer-events-none before:absolute before:inset-0
                 before:rounded-[inherit]
                 before:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                 after:pointer-events-none after:absolute after:inset-x-5 after:top-0
                 after:h-px after:bg-gradient-to-r after:from-transparent
                 after:via-white/25 after:to-transparent"
    >
      {/* ✨ Hover shine sweep — softer Apple-style */}
      {!reduce && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                     -translate-x-full group-hover:translate-x-[340%]
                     transition-transform duration-[900ms] ease-out
                     bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                     z-10"
        />
      )}

      {/* Diffuse ambient glow — larger, softer blur */}
      {!reduce && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-16 size-44 rounded-full
                     blur-[56px] bg-[var(--pdp-lib-accent)] opacity-55"
          animate={{ x: [0, -28, 0], y: [0, 26, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
      )}

      {/* Subtle vignette for glass depth */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] z-10
                   bg-[radial-gradient(120%_120%_at_50%_0%,transparent_55%,rgba(0,0,0,0.22)_100%)]
                   opacity-70"
      />

      <div className="relative z-20">
        {/* Apple-style capsule badge */}
        <span
          className="inline-flex items-center gap-1.5
                     text-[10px] font-semibold uppercase tracking-[0.14em]
                     text-[var(--pdp-lib-accent-fg)]
                     bg-[var(--pdp-lib-accent-soft)]
                     px-3 py-1.5 rounded-full
                     backdrop-blur-xl
                     border border-white/10 dark:border-white/15
                     shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_1px_2px_rgba(0,0,0,0.10)]"
        >
          <span className="relative grid place-items-center">
            {!reduce && (
              <motion.span
                aria-hidden="true"
                className="absolute size-3 rounded-full bg-[var(--pdp-lib-accent)]"
                animate={{ scale: [1, 2.2], opacity: [0.45, 0] }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
              />
            )}
            <CheckCircle2 className="relative size-3" aria-hidden="true" />
          </span>
          {t("upcoming.badge")}
        </span>

        {/* SF Pro–ish tight heading */}
        <h3
          className="font-heading font-bold text-[var(--pdp-lib-fg)]
                     mt-3 mb-3.5 sm:mb-4 leading-[1.1] line-clamp-2
                     text-[16px] sm:text-[18px] lg:text-xl
                     tracking-[-0.02em]"
        >
          {lesson.title}
        </h3>

        {/* Teacher row */}
        <div className="flex items-center gap-3 mb-3.5 sm:mb-4 min-w-0">
          <div className="relative shrink-0 size-12 sm:size-14 grid place-items-center">
            {!reduce && (
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 rounded-full opacity-70
                           blur-[2px]"
                style={{
                  background:
                    "conic-gradient(from 0deg, var(--pdp-lib-accent-fg), transparent 55%, var(--pdp-lib-accent-fg))",
                }}
                animate={{ rotate: 360 }}
                transition={{ duration: 7, repeat: Infinity, ease: "linear" }}
              />
            )}
            <div
              className="relative rounded-full overflow-hidden bg-[var(--pdp-bg-elevated)]
                         border-2 border-[var(--pdp-card-bg)] size-10 sm:size-12
                         shadow-[0_2px_8px_rgba(0,0,0,0.18),inset_0_1px_0_rgba(255,255,255,0.25)]"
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
            <p className="text-[13px] sm:text-sm font-semibold text-[var(--pdp-lib-fg)] leading-tight truncate tracking-[-0.01em]">
              {lesson.teacherName}
            </p>
            <p className="flex items-center gap-1.5 text-[11px] sm:text-xs text-[var(--pdp-lib-fg-muted)] truncate mt-1 tracking-tight">
              <CalendarClock className="size-3 shrink-0" aria-hidden="true" />
              {lesson.dateText}
            </p>
          </div>
        </div>

        {/* Apple-style filled capsule button */}
        <motion.button
          type="button"
          onClick={() => navigate("/lesson-bron")}
          whileHover={reduce ? undefined : { scale: 1.02, y: -1 }}
          whileTap={reduce ? undefined : { scale: 0.97 }}
          transition={{ type: "spring", stiffness: 400, damping: 26 }}
          className="relative overflow-hidden w-full py-2.5 sm:py-3 rounded-2xl
                     font-semibold text-[13px] sm:text-sm tracking-tight
                     transition-colors
                     bg-[var(--pdp-btn-light-bg)] text-[var(--pdp-btn-light-fg)]
                     hover:bg-[var(--pdp-btn-light-hover)]
                     dark:bg-[var(--pdp-lib-play-bg)] dark:text-[var(--pdp-lib-play-fg)]
                     dark:hover:bg-[var(--pdp-lib-accent-soft)]
                     shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(0,0,0,0.14)]
                     focus-visible:outline-2 focus-visible:outline-offset-2
                     focus-visible:outline-[var(--pdp-lib-accent)]
                     group/btn"
        >
          {/* Glass shine sweep on hover */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                       bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                       -translate-x-full group-hover/btn:translate-x-[340%]
                       transition-transform duration-700 ease-out z-10"
          />
          <span className="relative z-20">{t("upcoming.bookLesson")}</span>
        </motion.button>
      </div>
    </motion.div>
  );
});
