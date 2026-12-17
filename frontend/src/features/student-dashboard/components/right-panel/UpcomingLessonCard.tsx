import { memo, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { UpcomingLesson } from "../../types/dashboard.types";
import asd123 from "../../../../shared/assets/images/asd123.png";

function ScheduleRow({
  index,
  reduce,
  children,
}: {
  index: number;
  reduce: boolean;
  children: ReactNode;
}) {
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 26,
        delay: 0.15 + index * 0.1,
      }}
      className="flex items-center gap-3 px-4 py-3"
    >
      {children}
    </motion.div>
  );
}

const IconTile = ({ children }: { children: ReactNode }) => (
  <span
    className="flex size-9 shrink-0 items-center justify-center rounded-lg border
               border-[var(--pdp-card-border)] bg-[var(--pdp-lib-accent-soft)]
               text-[var(--pdp-lib-accent-fg)]"
  >
    {children}
  </span>
);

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
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl p-5
                 border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)]
                 text-[var(--pdp-lib-fg)] transition-shadow duration-300 hover:shadow-lg"
    >
      {/* Точечная сетка (blueprint), затухает вниз */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70
                   bg-[radial-gradient(var(--pdp-card-border)_1px,transparent_1px)]
                   [background-size:16px_16px]
                   [mask-image:linear-gradient(to_bottom,black,transparent_55%)]"
      />
      {/* Мягкое свечение сверху */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-32
                   bg-gradient-to-b from-[var(--pdp-lib-accent-soft)] to-transparent"
      />

      <div className="relative">
        <span
          className="inline-flex items-center gap-2 rounded-full border border-[var(--pdp-card-border)]
                     px-3 py-1.5 text-xs font-semibold bg-[var(--pdp-lib-accent-soft)]
                     text-[var(--pdp-lib-accent-fg)]"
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
        <h3 className="mt-4 line-clamp-2 break-words font-heading text-xl font-bold leading-tight">
          {lesson.title}
        </h3>
      </div>

      <div className="relative border-t border-dashed border-[var(--pdp-card-border)] pt-4">
        <div className="mb-4 flex min-w-0 items-center gap-3">
          <img
            src={asd123}
            alt={t("upcoming.teacherAlt", { name: lesson.teacherName })}
            width={44}
            height={44}
            className="size-11 shrink-0 rounded-full object-cover
                       ring-2 ring-[var(--pdp-lib-accent)] ring-offset-2 ring-offset-[var(--pdp-card-bg)]"
          />
          <p className="truncate text-sm font-semibold">{lesson.teacherName}</p>
        </div>

        <motion.button
          type="button"
          onClick={() => navigate("/lesson-book")}
          whileTap={reduce ? undefined : { scale: 0.98 }}
          className="group/btn flex w-full cursor-pointer items-center justify-center gap-2
                     rounded-xl bg-[var(--primary)] py-3 text-sm font-semibold
                     text-[var(--primary-foreground)]
                     transition-[filter] hover:brightness-110
                     focus-visible:outline-2 focus-visible:outline-offset-2
                     focus-visible:outline-[var(--pdp-lib-accent)]"
        >
          {t("upcoming.bookLesson")}
          <ArrowRight
            className="size-4 transition-transform duration-200 group-hover/btn:translate-x-1
                       motion-reduce:transition-none"
            aria-hidden="true"
          />
        </motion.button>
      </div>
    </motion.div>
  );
});
