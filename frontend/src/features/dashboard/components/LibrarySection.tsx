import { type ReactNode, memo } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { useTranslation } from "react-i18next";
import { safeArray } from "../../../shared/utils/safe-array";
import { LibraryItem } from "../types/dashboard.types";
import { Play, Headphones, BookOpen } from "lucide-react";

import youtube from "../../../shared/assets/images/services-youtube.png";
import books from "../../../shared/assets/images/services-book.png";
import headphones from "../../../shared/assets/images/headphones.png";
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
        <Link to="/podcasts">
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
                className="relative w-28 lg:w-36 shrink-0 flex items-center justify-center
             bg-white/40 dark:bg-black/20 rounded-2xl p-1
             shadow-[0_8px_24px_-8px_rgba(0,0,0,0.15)] dark:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.5)]
             border border-white/50 dark:border-white/10
             backdrop-blur-md overflow-hidden group/img"
                style={{ aspectRatio: "1 / 1" }}
                animate={reduce ? undefined : { y: [0, -5, 0] }}
                transition={{
                  duration: 3.4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-tr from-emerald-400/20 to-transparent opacity-0 group-hover/img:opacity-100 transition-opacity duration-500" />

                <img
                  src={headphones}
                  alt=""
                  aria-hidden="true"
                  width={128}
                  height={128}
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                  referrerPolicy="no-referrer"
                  className="relative z-10 size-full object-cover rounded-2xl drop-shadow-md select-none pointer-events-none
               transition-all duration-500 ease-out
               group-hover:scale-110 group-hover:drop-shadow-xl"
                />
              </motion.div>
            </div>
          </LibraryCard>
        </Link>

        {/* Video + Book */}
        <Link to="/videos">
          <div className="flex flex-col gap-3 sm:gap-4 col-span-2 sm:col-span-1">
            {video && (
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
                  <img
                    src={youtube}
                    alt=""
                    className="relative z-10 size-full object-contain scale-165 drop-shadow-sm transition-transform duration-500 ease-out group-hover:scale-[1.35] group-hover:rotate-3"
                  />
                </div>
              </LibraryCard>
            )}

            <Link to="/library">
              {book && (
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
                    <img
                      src={books}
                      alt=""
                      aria-hidden="true"
                      width={64}
                      height={64}
                      loading="lazy"
                      decoding="async"
                      fetchPriority="low"
                      referrerPolicy="no-referrer"
                      className="relative z-10 size-full object-contain scale-165 rounded-lg drop-shadow-sm select-none pointer-events-none
                             transition-transform duration-500 ease-out
                             group-hover:scale-[1.35] group-hover:rotate-3"
                    />
                  </motion.div>
                </LibraryCard>
              )}
            </Link>
          </div>
        </Link>
      </motion.div>
    </section>
  );
}

export const LibrarySection = memo(
  LibrarySectionBase,
) as React.MemoExoticComponent<
  (props: LibrarySectionProps) => React.ReactElement | null
>;
