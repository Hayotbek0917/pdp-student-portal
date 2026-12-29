// src/pages/parent/NotificationChild.tsx
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react";
import { ArrowLeft, CornerUpLeft, Info, MailOpen, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

import type {
  NotificationDetail,
  NotificationTone,
} from "../../../../features/parent-dashboard/mockData/notification.data";
import { useLazyTranslation } from "../../../../shared/config/i18n/useLazyTranslation";

/* ------------------------------------------------------------------ */
/*  MOTION                                                             */
/* ------------------------------------------------------------------ */

const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;
const GLIDE = { type: "spring", duration: 0.7, bounce: 0 } as const;

const MUTED = "text-[var(--pdp-stat-fg-muted)]";
const CARD =
  "border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] shadow-[var(--pdp-stat-shadow)]";
const FOCUS =
  "pdp-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-card-ring)]";
const ACCENT =
  "border-[var(--pdp-lib-accent-fg)]/35 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]";

const TONE_BOX: Record<NotificationTone, string> = {
  accent: ACCENT,
  blue: "border-sky-500/30 bg-sky-500/10 text-sky-400",
  amber: "border-amber-500/30 bg-amber-500/10 text-amber-400",
  green: ACCENT,
  sky: "border-sky-500/30 bg-sky-500/10 text-sky-400",
};

/* ------------------------------------------------------------------ */
/*  VARIANTS                                                           */
/* ------------------------------------------------------------------ */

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

const paragraphVariants: Variants = {
  hidden: { opacity: 0, y: 10, filter: "blur(4px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: SPRING,
  },
};

/* ------------------------------------------------------------------ */
/*  PAGE                                                               */
/* ------------------------------------------------------------------ */

export default function NotificationChild({
  item,
  onBack,
  onMarkUnread,
  onDelete,
}: {
  item: NotificationDetail | null;
  onBack: () => void;
  onMarkUnread: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const { t, ready } = useLazyTranslation("parentNotificationChild");
  const reduce = useReducedMotion() ?? false;

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-col gap-4">
        {/* Top bar */}
        <motion.header
          initial={reduce ? false : { opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="flex items-center gap-3"
        >
          <button
            type="button"
            onClick={onBack}
            aria-label={t("page.back")}
            className={`${FOCUS} grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] text-[var(--foreground)] transition-colors hover:border-[#00b533]/50`}
          >
            <ArrowLeft className="size-4" aria-hidden />
          </button>
          <h1 className="font-heading text-[22px] font-extrabold tracking-[-0.02em] text-[var(--foreground)] sm:text-[26px]">
            {ready ? t("page.title") : "\u00A0"}
          </h1>
        </motion.header>

        {/* Detail card */}
        <motion.section
          layout
          initial={reduce ? false : { opacity: 0, y: 20, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={SPRING}
          className={`${CARD} relative flex flex-col overflow-hidden rounded-[22px] ring-1 ring-inset ring-white/10`}
        >
          {item ? (
            <AnimatePresence mode="wait">
              <motion.div
                key={item.id}
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
                transition={{ ...SPRING, delay: 0.05 }}
                className="flex flex-1 flex-col p-5 sm:p-6"
              >
                {/* Tone glow */}
                {!reduce && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -right-20 -top-20 size-56 rounded-full opacity-30 blur-3xl"
                    style={{
                      background:
                        "radial-gradient(closest-side, var(--pdp-lib-accent-fg), transparent)",
                    }}
                  />
                )}

                {/* Author block */}
                {item.author && (
                  <div className="relative flex items-center justify-between gap-3 border-b border-[var(--pdp-card-border)] pb-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`grid size-10 shrink-0 place-items-center rounded-full border text-[12px] font-bold ${ACCENT}`}
                      >
                        {item.author.initials}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-bold text-[var(--foreground)]">
                          {item.author.name}
                        </p>
                        <p className={`truncate text-[11px] ${MUTED}`}>
                          {item.author.role}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 text-[11px] font-medium tabular-nums ${MUTED}`}
                    >
                      {item.dateTime}
                    </span>
                  </div>
                )}

                {/* Title + body */}
                <div className="relative mt-5 flex-1">
                  <h2 className="font-heading text-[20px] font-extrabold tracking-[-0.02em] text-[var(--foreground)] sm:text-[22px]">
                    {item.title}
                  </h2>

                  <motion.div
                    variants={stagger}
                    initial={reduce ? false : "hidden"}
                    animate="show"
                    className="mt-3 space-y-3"
                  >
                    {item.fullBody.map((p, i) => (
                      <motion.p
                        key={i}
                        variants={paragraphVariants}
                        className="text-[13.5px] leading-relaxed text-[var(--foreground)]/90"
                      >
                        {p}
                      </motion.p>
                    ))}
                  </motion.div>
                </div>

                {/* Actions */}
                <div className="relative mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--pdp-card-border)] pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.replyTo && (
                      <Link to={item.replyTo}>
                        <motion.span
                          whileHover={reduce ? undefined : { y: -2 }}
                          whileTap={reduce ? undefined : { scale: 0.97 }}
                          transition={GLIDE}
                          className={`${FOCUS} relative inline-flex h-10 cursor-pointer items-center gap-1.5 overflow-hidden rounded-[12px] bg-[#00b533] px-4 text-[12px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_8px_22px_-8px_rgba(0,181,51,0.7)]`}
                        >
                          {!reduce && (
                            <motion.span
                              aria-hidden
                              animate={{ x: ["-150%", "250%"] }}
                              transition={{
                                duration: 1.1,
                                repeat: Infinity,
                                repeatDelay: 2.2,
                              }}
                              className="absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent"
                            />
                          )}
                          <CornerUpLeft
                            className="relative size-4"
                            aria-hidden
                          />
                          <span className="relative">{t("detail.reply")}</span>
                        </motion.span>
                      </Link>
                    )}

                    <motion.button
                      type="button"
                      onClick={() => onMarkUnread(item.id)}
                      whileHover={reduce ? undefined : { y: -2 }}
                      whileTap={reduce ? undefined : { scale: 0.97 }}
                      transition={GLIDE}
                      className={`${FOCUS} inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[12px] border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] px-4 text-[12px] font-semibold text-[var(--foreground)] transition-colors hover:border-[#00b533]/50`}
                    >
                      <MailOpen className="size-4" aria-hidden />
                      {t("detail.markUnread")}
                    </motion.button>
                  </div>

                  <motion.button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    whileHover={reduce ? undefined : { y: -2 }}
                    whileTap={reduce ? undefined : { scale: 0.97 }}
                    transition={GLIDE}
                    className={`${FOCUS} inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[12px] border border-red-500/30 bg-red-500/10 px-4 text-[12px] font-semibold text-red-400 transition-colors hover:border-red-500/50`}
                  >
                    <Trash2 className="size-4" aria-hidden />
                    {t("detail.delete")}
                  </motion.button>
                </div>
              </motion.div>
            </AnimatePresence>
          ) : (
            <motion.div
              initial={reduce ? false : { opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={SPRING}
              className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-16 text-center"
            >
              <motion.span
                animate={reduce ? undefined : { y: [0, -8, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="grid size-14 place-items-center rounded-full bg-[#00b533]/10 text-[#00b533]"
              >
                <Info className="size-7" aria-hidden />
              </motion.span>
              <div>
                <p className="text-[14px] font-semibold text-[var(--foreground)]">
                  {t("empty.title")}
                </p>
                <p className={`mt-1 text-[12px] ${MUTED}`}>{t("empty.hint")}</p>
              </div>
            </motion.div>
          )}
        </motion.section>
      </div>
    </MotionConfig>
  );
}
