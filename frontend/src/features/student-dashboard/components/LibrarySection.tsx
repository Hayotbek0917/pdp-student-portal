import { type ReactNode, memo } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { useTranslation } from "react-i18next";
import { safeArray } from "../../../shared/utils/safe-array";
import { LibraryItem } from "../types/dashboard.types";
import { Play, Headphones, BookOpen } from "lucide-react";
import { Link } from "react-router-dom";

const EASE = [0.22, 1, 0.36, 1] as const;

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.08 } },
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

function LibraryCard({
  children,
  className = "",
  reduce,
}: {
  children: ReactNode;
  className?: string;
  reduce: boolean;
}) {
  return (
    <motion.div
      variants={cardVariants}
      className={`relative overflow-hidden group rounded-2xl
                  bg-[var(--pdp-card-bg)] text-[var(--pdp-lib-fg)]
                  border border-[var(--pdp-card-border)]
                  hover:border-[var(--pdp-card-hover-br)]
                  hover:shadow-[var(--pdp-card-hover-sh)]
                  transition-[border-color,box-shadow] duration-300
                  ${className}`}
    >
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
      {children}
    </motion.div>
  );
}

function Equalizer({ reduce }: { reduce: boolean }) {
  const bars = [0.55, 1, 0.7, 0.9, 0.45];
  return (
    <div className="flex items-end gap-[3px] h-5" aria-hidden="true">
      {bars.map((base, i) => (
        <motion.span
          key={i}
          className="w-[3px] h-full origin-bottom rounded-full bg-[var(--pdp-lib-accent-fg)]"
          style={{ scaleY: reduce ? base : undefined }}
          animate={reduce ? undefined : { scaleY: [base, 0.25, 1, 0.4, base] }}
          transition={{
            duration: 1.2 + i * 0.15,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.1,
          }}
        />
      ))}
    </div>
  );
}

export interface LibrarySectionProps {
  items: LibraryItem[];
}

function LibrarySectionBase({ items }: LibrarySectionProps) {
  const { t } = useTranslation("dashboard");
  const reduce = useReducedMotion() ?? false;
  const list = safeArray(items);
  const [podcast, video, book] = list;
  if (!podcast) return null;

  return (
    <section className="min-w-0">
      <div className="flex items-center justify-between gap-3 mb-3">
        <motion.h3
          initial={reduce ? false : { opacity: 0, x: -14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="flex items-center gap-2 font-heading font-extrabold text-[var(--pdp-lib-fg)] text-[18px] sm:text-xl"
        >
          <span
            className="relative grid place-items-center size-2.5"
            aria-hidden="true"
          >
            {!reduce && (
              <motion.span
                className="absolute inset-0 rounded-full bg-[var(--pdp-lib-accent)]"
                animate={{ scale: [1, 2.4], opacity: [0.5, 0] }}
                transition={{
                  duration: 1.8,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
              />
            )}
            <span className="relative size-2 rounded-full bg-[var(--pdp-lib-accent-fg)]" />
          </span>
          {t("library2.title")}
        </motion.h3>

        <motion.span
          initial={reduce ? false : { opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: EASE, delay: 0.15 }}
          className="text-[11px] sm:text-xs text-[var(--pdp-lib-fg-muted)]
                     px-2.5 py-1 rounded-full border border-[var(--pdp-card-border)]
                     bg-[var(--pdp-card-bg)]"
        >
          {t("library2.count", { count: list.length })}
        </motion.span>
      </div>

      <motion.div
        variants={listVariants}
        initial={reduce ? false : "hidden"}
        animate="show"
        className="grid grid-cols-2 gap-3 sm:gap-4"
      >
        {/* Podcast */}
        <Link to="/podcasts" className="block">
          <LibraryCard
            reduce={reduce}
            className="p-4 sm:p-5 flex flex-col justify-between
                     h-[220px] lg:h-[250px] col-span-2 sm:col-span-1"
          >
            {!reduce && (
              <motion.span
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 size-36 rounded-full blur-2xl bg-[var(--pdp-lib-accent-soft)] opacity-70"
                animate={{ x: [0, -30, 0], y: [0, 30, 0] }}
                transition={{
                  duration: 10,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            )}

            <div className="relative z-20 min-w-0">
              <div className="flex items-center gap-2 text-[var(--pdp-lib-accent-fg)] mb-1.5">
                <Headphones className="size-4" aria-hidden="true" />
                <span className="text-[11px] font-semibold uppercase tracking-wide">
                  {t("library2.podcast")}
                </span>
              </div>
              <h4 className="font-bold text-[var(--pdp-lib-fg)] line-clamp-2 leading-snug text-[15px] sm:text-base">
                {podcast.title}
              </h4>
              <p className="text-[12px] sm:text-[13px] text-[var(--pdp-lib-fg-muted)] mt-1 line-clamp-2">
                {podcast.meta}
              </p>
            </div>

            <div className="relative z-20 flex items-end justify-between gap-3">
              <Equalizer reduce={reduce} />

              <motion.div
                className="relative w-20 lg:w-24 shrink-0 flex items-center justify-center
   bg-white/40 dark:bg-black/20 rounded-xl p-1
   shadow-[0_6px_16px_-6px_rgba(0,0,0,0.15)] dark:shadow-[0_6px_16px_-6px_rgba(0,0,0,0.5)]
   border border-white/50 dark:border-white/10
   backdrop-blur-md overflow-hidden group/img"
                style={{ aspectRatio: "1 / 1" }}
                animate={reduce ? undefined : { y: [0, -4, 0] }}
                transition={{
                  duration: 3.4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 512 512"
                  className="relative z-10 w-full h-full rounded-lg drop-shadow select-none pointer-events-none
     transition-all duration-500 ease-out
     group-hover:scale-105 group-hover:drop-shadow-lg"
                >
                  <path
                    fill="#4caf50"
                    fillRule="evenodd"
                    d="M156.329 180.483v-80.79a99.673 99.673 0 0 1 199.345 0v80.79zm29.293 175.17a99.673 99.673 0 0 0 170.052-70.37v-80.8H156.329v80.8a98.9 98.9 0 0 0 29.293 70.37m82.361 87.728V488h50.473a12 12 0 0 1 0 24H193.547a12 12 0 1 1 0-24h50.473v-44.62a159.05 159.05 0 0 1-146.561-158.1 12.005 12.005 0 0 1 24.01 0c0 74.191 60.332 134.551 134.532 134.551s134.532-60.36 134.532-134.551a12.006 12.006 0 0 1 24.011 0 159.05 159.05 0 0 1-146.561 158.1z"
                  />
                </svg>
              </motion.div>
            </div>
          </LibraryCard>
        </Link>

        {/* Video + Book */}
        <div className="flex flex-col gap-3 sm:gap-4 col-span-2 sm:col-span-1">
          {video && (
            <Link to="/videos" className="block">
              <LibraryCard
                reduce={reduce}
                className="p-3 sm:p-4 flex items-center justify-between gap-3
                         h-[109px] lg:h-[117px]"
              >
                <div className="relative z-20 min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[var(--pdp-lib-accent-fg)] mb-1">
                    <Play className="size-3 fill-current" aria-hidden="true" />
                    <span className="text-[10px] font-semibold uppercase tracking-wide">
                      {t("library2.video")}
                    </span>
                  </div>
                  <h4 className="font-bold text-[var(--pdp-lib-fg)] line-clamp-1 text-[13px] sm:text-sm">
                    {video.title}
                  </h4>
                  <p className="text-[11px] sm:text-xs text-[var(--pdp-lib-fg-muted)] line-clamp-1 mt-0.5">
                    {video.meta}
                  </p>
                </div>

                <div
                  className="relative z-20 shrink-0 size-16 sm:size-20 flex items-center justify-center
                           bg-white/40 dark:bg-black/20 rounded-xl
                           shadow-[0_4px_12px_-4px_rgba(0,0,0,0.15)] dark:shadow-[0_4px_12px_-4px_rgba(0,0,0,0.5)]
                           border border-white/50 dark:border-white/10
                           backdrop-blur-md overflow-hidden group/img"
                >
                  <div className="absolute inset-0 bg-gradient-to-tr from-red-500/10 to-transparent opacity-0 group-hover/img:opacity-100 transition-opacity duration-500" />
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 512 512"
                    className="relative z-10 w-full h-full rounded-lg drop-shadow select-none pointer-events-none
     transition-all duration-500 ease-out
     group-hover:scale-105 group-hover:drop-shadow-lg"
                  >
                    <path
                      fill="#6dcd01"
                      d="M512 256c0 141.387-114.613 256-256 256S0 397.387 0 256 114.613 0 256 0s256 114.613 256 256m0 0"
                    />
                    <path
                      fill="#ffffff"
                      d="m360.871 242.688-144-96a16.01 16.01 0 0 0-16.422-.793A16.01 16.01 0 0 0 192 160v192c0 5.898 3.25 11.32 8.45 14.105a16.01 16.01 0 0 0 16.421-.793l144-96a16 16 0 0 0 0-26.625m0 0"
                    />
                  </svg>
                </div>
              </LibraryCard>
            </Link>
          )}

          {book && (
            <Link to="/library" className="block">
              <LibraryCard
                reduce={reduce}
                className="p-3 sm:p-4 flex items-center justify-between gap-3
               h-[109px] lg:h-[117px]"
              >
                <div className="relative z-20 min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[var(--pdp-lib-accent-fg)] mb-1">
                    <BookOpen className="size-3" aria-hidden="true" />
                    <span className="text-[10px] font-semibold uppercase tracking-wide">
                      {t("library2.book")}
                    </span>
                  </div>
                  <h4 className="font-bold text-[var(--pdp-lib-fg)] line-clamp-1 text-[13px] sm:text-sm">
                    {book.title}
                  </h4>
                  <p className="text-[11px] sm:text-xs text-[var(--pdp-lib-fg-muted)] line-clamp-1 mt-0.5">
                    {book.meta}
                  </p>
                </div>

                <motion.div
                  className="relative z-20 shrink-0 rounded-xl overflow-hidden
                 bg-white/40 dark:bg-black/20 p-1.5
                 shadow-[0_6px_16px_-6px_rgba(0,0,0,0.15)] dark:shadow-[0_6px_16px_-6px_rgba(0,0,0,0.5)]
                 border border-white/50 dark:border-white/10
                 backdrop-blur-md group/img
                 size-16 sm:size-20"
                  animate={reduce ? undefined : { y: [0, -3, 0] }}
                  transition={{
                    duration: 3.8,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/10 to-transparent opacity-0 group-hover/img:opacity-100 transition-opacity duration-500" />
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 423.253 423.253"
                    className="relative z-10 w-full h-full rounded-lg drop-shadow select-none pointer-events-none
     transition-all duration-500 ease-out
     group-hover:scale-105 group-hover:drop-shadow-lg"
                  >
                    <path
                      d="M229.547 309.547h1.493a23.7 23.7 0 0 1 6.187-3.2H240a11.3 11.3 0 0 1 5.333-1.067h2.773a38.4 38.4 0 0 1 6.4-1.493H256l7.68-1.067h116.693V58.24h-94.72c-35.346 0-64 28.654-64 64l.853 191.36a39 39 0 0 1 7.041-4.053M42.88 57.813v.427z"
                      fill="#4caf50"
                    />
                    <path
                      d="M399.787 101.76v210.133q.004.216 0 .431c-.119 5.301-4.513 9.501-9.813 9.382h-104.32c-53.76 0-64 15.573-64 39.04v4.693c22.827-17.707 61.44-17.707 81.28-17.707h119.68l.64-245.973zM152.32 307.2h7.893000000000001l7.893 1.067h1.493l6.4 1.493h2.773c1.819.101 3.615.46 5.333 1.067h2.773l6.187 3.2h1.493a60 60 0 0 0 7.04 4.053V122.24c0-35.346-28.654-64-64-64H42.88V307.2z"
                      fill="#ffffff"
                    />
                    <path
                      d="M137.6 322.347H33.28a10.24 10.24 0 0 1-9.813-9.813V101.76H0v245.547h118.827c21.333 0 60.16 0 82.987 18.133l-.213-4.053c-.001-23.467-10.668-39.04-64.001-39.04"
                      fill="#4caf50"
                    />
                  </svg>
                </motion.div>
              </LibraryCard>
            </Link>
          )}
        </div>
      </motion.div>
    </section>
  );
}

export const LibrarySection = memo(
  LibrarySectionBase,
) as React.MemoExoticComponent<
  (props: LibrarySectionProps) => React.ReactElement | null
>;
