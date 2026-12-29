// src/features/parent-dashboard/components/ParentCourseProgress/ParentCourseProgress.tsx
import type { PointerEvent } from "react";
import { MotionConfig, motion, useReducedMotion } from "motion/react";
import { BookOpen, CheckCircle2, Layers, ListChecks } from "lucide-react";
import NumberFlow from "@number-flow/react";

import { useLazyTranslation } from "../../../../shared/config/i18n/useLazyTranslation";

/* ------------------------------------------------------------------ */
/*  MOTION                                                             */
/* ------------------------------------------------------------------ */

const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;

const MUTED = "text-[var(--pdp-stat-fg-muted)]";
const CARD =
  "border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] shadow-[var(--pdp-stat-shadow)]";
const ACCENT =
  "border-[var(--pdp-lib-accent-fg)]/35 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]";

/* ------------------------------------------------------------------ */
/*  MOCK                                                               */
/* ------------------------------------------------------------------ */

const PROGRESS = {
  percent: 82,
  module: "10.2",
  topic: "Next.js Routing",
  lessonsTotal: 12,
  lessonsDone: 9,
};

/* ------------------------------------------------------------------ */
/*  POINTER GLOW                                                       */
/* ------------------------------------------------------------------ */

const trackPointer = (e: PointerEvent<HTMLElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - rect.top}px`);
};

/* ------------------------------------------------------------------ */
/*  PROGRESS RING                                                      */
/* ------------------------------------------------------------------ */

function ProgressRing({
  value,
  reduce,
}: {
  value: number; // 0..1
  reduce: boolean;
}) {
  return (
    <div className="relative grid size-16 shrink-0 place-items-center">
      <svg
        viewBox="0 0 64 64"
        className="absolute inset-0 -rotate-90"
        fill="none"
        strokeWidth="6"
        aria-hidden
      >
        <circle
          cx="32"
          cy="32"
          r="26"
          className="stroke-[var(--pdp-card-border)]"
        />
        <motion.circle
          cx="32"
          cy="32"
          r="26"
          stroke="#00b533"
          strokeLinecap="round"
          initial={{ pathLength: reduce ? value : 0 }}
          animate={{ pathLength: value }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        />
      </svg>
      <span className="text-[12px] font-extrabold tabular-nums text-[var(--foreground)]">
        <NumberFlow value={Math.round(value * 100)} suffix="%" />
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  META CHIP                                                          */
/* ------------------------------------------------------------------ */

function MetaChip({
  icon: Icon,
  label,
  value,
  tone = "muted",
}: {
  icon: typeof BookOpen;
  label: string;
  value: string;
  tone?: "muted" | "accent";
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
        tone === "accent"
          ? ACCENT
          : `border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] ${MUTED}`
      }`}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden />
      <span className="opacity-80">{label}:</span>
      <span
        className={
          tone === "accent"
            ? "text-[var(--pdp-lib-accent-fg)]"
            : "text-[var(--foreground)]"
        }
      >
        {value}
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  COMPONENT                                                          */
/* ------------------------------------------------------------------ */

export default function ParentCourseProgress() {
  const { t } = useLazyTranslation("parentCourseProgress");
  const reduce = useReducedMotion() ?? false;

  const ratio = PROGRESS.percent / 100;

  return (
    <MotionConfig reducedMotion="user">
      <motion.section
        initial={reduce ? false : { opacity: 0, y: 20, filter: "blur(6px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={SPRING}
        whileHover={reduce ? undefined : { y: -3 }}
        onPointerMove={trackPointer}
        className={`${CARD} group relative overflow-hidden rounded-2xl p-5 transition-[border-color,box-shadow] duration-300 hover:border-[#00b533]/45 hover:shadow-[0_18px_40px_-22px_rgba(0,181,51,0.55)] sm:p-6`}
      >
        {/* pointer glow */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(320px_circle_at_var(--x)_var(--y),#00b533,transparent)] opacity-0 transition-opacity duration-300 group-hover:opacity-[0.08]"
        />

        {/* soft halo */}
        {!reduce && (
          <motion.span
            aria-hidden
            className="pointer-events-none absolute -right-20 -top-20 size-56 rounded-full opacity-25 blur-3xl"
            style={{
              background:
                "radial-gradient(closest-side, var(--pdp-lib-accent-fg), transparent)",
            }}
            animate={{ opacity: [0.18, 0.3, 0.18] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          />
        )}

        {/* Header */}
        <div className="relative flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-base font-extrabold tracking-[-0.01em] text-[var(--foreground)] sm:text-lg">
              {t("title")}
            </h2>
            <p className={`mt-1 text-[12px] ${MUTED}`}>{t("subtitle")}</p>
          </div>

          <ProgressRing value={ratio} reduce={reduce} />
        </div>

        {/* Progress bar */}
        <div className="relative mt-5">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--pdp-card-border)]/70">
            <motion.div
              initial={reduce ? false : { width: 0 }}
              animate={{ width: `${PROGRESS.percent}%` }}
              transition={{ ...SPRING, delay: 0.15 }}
              className="relative h-full overflow-hidden rounded-full bg-gradient-to-r from-[#00b533] to-emerald-400 shadow-[0_0_12px_rgba(0,181,51,0.55)]"
            >
              {!reduce && (
                <motion.span
                  aria-hidden
                  animate={{ x: ["-150%", "250%"] }}
                  transition={{
                    duration: 2.2,
                    repeat: Infinity,
                    repeatDelay: 1.6,
                    ease: "easeInOut",
                  }}
                  className="absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                />
              )}
            </motion.div>
          </div>

          <div className="mt-2 flex items-center justify-between text-[11px] font-medium tabular-nums">
            <span className={MUTED}>
              <NumberFlow value={PROGRESS.lessonsDone} /> {t("meta.of")}{" "}
              <NumberFlow value={PROGRESS.lessonsTotal} />{" "}
              {t("meta.lessonUnit")}
            </span>
            <span className="text-[#00b533]">
              <NumberFlow
                value={PROGRESS.percent}
                suffix={t("percentSuffix")}
              />
            </span>
          </div>
        </div>

        {/* Current topic */}
        <div className="relative mt-4 flex items-start gap-2.5">
          <span
            className={`grid size-9 shrink-0 place-items-center rounded-[11px] border ${ACCENT}`}
          >
            <BookOpen className="size-4" aria-hidden />
          </span>
          <div className="min-w-0">
            <p
              className={`text-[11px] font-medium uppercase tracking-wider ${MUTED}`}
            >
              {t("currentTopic")}
            </p>
            <p className="mt-0.5 break-words text-[14px] font-bold text-[var(--foreground)]">
              {PROGRESS.module} — {PROGRESS.topic}
            </p>
          </div>
        </div>

        {/* Meta chips */}
        <div className="relative mt-4 flex flex-wrap gap-2">
          <MetaChip
            icon={Layers}
            label={t("meta.module")}
            value={PROGRESS.module}
            tone="accent"
          />
          <MetaChip
            icon={ListChecks}
            label={t("meta.lessons")}
            value={`${PROGRESS.lessonsDone}/${PROGRESS.lessonsTotal}`}
          />
          <MetaChip
            icon={CheckCircle2}
            label={t("meta.completed")}
            value={`${PROGRESS.percent}%`}
          />
        </div>
      </motion.section>
    </MotionConfig>
  );
}
