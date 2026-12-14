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
  const rotateX = useSpring(tiltX, { stiffness: 220, damping: 20 });
  const rotateY = useSpring(tiltY, { stiffness: 220, damping: 20 });
  const spotlight = useMotionTemplate`radial-gradient(260px circle at ${mx}px ${my}px, rgb(255 255 255 / 0.18), transparent 70%)`;

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    mx.set(x);
    my.set(y);
    tiltY.set((x / r.width - 0.5) * 5);
    tiltX.set(-(y / r.height - 0.5) * 5);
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
        initial={reduce ? false : { opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: EASE }}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        className="relative group rounded-3xl overflow-hidden p-5 sm:p-6 lg:p-8
                   flex flex-col justify-between h-full min-h-[260px] sm:min-h-[300px]
                   text-[var(--pdp-hw-fg)] shadow-[var(--pdp-hw-shadow)]
                   border border-emerald-900 dark:border-white/5"
        style={{
          backgroundImage:
            "linear-gradient(135deg, var(--pdp-hw-bg-from) 0%, var(--pdp-hw-bg-to) 100%)",
          rotateX,
          rotateY,
          transformPerspective: 900,
        }}
      >
        {/* Ambient glows */}
        {!reduce && (
          <>
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-10 size-52 rounded-full bg-[var(--pdp-hw-glow)] blur-3xl opacity-60"
              animate={{ x: [0, -40, 0], y: [0, 30, 0] }}
              transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -left-10 size-56 rounded-full bg-[var(--pdp-hw-glow)] blur-3xl opacity-50"
              animate={{ x: [0, 50, 0], y: [0, -25, 0] }}
              transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
            />
          </>
        )}

        {/* Decorative grid */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.06] z-[1]
                     [background-image:linear-gradient(var(--pdp-hw-fg)_1px,transparent_1px),linear-gradient(90deg,var(--pdp-hw-fg)_1px,transparent_1px)]
                     [background-size:28px_28px]
                     [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]"
        />

        {/* Spotlight */}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
          style={{ background: spotlight }}
        />

        {/* HEADER */}
        <div className="relative z-20 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span
              className="inline-flex items-center gap-1.5
                         text-[10px] font-bold uppercase tracking-widest
                         px-2.5 py-1 rounded-full backdrop-blur-sm
                         bg-[var(--pdp-hw-badge-bg)] text-[var(--pdp-hw-badge-fg)]
                         border border-[var(--pdp-hw-badge-border)]
                         dark:bg-white/10 dark:text-[var(--pdp-hw-fg)] dark:border-white/10"
            >
              <motion.span
                aria-hidden="true"
                className="inline-grid"
                animate={
                  reduce
                    ? undefined
                    : { rotate: [0, 18, -12, 0], scale: [1, 1.2, 1] }
                }
                transition={{
                  duration: 2.6,
                  repeat: Infinity,
                  repeatDelay: 1.4,
                  ease: "easeInOut",
                }}
              >
                <Sparkles className="size-3 text-[var(--pdp-hw-badge-fg)] dark:text-[var(--pdp-hw-accent)]" />
              </motion.span>
              {t("homework.badge")}
            </span>

            <span
              className="hidden sm:inline-flex items-center gap-1
                         text-[10px] font-semibold uppercase tracking-wider
                         text-[var(--pdp-hw-fg-muted)]"
            >
              <Clock className="size-3" aria-hidden />
              {homework.deadlineText}
            </span>
          </div>

          <h3
            className="font-heading font-extrabold leading-tight line-clamp-2
                       text-[22px] sm:text-[26px] lg:text-[30px]
                       text-[var(--pdp-hw-fg)] tracking-tight"
          >
            {homework.title}
          </h3>

          <p className="sm:hidden mt-1.5 text-[11px] text-[var(--pdp-hw-fg-muted)] inline-flex items-center gap-1">
            <Clock className="size-3" aria-hidden />
            {homework.deadlineText}
          </p>
        </div>

        {/* BODY */}
        <div className="relative z-20 mt-5 sm:mt-6 min-w-0">
          <div className="flex items-end justify-between gap-3 mb-3">
            <div className="flex items-baseline gap-2">
              <span
                ref={percentRef}
                className="tabular-nums font-extrabold leading-none
                           text-[40px] sm:text-[46px] lg:text-[52px]
                           text-[var(--pdp-hw-fg)]"
              >
                0%
              </span>
              <span
                aria-hidden
                className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full
                           text-[10px] font-bold uppercase tracking-wider
                           bg-[var(--pdp-hw-accent)]/15 text-[var(--pdp-hw-accent)]
                           border border-[var(--pdp-hw-accent)]/25"
              >
                <Target className="size-2.5" />
                {t("homework.progressLabel", { defaultValue: "Прогресс" })}
              </span>
            </div>
          </div>

          {/* Progress bar */}
          <div
            className="relative w-full h-2.5 sm:h-3 mb-5 rounded-full overflow-hidden bg-[var(--pdp-hw-track)]"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            aria-label={t("homework.progressAria", { progress })}
          >
            <motion.div
              className="relative h-full w-full rounded-full overflow-hidden bg-[var(--pdp-hw-accent)]"
              style={{ transformOrigin: "left center" }}
              initial={reduce ? false : { scaleX: 0 }}
              animate={{ scaleX: progress / 100 }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
            >
              {!reduce && (
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/50 to-transparent"
                  initial={{ x: "-120%" }}
                  animate={{ x: "380%" }}
                  transition={{
                    duration: 1.8,
                    repeat: Infinity,
                    repeatDelay: 1.2,
                    ease: "easeInOut",
                    delay: 1.2,
                  }}
                />
              )}
              {/* tiny end cap */}
              <span
                aria-hidden
                className="absolute right-0 top-1/2 -translate-y-1/2 size-1.5 rounded-full bg-white/80 shadow-[0_0_8px_rgba(255,255,255,0.7)]"
              />
            </motion.div>
          </div>

          {/* CTA */}
          <div className="flex items-center justify-between gap-3">
            <div className="relative inline-block">
              {!reduce && (
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-xl bg-[var(--pdp-hw-coin)]"
                  animate={{ scale: [1, 1.15], opacity: [0.45, 0] }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeOut",
                  }}
                />
              )}
              <motion.button
                type="button"
                whileHover={reduce ? undefined : { scale: 1.04 }}
                whileTap={reduce ? undefined : { scale: 0.96 }}
                className="relative overflow-hidden inline-flex items-center justify-center gap-1.5 group/btn
                           px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl
                           bg-[var(--pdp-hw-coin)] text-[var(--pdp-hw-coin-fg)] font-bold
                           text-[13px] sm:text-sm
                           transition-[filter] duration-150
                           hover:brightness-105 active:brightness-95
                           cursor-pointer
                           focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-hw-accent)]"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                             bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                             -translate-x-full group-hover/btn:translate-x-[320%]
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

            {/* Little progress hint */}
            <span
              aria-hidden
              className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-semibold
                         text-[var(--pdp-hw-fg-muted)] tabular-nums"
            >
              {progress}% / 100%
            </span>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
