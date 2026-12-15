import { useEffect, useRef, type PointerEvent } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { Sparkles, Clock, ArrowRight, Target } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ActiveHomework } from "../types/dashboard.types";
import { Link } from "react-router-dom";

const EASE = [0.22, 1, 0.36, 1] as const;

export function ActiveHomeworkCard({ homework }: { homework: ActiveHomework }) {
  const { t } = useTranslation("dashboard");
  const reduce = useReducedMotion() ?? false;
  const progress = Math.min(Math.max(homework.progress, 0), 100);
  const percentRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!percentRef.current) return;
    if (reduce) {
      percentRef.current.textContent = `${progress}%`;
      return;
    }
    const duration = 1200;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      if (percentRef.current) {
        percentRef.current.textContent = `${Math.round(progress * eased)}%`;
      }
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [progress, reduce]);

  const mx = useMotionValue(-300);
  const my = useMotionValue(-300);
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, { stiffness: 260, damping: 24, mass: 0.6 });
  const rotateY = useSpring(tiltY, { stiffness: 260, damping: 24, mass: 0.6 });

  // Apple-style soft specular highlight (broader, softer than before)
  const spotlight = useMotionTemplate`radial-gradient(340px circle at ${mx}px ${my}px, rgb(255 255 255 / 0.22), rgb(255 255 255 / 0.06) 42%, transparent 72%)`;

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    mx.set(x);
    my.set(y);
    tiltY.set((x / r.width - 0.5) * 4);
    tiltX.set(-(y / r.height - 0.5) * 4);
  };
  const handleLeave = () => {
    mx.set(-300);
    my.set(-300);
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <Link to="/lessons" className="block h-full">
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: EASE }}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        className="relative group rounded-[28px] overflow-hidden
                   p-5 sm:p-6 lg:p-7
                   flex flex-col justify-between h-full
                   min-h-[260px] sm:min-h-[300px]
                   text-[var(--pdp-hw-fg)]
                   shadow-[var(--pdp-hw-shadow)]
                   /* macOS-style hairline + inner highlight */
                   border border-emerald-900/80 dark:border-white/10
                   ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                   /* soft elevation like a macOS window */
                   before:pointer-events-none before:absolute before:inset-0
                   before:rounded-[inherit] before:shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]
                   after:pointer-events-none after:absolute after:inset-x-4 after:top-0
                   after:h-px after:bg-gradient-to-r after:from-transparent
                   after:via-white/30 after:to-transparent"
        style={{
          backgroundImage:
            "linear-gradient(145deg, var(--pdp-hw-bg-from) 0%, var(--pdp-hw-bg-to) 100%)",
          rotateX,
          rotateY,
          transformPerspective: 1200,
          transformStyle: "preserve-3d",
        }}
      >
        {/* Ambient glows — softer, more diffuse (Apple-like depth) */}
        {!reduce && (
          <>
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-16 size-64 rounded-full
                         bg-[var(--pdp-hw-glow)] blur-[64px] opacity-55"
              animate={{ x: [0, -36, 0], y: [0, 26, 0] }}
              transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-16 size-72 rounded-full
                         bg-[var(--pdp-hw-glow)] blur-[72px] opacity-45"
              animate={{ x: [0, 44, 0], y: [0, -22, 0] }}
              transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
            />
          </>
        )}

        {/* Specular spotlight (pointer-following) */}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10
                     opacity-0 group-hover:opacity-100
                     transition-opacity duration-500 ease-out
                     mix-blend-soft-light"
          style={{ background: spotlight }}
        />

        {/* Noise/vignette for glass feel */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 rounded-[inherit]
                     bg-[radial-gradient(120%_120%_at_50%_0%,transparent_55%,rgba(0,0,0,0.28)_100%)]
                     opacity-70"
        />

        {/* HEADER */}
        <div className="relative z-20 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-3.5">
            {/* Apple-style capsule badge */}
            <span
              className="inline-flex items-center gap-1.5
                         text-[10px] font-semibold uppercase tracking-[0.14em]
                         px-3 py-1.5 rounded-full
                         backdrop-blur-xl
                         bg-[var(--pdp-hw-badge-bg)]
                         text-[var(--pdp-hw-badge-fg)]
                         border border-[var(--pdp-hw-badge-border)]
                         dark:bg-white/10 dark:text-[var(--pdp-hw-fg)] dark:border-white/15
                         shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_1px_2px_rgba(0,0,0,0.12)]"
            >
              <motion.span
                aria-hidden="true"
                className="inline-grid"
                animate={
                  reduce
                    ? undefined
                    : { rotate: [0, 18, -12, 0], scale: [1, 1.18, 1] }
                }
                transition={{
                  duration: 2.8,
                  repeat: Infinity,
                  repeatDelay: 1.6,
                  ease: "easeInOut",
                }}
              >
                <Sparkles className="size-3 text-[var(--pdp-hw-badge-fg)] dark:text-[var(--pdp-hw-accent)]" />
              </motion.span>
              {t("homework.badge")}
            </span>

            <span
              className="hidden sm:inline-flex items-center gap-1.5
                         text-[11px] font-medium tracking-tight
                         text-[var(--pdp-hw-fg-muted)]"
            >
              <Clock className="size-3.5" aria-hidden />
              {homework.deadlineText}
            </span>
          </div>

          {/* SF Pro–ish tight heading */}
          <h3
            className="font-heading font-bold leading-[1.08] line-clamp-2
                       text-[22px] sm:text-[26px] lg:text-[30px]
                       text-[var(--pdp-hw-fg)]
                       tracking-[-0.02em]"
          >
            {homework.title}
          </h3>

          <p className="sm:hidden mt-2 text-[12px] text-[var(--pdp-hw-fg-muted)] inline-flex items-center gap-1.5">
            <Clock className="size-3" aria-hidden />
            {homework.deadlineText}
          </p>
        </div>

        {/* BODY */}
        <div className="relative z-20 mt-5 sm:mt-6 min-w-0">
          <div className="flex items-end justify-between gap-3 mb-3.5">
            <div className="flex items-baseline gap-2.5">
              {/* Big numeral — Apple Health/Fitness style */}
              <span
                ref={percentRef}
                className="tabular-nums font-bold leading-none
                           text-[42px] sm:text-[48px] lg:text-[54px]
                           text-[var(--pdp-hw-fg)]
                           tracking-[-0.03em]"
                style={{
                  textShadow:
                    "0 1px 0 rgba(255,255,255,0.12), 0 6px 18px rgba(0,0,0,0.18)",
                }}
              >
                0%
              </span>
              <span
                aria-hidden
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full
                           text-[10px] font-semibold uppercase tracking-[0.12em]
                           bg-[var(--pdp-hw-accent)]/15 text-[var(--pdp-hw-accent)]
                           border border-[var(--pdp-hw-accent)]/30
                           backdrop-blur-md"
              >
                <Target className="size-2.5" />
                {t("homework.progressLabel", { defaultValue: "Прогресс" })}
              </span>
            </div>
          </div>

          {/* Progress bar — iOS-style thick capsule with inner glow */}
          <div
            className="relative w-full h-3 sm:h-3.5 mb-6 rounded-full overflow-hidden
                       bg-[var(--pdp-hw-track)]
                       shadow-[inset_0_1px_2px_rgba(0,0,0,0.25),inset_0_-1px_0_rgba(255,255,255,0.08)]"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            aria-label={t("homework.progressAria", { progress })}
          >
            <motion.div
              className="relative h-full w-full rounded-full overflow-hidden
                         bg-[var(--pdp-hw-accent)]
                         shadow-[0_0_12px_var(--pdp-hw-accent),inset_0_1px_0_rgba(255,255,255,0.35)]"
              style={{ transformOrigin: "left center" }}
              initial={reduce ? false : { scaleX: 0 }}
              animate={{ scaleX: progress / 100 }}
              transition={{ duration: 1.1, ease: EASE, delay: 0.2 }}
            >
              {!reduce && (
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-y-0 w-1/3
                             bg-gradient-to-r from-transparent via-white/60 to-transparent"
                  initial={{ x: "-120%" }}
                  animate={{ x: "380%" }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    repeatDelay: 1.4,
                    ease: "easeInOut",
                    delay: 1.2,
                  }}
                />
              )}
              {/* End cap */}
              <span
                aria-hidden
                className="absolute right-0 top-1/2 -translate-y-1/2 size-2 rounded-full
                           bg-white/90 shadow-[0_0_10px_rgba(255,255,255,0.8)]"
              />
            </motion.div>
          </div>

          {/* CTA */}
          <div className="flex items-center justify-between gap-3">
            <div className="relative inline-block">
              {!reduce && (
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-2xl bg-[var(--pdp-hw-coin)]"
                  animate={{ scale: [1, 1.12], opacity: [0.4, 0] }}
                  transition={{
                    duration: 2.4,
                    repeat: Infinity,
                    ease: "easeOut",
                  }}
                />
              )}
              <motion.button
                type="button"
                whileHover={reduce ? undefined : { scale: 1.03, y: -1 }}
                whileTap={reduce ? undefined : { scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 26 }}
                className="relative overflow-hidden inline-flex items-center justify-center gap-2 group/btn
                           px-6 py-3 sm:px-7 sm:py-3.5 rounded-2xl
                           bg-[var(--pdp-hw-coin)] text-[var(--pdp-hw-coin-fg)] font-semibold
                           text-[13px] sm:text-sm tracking-tight
                           shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_4px_14px_rgba(0,0,0,0.18)]
                           transition-[filter] duration-200
                           hover:brightness-105 active:brightness-95
                           cursor-pointer
                           focus-visible:outline-2 focus-visible:outline-offset-2
                           focus-visible:outline-[var(--pdp-hw-accent)]"
              >
                {/* Glass shine sweep */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                             bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                             -translate-x-full group-hover/btn:translate-x-[340%]
                             transition-transform duration-700 ease-out
                             z-10"
                />
                <span className="relative z-20">{t("homework.continue")}</span>
                <ArrowRight
                  className="relative z-20 size-4 transition-transform duration-300 group-hover/btn:translate-x-0.5"
                  aria-hidden
                />
              </motion.button>
            </div>

            {/* Fraction hint */}
            <span
              aria-hidden
              className="hidden sm:inline-flex items-center gap-1.5 text-[12px] font-medium
                         text-[var(--pdp-hw-fg-muted)] tabular-nums tracking-tight"
            >
              {progress}% / 100%
            </span>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
