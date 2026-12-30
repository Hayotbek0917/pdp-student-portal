import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "../../../shared/utils/cn";
import { StatsData } from "../types/dashboard.types";
import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";
import trophy from "../../../shared/assets/images/pdp-trophy.png";
import stars from "../../../shared/assets/images/pdp-stars.png";
import coins from "../../../shared/assets/images/pdp-coin.png";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { Link } from "react-router-dom";

const EASE = [0.22, 1, 0.36, 1] as const;

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.06 } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 26, scale: 0.95, filter: "blur(8px)" },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: { duration: 0.75, ease: EASE },
  },
};

function useCounter(
  ref: React.RefObject<HTMLElement | null>,
  value: number,
  reduce: boolean | null,
) {
  useEffect(() => {
    if (!ref.current) return;
    if (reduce) {
      ref.current.textContent = value.toLocaleString();
      return;
    }
    const duration = 1400;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      if (ref.current) {
        ref.current.textContent = Math.round(value * eased).toLocaleString();
      }
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, reduce, ref]);
}

function StatCard({
  children,
  className,
  reduce,
}: {
  children: ReactNode;
  className?: string;
  reduce: boolean;
}) {
  return (
    <motion.div
      variants={cardVariants}
      className={cn(
        "relative overflow-hidden group rounded-[28px]",
        "bg-[var(--pdp-card-bg)] text-[var(--pdp-stat-fg)]",
        "border border-[var(--pdp-card-border)]",
        "ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]",
        "shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]",
        "transition-[border-color,box-shadow,transform] duration-500",
        !reduce &&
          "hover:border-[var(--pdp-card-hover-br)] hover:shadow-[var(--pdp-card-hover-sh)] hover:-translate-y-0.5",
        className,
      )}
    >
      {!reduce && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                     -translate-x-full group-hover:translate-x-[340%]
                     transition-transform duration-[1100ms] ease-out
                     bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                     z-10"
        />
      )}

      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px
                   bg-gradient-to-r from-transparent via-white/30 to-transparent
                   dark:via-white/20"
      />

      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] z-10
                   bg-[radial-gradient(120%_120%_at_50%_0%,transparent_60%,rgba(0,0,0,0.18)_100%)]
                   opacity-70"
      />

      {children}
    </motion.div>
  );
}

function StatDivider({ reduce, delay }: { reduce: boolean; delay: number }) {
  return (
    <motion.span
      aria-hidden="true"
      className="self-stretch w-px origin-center
                 bg-gradient-to-b from-transparent
                 via-[var(--pdp-stat-divider)]
                 to-transparent
                 opacity-90"
      initial={reduce ? false : { scaleY: 0, opacity: 0 }}
      animate={{ scaleY: 1, opacity: 1 }}
      transition={{ duration: 0.85, ease: EASE, delay }}
    />
  );
}

export function StatsAndRatingCard({ stats }: { stats: StatsData }) {
  const { t, ready } = useLazyTranslation("dashboard");
  const reduce = useReducedMotion() ?? false;

  const coinsRef = useRef<HTMLParagraphElement>(null);
  const pointsRef = useRef<HTMLParagraphElement>(null);
  const ratingRef = useRef<HTMLParagraphElement>(null);

  useCounter(coinsRef, stats.coins, reduce);
  useCounter(pointsRef, stats.points, reduce);
  useCounter(ratingRef, stats.ratingPlace, reduce);

  return (
    <Link to="/rating" className="block group/link">
      <motion.div
        variants={listVariants}
        initial={reduce ? false : "hidden"}
        animate="show"
      >
        <StatCard
          reduce={reduce}
          className="@container px-1.5 py-5 sm:px-2 sm:py-6 lg:py-7"
        >
          <div className="relative z-20 flex items-stretch w-full">
            {/* 1. Монеты */}
            <div className="flex flex-col items-center justify-end gap-2 flex-1 min-w-0 px-1 sm:px-1.5">
              <div className="grid place-items-center h-12 sm:h-14 lg:h-16">
                <motion.div
                  className="relative grid place-items-center"
                  style={{ transformPerspective: 500 }}
                  animate={reduce ? undefined : { rotateY: [0, 360] }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    repeatDelay: 3.6,
                    ease: "easeInOut",
                  }}
                >
                  <img
                    src={coins}
                    alt={t("stats2.coinsAlt")}
                    className="relative size-11 @[260px]:size-12 @[300px]:size-14 lg:@[320px]:size-16 object-contain
                               select-none pointer-events-none
                               drop-shadow-[0_6px_14px_rgba(0,0,0,0.22)]"
                    loading="lazy"
                    decoding="async"
                  />
                </motion.div>
              </div>
              <div className="flex flex-col items-center gap-1 w-full min-w-0">
                <p
                  ref={coinsRef}
                  className="tabular-nums font-bold tracking-[-0.02em] text-[var(--pdp-stat-fg)]
                    text-[18px] @[260px]:text-[20px] @[300px]:text-[24px] leading-none whitespace-nowrap
                    [text-shadow:0_1px_0_rgba(255,255,255,0.12),0_4px_12px_rgba(0,0,0,0.16)]"
                >
                  0
                </p>
                <p
                  className="text-[9px] @[260px]:text-[10px] @[300px]:text-[11px] font-semibold uppercase tracking-[0.06em] @[300px]:tracking-[0.11em]
                              text-[var(--pdp-stat-fg-muted)] truncate max-w-full"
                >
                  {t("stats2.coinsLabel")}
                </p>
              </div>
            </div>

            <StatDivider reduce={reduce} delay={0.25} />

            {/* 2. Баллы */}
            <div className="flex flex-col items-center justify-end gap-2 flex-1 min-w-0 px-1 sm:px-1.5">
              <div className="grid place-items-center h-12 sm:h-14 lg:h-16">
                <motion.div
                  className="relative grid place-items-center"
                  animate={
                    reduce
                      ? undefined
                      : { scale: [1, 1.18, 1], rotate: [0, 12, 0] }
                  }
                  transition={{
                    duration: 1.6,
                    repeat: Infinity,
                    repeatDelay: 2.4,
                    ease: "easeInOut",
                    delay: 0.8,
                  }}
                >
                  <img
                    src={stars}
                    alt={t("stats2.pointsAlt")}
                    className="relative size-7 @[300px]:size-8 lg:@[320px]:size-9 object-contain
                               select-none pointer-events-none
                               drop-shadow-[0_4px_10px_rgba(0,0,0,0.18)]"
                    loading="lazy"
                    decoding="async"
                  />
                </motion.div>
              </div>
              <div className="flex flex-col items-center gap-1 w-full min-w-0">
                <p
                  ref={pointsRef}
                  className="tabular-nums font-bold tracking-[-0.02em] text-[var(--pdp-stat-fg)]
                    text-[18px] @[260px]:text-[20px] @[300px]:text-[24px] leading-none whitespace-nowrap
                    [text-shadow:0_1px_0_rgba(255,255,255,0.12),0_4px_12px_rgba(0,0,0,0.16)]"
                >
                  0
                </p>
                <p
                  className="text-[9px] @[260px]:text-[10px] @[300px]:text-[11px] font-semibold uppercase tracking-[0.06em] @[300px]:tracking-[0.11em]
                              text-[var(--pdp-stat-fg-muted)] truncate max-w-full"
                >
                  {t("stats2.pointsLabel")}
                </p>
              </div>
            </div>

            <StatDivider reduce={reduce} delay={0.35} />

            {/* 3. Рейтинг филиала */}
            <div className="flex flex-col items-center justify-end gap-2 flex-1 min-w-0 px-1 sm:px-1.5">
              <div className="grid place-items-center h-12 sm:h-14 lg:h-16">
                <motion.div
                  aria-hidden="true"
                  className="relative grid place-items-center"
                  animate={reduce ? undefined : { rotate: [0, -10, 10, -5, 0] }}
                  transition={{
                    duration: 1.2,
                    repeat: Infinity,
                    repeatDelay: 3,
                    ease: "easeInOut",
                    delay: 1.4,
                  }}
                >
                  <img
                    src={trophy}
                    alt=""
                    className="relative size-10 @[260px]:size-11 @[300px]:size-13 lg:@[320px]:size-14 object-contain
                               select-none pointer-events-none
                               drop-shadow-[0_6px_14px_rgba(0,0,0,0.22)]"
                    loading="lazy"
                    decoding="async"
                  />
                </motion.div>
              </div>

              <div className="flex flex-col items-center gap-1 w-full min-w-0">
                <p
                  className="tabular-nums font-bold tracking-[-0.02em] leading-none whitespace-nowrap
                              text-[18px] @[260px]:text-[20px] @[300px]:text-[24px] text-[var(--pdp-stat-fg)]
                              [text-shadow:0_1px_0_rgba(255,255,255,0.12),0_4px_12px_rgba(0,0,0,0.16)]"
                >
                  <span className="text-[var(--pdp-stat-success)]">#</span>
                  <span ref={ratingRef}>0</span>
                </p>
                <p
                  className="text-[9px] @[260px]:text-[10px] @[300px]:text-[11px] font-semibold uppercase tracking-[0.06em] @[300px]:tracking-[0.11em]
                              text-[var(--pdp-stat-fg-muted)] truncate max-w-full"
                >
                  {t("stats2.branchRating")}
                </p>
              </div>
            </div>
          </div>
        </StatCard>
      </motion.div>
    </Link>
  );
}
