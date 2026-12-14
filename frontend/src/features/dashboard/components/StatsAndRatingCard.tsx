import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "../../../shared/utils/cn";
import { StatsData } from "../types/dashboard.types";
import { TrendingUp } from "lucide-react";
import { useTranslation } from "react-i18next";
import trophy from "../../../shared/assets/images/pdp-trophy.png";
import stars from "../../../shared/assets/images/stars.png";
import coins from "../../../shared/assets/images/pdp-coin.png";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { Link } from "react-router-dom";

const EASE = [0.22, 1, 0.36, 1] as const;

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 26, scale: 0.95 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.6, ease: EASE },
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
    const duration = 1200;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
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
        "relative overflow-hidden group rounded-2xl",
        "bg-[var(--pdp-card-bg)] text-[var(--pdp-stat-fg)]",
        "border border-[var(--pdp-card-border)]",
        "hover:border-[var(--pdp-card-hover-br)]",
        "hover:shadow-[var(--pdp-card-hover-sh)]",
        "transition-[border-color,box-shadow] duration-300",
        className,
      )}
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
          className="pointer-events-none absolute -top-12 -right-12 size-36 rounded-full blur-2xl bg-[var(--pdp-stat-accent)] opacity-70"
          animate={{ x: [0, -30, 0], y: [0, 28, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
      {children}
    </motion.div>
  );
}

export function StatsAndRatingCard({ stats }: { stats: StatsData }) {
  const { t } = useTranslation("dashboard");
  const reduce = useReducedMotion() ?? false;

  const coinsRef = useRef<HTMLParagraphElement>(null);
  const pointsRef = useRef<HTMLParagraphElement>(null);
  const ratingRef = useRef<HTMLParagraphElement>(null);

  useCounter(coinsRef, stats.coins, reduce);
  useCounter(pointsRef, stats.points, reduce);
  useCounter(ratingRef, stats.ratingPlace, reduce);
  return (
    <Link to="/rating" className="block">
      <motion.div
        variants={listVariants}
        initial={reduce ? false : "hidden"}
        animate="show"
      >
        <StatCard reduce={reduce} className="px-3 py-5 sm:px-5 sm:py-6">
          <div className="relative z-20 flex items-center w-full">
            {/* 1. Монеты (Tangalar) */}
            <div className="flex flex-col items-center justify-center gap-2 flex-1 min-w-0 px-2">
              <motion.span
                aria-hidden="true"
                className="inline-grid"
                style={{ transformPerspective: 400 }}
                animate={reduce ? undefined : { rotateY: [0, 360] }}
                transition={{
                  duration: 1.2,
                  repeat: Infinity,
                  repeatDelay: 3.8,
                  ease: "easeInOut",
                }}
              >
                <img
                  src={coins}
                  alt={t("stats2.coinsAlt")}
                  className="size-14 sm:size-16 lg:size-[72px] object-contain select-none pointer-events-none drop-shadow-md"
                  loading="lazy"
                  decoding="async"
                />
              </motion.span>
              <div className="flex flex-col items-center gap-0.5 max-w-full">
                <p
                  ref={coinsRef}
                  className="tabular-nums font-extrabold tracking-tight text-[var(--pdp-stat-fg)]
                    text-[20px] sm:text-[24px] lg:text-[26px] leading-none truncate max-w-full"
                >
                  0
                </p>
                <p className="text-[11px] sm:text-xs text-[var(--pdp-stat-fg-muted)] truncate">
                  {t("stats2.coinsLabel")}
                </p>
              </div>
            </div>

            <motion.span
              aria-hidden="true"
              className="self-stretch w-px origin-center bg-[var(--pdp-stat-divider)]"
              initial={reduce ? false : { scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.7, ease: EASE, delay: 0.3 }}
            />

            {/* 2. Баллы (Ballar) */}
            <div className="flex flex-col items-center justify-center gap-2 flex-1 min-w-0 px-2">
              <motion.span
                aria-hidden="true"
                className="inline-grid"
                animate={
                  reduce
                    ? undefined
                    : { scale: [1, 1.15, 1], rotate: [0, 10, 0] }
                }
                transition={{
                  duration: 1.4,
                  repeat: Infinity,
                  repeatDelay: 2.6,
                  ease: "easeInOut",
                  delay: 1,
                }}
              >
                <img
                  src={stars}
                  alt={t("stats2.pointsAlt")}
                  className="size-9 sm:size-10 lg:size-11 object-contain select-none pointer-events-none"
                  loading="lazy"
                  decoding="async"
                />
              </motion.span>
              <div className="flex flex-col items-center gap-0.5 max-w-full">
                <p
                  ref={pointsRef}
                  className="tabular-nums font-extrabold tracking-tight text-[var(--pdp-stat-fg)]
                    text-[20px] sm:text-[24px] lg:text-[26px] leading-none truncate max-w-full"
                >
                  0
                </p>
                <p className="text-[11px] sm:text-xs text-[var(--pdp-stat-fg-muted)] truncate">
                  {t("stats2.pointsLabel")}
                </p>
              </div>
            </div>

            <motion.span
              aria-hidden="true"
              className="self-stretch w-px origin-center bg-[var(--pdp-stat-divider)]"
              initial={reduce ? false : { scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.7, ease: EASE, delay: 0.4 }}
            />

            {/* 3. Рейтинг филиала (Filial reytingi) */}
            <div className="flex flex-col items-center justify-center gap-1.5 flex-1 min-w-0 px-2">
              <motion.div
                aria-hidden="true"
                className="relative grid place-items-center"
                animate={reduce ? undefined : { rotate: [0, -8, 8, -4, 0] }}
                transition={{
                  duration: 1.1,
                  repeat: Infinity,
                  repeatDelay: 3.2,
                  ease: "easeInOut",
                  delay: 1.5,
                }}
              >
                <img
                  src={trophy}
                  alt=""
                  className="size-12 sm:size-14 lg:size-16 object-contain select-none pointer-events-none drop-shadow-md"
                  loading="lazy"
                  decoding="async"
                />
              </motion.div>
              <p className="text-[11px] sm:text-xs text-[var(--pdp-stat-fg-muted)] truncate max-w-full">
                {t("stats2.branchRating")}
              </p>
              <p className="tabular-nums font-extrabold tracking-tight text-[var(--pdp-stat-fg)] leading-none text-[20px] sm:text-[24px] lg:text-[26px]">
                #<span ref={ratingRef}>0</span>
              </p>
              <div className="flex items-center gap-1 text-[var(--pdp-stat-success)] text-[11px] sm:text-xs font-semibold max-w-full">
                <motion.span
                  aria-hidden="true"
                  className="inline-grid shrink-0"
                  animate={reduce ? undefined : { y: [0, -3, 0], x: [0, 2, 0] }}
                  transition={{
                    duration: 1.2,
                    repeat: Infinity,
                    repeatDelay: 1.6,
                    ease: "easeInOut",
                  }}
                >
                  <TrendingUp className="size-3.5 sm:size-4" />
                </motion.span>
                <span className="truncate">
                  {t("stats2.placesUp", { delta: stats.ratingDelta })}
                </span>
              </div>
            </div>
          </div>
        </StatCard>
      </motion.div>
    </Link>
  );
}
