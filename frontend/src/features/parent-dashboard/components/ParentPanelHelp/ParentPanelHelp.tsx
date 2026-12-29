// src/features/parent-dashboard/components/ParentPanelHelp/ParentPanelHelp.tsx
import type { PointerEvent } from "react";
import {
  MotionConfig,
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react";
import { ExternalLink, Play, Video } from "lucide-react";

import { useLazyTranslation } from "../../../../shared/config/i18n/useLazyTranslation";

/* ------------------------------------------------------------------ */
/*  MOTION                                                             */
/* ------------------------------------------------------------------ */

const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;

const MUTED = "text-[var(--pdp-stat-fg-muted)]";
const CARD =
  "border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] shadow-[var(--pdp-stat-shadow)]";
const FOCUS =
  "pdp-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)]";
const ACCENT =
  "border-[var(--pdp-lib-accent-fg)]/35 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]";

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 20, scale: 0.985, filter: "blur(6px)" },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: SPRING,
  },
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
/*  WIREFRAME                                                          */
/* ------------------------------------------------------------------ */

function Wireframe({ reduce }: { reduce: boolean }) {
  return (
    <div className="flex h-full w-full">
      {/* sidebar */}
      <div className="hidden w-16 flex-col gap-2 border-r border-[var(--pdp-card-border)]/60 p-3 sm:flex">
        {[8, 10, 8, 9].map((w, i) => (
          <motion.div
            key={i}
            initial={reduce ? false : { opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ ...SPRING, delay: 0.15 + i * 0.05 }}
            className={`h-2 rounded-full ${
              i === 1 ? "bg-[#00b533]/50" : "bg-[var(--pdp-stat-fg-muted)]/20"
            }`}
            style={{ width: `${w * 4}px` }}
          />
        ))}
      </div>

      {/* main */}
      <div className="flex-1 p-4">
        {/* top bar */}
        <div className="flex items-center gap-3">
          <motion.div
            className="size-2 rounded-full bg-[#00b533]/70"
            animate={
              reduce
                ? undefined
                : { scale: [1, 1.35, 1], opacity: [0.7, 1, 0.7] }
            }
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
          <div className="h-2 w-28 rounded-full bg-[var(--pdp-stat-fg-muted)]/20" />
          <div className="ml-auto h-2 w-16 rounded-full bg-[var(--pdp-stat-fg-muted)]/15" />
        </div>

        {/* 4 cards */}
        <motion.div
          variants={stagger}
          initial={reduce ? false : "hidden"}
          animate="show"
          className="mt-4 grid grid-cols-4 gap-2"
        >
          {[0, 1, 2, 3].map((i) => (
            <motion.div
              key={i}
              variants={rise}
              className="h-10 rounded-md border border-[var(--pdp-card-border)]/70 bg-[var(--pdp-stat-bg)]"
            >
              <div className="ml-1.5 mt-1.5 h-1.5 w-5 rounded-full bg-[#00b533]/50" />
              <div className="ml-1.5 mt-1 h-1.5 w-8 rounded-full bg-[var(--pdp-stat-fg-muted)]/20" />
            </motion.div>
          ))}
        </motion.div>

        {/* content rows */}
        <motion.div
          variants={stagger}
          initial={reduce ? false : "hidden"}
          animate="show"
          className="mt-4 space-y-2.5"
        >
          {[50, 75, 66].map((w, i) => (
            <motion.div
              key={i}
              variants={rise}
              className={`h-2 rounded-full ${
                i === 0
                  ? "bg-[var(--pdp-stat-fg-muted)]/20"
                  : "bg-[var(--pdp-stat-fg-muted)]/10"
              }`}
              style={{ width: `${w}%` }}
            />
          ))}
        </motion.div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  COMPONENT                                                          */
/* ------------------------------------------------------------------ */

export default function ParentPanelHelp() {
  const { t } = useLazyTranslation("parentHelp");
  const reduce = useReducedMotion() ?? false;

  return (
    <MotionConfig reducedMotion="user">
      <motion.section
        initial={reduce ? false : { opacity: 0, y: 20, filter: "blur(6px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={SPRING}
        onPointerMove={trackPointer}
        className={`${CARD} group relative flex h-full flex-col overflow-hidden rounded-2xl p-5 transition-[border-color,box-shadow] duration-300 hover:border-[#00b533]/45 hover:shadow-[0_18px_40px_-22px_rgba(0,181,51,0.55)] sm:p-6`}
      >
        {/* pointer glow */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(320px_circle_at_var(--x)_var(--y),#00b533,transparent)] opacity-0 transition-opacity duration-300 group-hover:opacity-[0.08]"
        />

        {/* Header */}
        <div className="relative flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-base font-extrabold tracking-[-0.01em] text-[var(--foreground)] sm:text-lg">
              {t("title")}
            </h2>
            <p className={`mt-1 text-sm ${MUTED}`}>{t("subtitle")}</p>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${ACCENT}`}
          >
            <Video className="size-3.5" aria-hidden />
            {t("duration")}
          </span>
        </div>

        {/* Video mock */}
        <div
          className="relative mt-5 min-h-[240px] flex-1 overflow-hidden rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)]"
          aria-label={t("videoLabel")}
          role="img"
        >
          {/* wireframe */}
          <div className="size-full">
            <Wireframe reduce={reduce} />
          </div>

          {/* shimmer sweep */}
          {!reduce && (
            <motion.span
              aria-hidden
              animate={{ x: ["-150%", "250%"] }}
              transition={{
                duration: 3.5,
                repeat: Infinity,
                repeatDelay: 2.5,
                ease: "easeInOut",
              }}
              className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/8 to-transparent"
            />
          )}

          {/* Overlay play button */}
          <div className="absolute inset-0 flex items-center justify-center bg-black/20">
            <div className="relative">
              {/* pulse ring */}
              {!reduce && (
                <motion.span
                  aria-hidden
                  animate={{ scale: [1, 1.45], opacity: [0.7, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity }}
                  className="absolute inset-0 rounded-full border-2 border-[#00b533]"
                />
              )}
              <motion.button
                type="button"
                aria-label={t("playAria")}
                whileHover={reduce ? undefined : { scale: 1.06 }}
                whileTap={reduce ? undefined : { scale: 0.94 }}
                transition={SPRING}
                className={`${FOCUS} relative grid size-16 cursor-pointer place-items-center rounded-full bg-[#00b533] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_10px_30px_-10px_rgba(0,181,51,0.75)]`}
              >
                <Play className="ml-0.5 size-7 fill-current" aria-hidden />
              </motion.button>
            </div>
          </div>

          {/* Duration badge */}
          <span className="absolute bottom-3 right-3 rounded-md border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)]/90 px-2 py-0.5 text-[11px] font-medium tabular-nums text-[var(--foreground)] backdrop-blur-sm">
            {t("duration")}
          </span>
        </div>

        {/* Footer meta */}
        <motion.div
          variants={stagger}
          initial={reduce ? false : "hidden"}
          animate="show"
          className="relative mt-4 flex flex-wrap items-center gap-2"
        >
          <motion.span
            variants={rise}
            className={`inline-flex items-center gap-1.5 rounded-full border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] px-2.5 py-1 text-[11px] font-semibold ${MUTED}`}
          >
            {t("videoBadge")}
          </motion.span>

          <motion.button
            type="button"
            variants={rise}
            whileHover={reduce ? undefined : { y: -2 }}
            whileTap={reduce ? undefined : { scale: 0.97 }}
            transition={SPRING}
            className={`${FOCUS} ml-auto inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#00b533] px-3.5 py-2 text-[12px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_8px_22px_-8px_rgba(0,181,51,0.7)]`}
          >
            {t("actions.watch")}
            <ExternalLink className="size-3.5" aria-hidden />
          </motion.button>
        </motion.div>
      </motion.section>
    </MotionConfig>
  );
}
