import { useEffect, useRef, type PointerEvent } from "react";
import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { Clock, ArrowRight, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { ActiveHomework } from "../types/dashboard.types";

const EASE = [0.22, 1, 0.36, 1] as const;

export function ActiveHomeworkCard({ homework }: { homework: ActiveHomework }) {
  const { t } = useTranslation("dashboard");
  const reduce = useReducedMotion() ?? false;
  const progress = Math.min(Math.max(homework.progress, 0), 100);
  const percentRef = useRef<HTMLSpanElement>(null);

  // счётчик процентов идёт синхронно с полосой
  useEffect(() => {
    const controls = animate(0, progress, {
      duration: reduce ? 0 : 1.1,
      delay: reduce ? 0 : 0.3,
      ease: EASE,
      onUpdate: (v) => {
        if (percentRef.current) {
          percentRef.current.textContent = `${Math.round(v)}%`;
        }
      },
    });
    return () => controls.stop();
  }, [progress, reduce]);

  const mx = useMotionValue(-300);
  const my = useMotionValue(-300);
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(tiltY, { stiffness: 260, damping: 24 });
  const spotlight = useMotionTemplate`radial-gradient(340px circle at ${mx}px ${my}px, rgb(255 255 255 / 0.22), rgb(255 255 255 / 0.06) 42%, transparent 72%)`;

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    mx.set(x);
    my.set(y);
    tiltY.set((x / r.width - 0.5) * 3);
    tiltX.set(-(y / r.height - 0.5) * 3);
  };

  const handleLeave = () => {
    mx.set(-300);
    my.set(-300);
    tiltX.set(0);
    tiltY.set(0);
  };

  // ActiveHomeworkCard.tsx
  return (
    <Link to="/lessons" className="block h-full w-full min-w-0 rounded-[28px]">
      <motion.div
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        className="group relative flex h-full w-full min-w-0 flex-col justify-between gap-3 overflow-hidden
                 rounded-[28px] px-5 py-4 text-[var(--pdp-hw-fg)] shadow-[var(--pdp-hw-shadow)]
                 border border-emerald-900/60 dark:border-white/10
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(145deg, var(--pdp-hw-bg-from) 0%, var(--pdp-hw-bg-to) 100%)",
          rotateX,
          rotateY,
          transformPerspective: 1200,
        }}
      >
        {!reduce && (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-16 size-64 rounded-full
                     bg-[var(--pdp-hw-glow)] blur-[64px] opacity-55"
            animate={{ x: [0, -36, 0], y: [0, 26, 0] }}
            transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
          />
        )}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light
                   transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: spotlight }}
        />

        <div className="relative flex items-center justify-between gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1
                     text-[10px] font-semibold uppercase tracking-[0.14em]
                     bg-[var(--pdp-hw-badge-bg)] text-[var(--pdp-hw-badge-fg)]
                     border border-[var(--pdp-hw-badge-border)]
                     dark:bg-white/10 dark:text-[var(--pdp-hw-fg)] dark:border-white/15"
          >
            <Sparkles
              className="size-3 text-[var(--pdp-hw-badge-fg)] dark:text-[var(--pdp-hw-accent)]"
              aria-hidden
            />
            {t("homework.badge")}
          </span>
          <span className="inline-flex min-w-0 items-center gap-1.5 text-[11px] font-medium text-[var(--pdp-hw-fg-muted)]">
            <Clock className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{homework.deadlineText}</span>
          </span>
        </div>

        <h3 className="relative line-clamp-1 font-heading text-[20px] font-bold leading-tight tracking-[-0.02em] lg:text-[22px]">
          {homework.title}
        </h3>

        <div className="relative flex flex-wrap items-center gap-x-4 gap-y-2">
          <span
            ref={percentRef}
            className="min-w-[3ch] text-[34px] font-bold leading-none tracking-[-0.03em] tabular-nums"
          >
            0%
          </span>

          <div
            className="relative h-2.5 min-w-[80px] flex-1 overflow-hidden rounded-full
                     bg-[var(--pdp-hw-track)] shadow-[inset_0_1px_2px_rgba(0,0,0,0.25)]"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            aria-label={t("homework.progressAria", { progress })}
          >
            <motion.div
              className="relative h-full w-full overflow-hidden rounded-full bg-[var(--pdp-hw-accent)]
                       shadow-[0_0_12px_var(--pdp-hw-accent)]"
              style={{ transformOrigin: "left center" }}
              initial={reduce ? false : { scaleX: 0 }}
              animate={{ scaleX: progress / 100 }}
              transition={{ duration: 1.1, ease: EASE, delay: 0.3 }}
            >
              {!reduce && (
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/60 to-transparent"
                  initial={{ x: "-120%" }}
                  animate={{ x: "380%" }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    repeatDelay: 2,
                    delay: 1.4,
                  }}
                />
              )}
            </motion.div>
          </div>

          {/* span, а не button: кнопку нельзя вкладывать в ссылку */}
          <span
            className="inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-[13px] font-semibold
                     bg-[var(--pdp-hw-coin)] text-[var(--pdp-hw-coin-fg)]
                     shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_4px_14px_rgba(0,0,0,0.18)]
                     transition-[filter] group-hover:brightness-105"
          >
            {t("homework.continue")}
            <ArrowRight
              className="size-4 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden
            />
          </span>
        </div>
      </motion.div>
    </Link>
  );
}
