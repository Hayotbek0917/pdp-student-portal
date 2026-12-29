// src/features/parent-dashboard/components/ParentWelcomerHeader/ParentWelcomer.tsx
import type { PointerEvent } from "react";
import {
  MotionConfig,
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react";
import { ArrowRight, Clock, GraduationCap, User } from "lucide-react";

import { useLazyTranslation } from "../../../../shared/config/i18n/useLazyTranslation";

/* ------------------------------------------------------------------ */
/*  MOTION                                                             */
/* ------------------------------------------------------------------ */

const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;

const MUTED = "text-[var(--pdp-stat-fg-muted)]";
const ACCENT =
  "border-[var(--pdp-lib-accent-fg)]/35 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]";

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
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
/*  COMPONENT                                                          */
/* ------------------------------------------------------------------ */

export default function ParentWelcomer() {
  const { t } = useLazyTranslation("parentWelcome");
  const reduce = useReducedMotion() ?? false;

  return (
    <MotionConfig reducedMotion="user">
      <motion.section
        initial={reduce ? false : { opacity: 0, y: 20, filter: "blur(6px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={SPRING}
        onPointerMove={trackPointer}
        className="group relative overflow-hidden rounded-2xl border border-[#00b533]/30 bg-gradient-to-r from-[#04120b] via-[#061a10] to-[#04140d] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_18px_40px_-24px_rgba(0,181,51,0.6)] transition-[border-color,box-shadow] duration-300 hover:border-[#00b533]/55 sm:p-6"
      >
        {/* pointer glow */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(360px_circle_at_var(--x)_var(--y),#00b533,transparent)] opacity-0 transition-opacity duration-300 group-hover:opacity-[0.12]"
        />

        {/* floating green glow */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full bg-[#00b533]/12 blur-3xl"
          animate={
            reduce
              ? undefined
              : { x: [0, 24, 0], y: [0, 18, 0], opacity: [0.5, 0.85, 0.5] }
          }
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          {/* Left */}
          <motion.div
            variants={stagger}
            initial={reduce ? false : "hidden"}
            animate="show"
            className="flex min-w-0 items-center gap-4 sm:gap-5"
          >
            {/* Avatar with pulse ring */}
            <motion.div variants={rise} className="relative shrink-0">
              {!reduce && (
                <motion.span
                  aria-hidden
                  animate={{ scale: [1, 1.45], opacity: [0.7, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity }}
                  className="absolute inset-0 rounded-2xl border-2 border-[#00b533]"
                />
              )}
              <span className="relative grid size-16 place-items-center rounded-2xl border-2 border-[#00b533]/80 bg-[#04130b] text-xl font-extrabold tracking-wide text-[#00b533] shadow-[0_0_0_4px_rgba(0,181,51,0.06)]">
                {t("student.initials")}
              </span>
            </motion.div>

            <div className="min-w-0">
              <motion.span
                variants={rise}
                className={`inline-flex max-w-full items-center gap-1.5 truncate rounded-full border px-3 py-1 text-[11px] font-semibold sm:text-xs ${ACCENT}`}
              >
                <GraduationCap className="size-3.5 shrink-0" aria-hidden />
                <span className="truncate">
                  {t("group.label")} {t("group.separator")}{" "}
                  {t("group.direction")} {t("group.separator")}{" "}
                  {t("group.stack")}
                </span>
              </motion.span>

              <motion.h1
                variants={rise}
                className="mt-2 truncate text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
              >
                {t("student.name")}
              </motion.h1>

              <motion.p
                variants={rise}
                className="mt-1 flex items-center gap-1.5 text-sm text-white/60"
              >
                <User className="size-3.5 shrink-0" aria-hidden />
                <span>
                  {t("mentor.label")}:{" "}
                  <span className="font-semibold text-white/90">
                    {t("mentor.name")}
                  </span>
                </span>
              </motion.p>
            </div>
          </motion.div>

          {/* Right: next lesson */}
          <motion.div
            variants={rise}
            whileHover={reduce ? undefined : { y: -3 }}
            transition={SPRING}
            className="relative w-full max-w-[340px] shrink-0 overflow-hidden rounded-xl border border-white/10 bg-black/30 p-4 backdrop-blur-sm transition-colors hover:border-[#00b533]/50"
          >
            <div className="flex items-start justify-between">
              <span className="text-xs font-medium text-white/60">
                {t("nextLesson.label")}
              </span>
              <motion.span
                aria-hidden
                className="text-white/40"
                whileHover={reduce ? undefined : { x: 3 }}
                transition={SPRING}
              >
                <ArrowRight className="size-4" />
              </motion.span>
            </div>

            <p className="mt-1.5 text-base font-bold text-white">
              {t("nextLesson.topic")}
            </p>

            <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#00b533]">
              <Clock className="size-3.5" aria-hidden />
              <span className="tabular-nums">{t("nextLesson.schedule")}</span>
            </div>

            {/* shimmer on hover */}
            {!reduce && (
              <motion.span
                aria-hidden
                initial={{ x: "-150%" }}
                whileHover={{ x: "250%" }}
                transition={{ duration: 0.9, ease: "easeOut" }}
                className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/10 to-transparent"
              />
            )}
          </motion.div>
        </div>
      </motion.section>
    </MotionConfig>
  );
}
