// src/pages/parent/NotificationChild.tsx
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, CornerUpLeft, Info, MailOpen, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import type {
  NotificationDetail,
  NotificationTone,
} from "../../../../features/parent-dashboard/mockData/notification.data";

const EASE = [0.22, 1, 0.36, 1] as const;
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
  const reduce = useReducedMotion() ?? false;

  return (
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
          className={`${FOCUS} inline-flex h-9 items-center gap-1.5 rounded-[11px] border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-3 text-[12px] font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--pdp-card-hover-br)]`}
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Orqaga
        </button>
        <h1 className="font-heading text-[22px] font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-[26px]">
          Xabar tafsilotlari
        </h1>
      </motion.header>

      {/* Detail */}
      <motion.section
        layout
        initial={reduce ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE }}
        className={`${CARD} flex flex-col rounded-[22px] p-5 sm:p-6`}
      >
        {item ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={item.id}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
              transition={{ duration: 0.4, ease: EASE }}
              className="flex flex-1 flex-col"
            >
              {item.author && (
                <div className="flex items-center justify-between gap-3 border-b border-[var(--pdp-card-border)] pb-4">
                  <div className="flex items-center gap-3">
                    <span
                      className={`grid size-10 place-items-center rounded-full border text-[12px] font-bold ${ACCENT}`}
                    >
                      {item.author.initials}
                    </span>
                    <div>
                      <p className="text-[14px] font-bold text-[var(--foreground)]">
                        {item.author.name}
                      </p>
                      <p className={`text-[11px] ${MUTED}`}>
                        {item.author.role}
                      </p>
                    </div>
                  </div>
                  <span className={`text-[11px] font-medium ${MUTED}`}>
                    {item.dateTime}
                  </span>
                </div>
              )}

              <div className="mt-5 flex-1">
                <h2 className="font-heading text-[20px] font-bold tracking-[-0.02em] text-[var(--foreground)] sm:text-[22px]">
                  {item.title}
                </h2>
                <div className="mt-3 space-y-3">
                  {item.fullBody.map((p, i) => (
                    <p
                      key={i}
                      className="text-[13.5px] leading-relaxed text-[var(--foreground)]/90"
                    >
                      {p}
                    </p>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--pdp-card-border)] pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  {item.replyTo && (
                    <Link to={item.replyTo}>
                      <motion.span
                        whileHover={reduce ? undefined : { y: -2 }}
                        whileTap={reduce ? undefined : { scale: 0.97 }}
                        transition={GLIDE}
                        className={`${FOCUS} inline-flex h-10 items-center gap-1.5 rounded-[12px] border px-4 text-[12px] font-semibold ${ACCENT}`}
                      >
                        <CornerUpLeft className="size-4" aria-hidden="true" />
                        Javob yozish
                      </motion.span>
                    </Link>
                  )}

                  <motion.button
                    type="button"
                    onClick={() => onMarkUnread(item.id)}
                    whileHover={reduce ? undefined : { y: -2 }}
                    whileTap={reduce ? undefined : { scale: 0.97 }}
                    transition={GLIDE}
                    className={`${FOCUS} inline-flex h-10 items-center gap-1.5 rounded-[12px] border border-[var(--pdp-card-border)] bg-[var(--pdp-stat-bg)] px-4 text-[12px] font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--pdp-card-hover-br)]`}
                  >
                    <MailOpen className="size-4" aria-hidden="true" />
                    O&apos;qilmagan deb belgilash
                  </motion.button>
                </div>

                <motion.button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  whileHover={reduce ? undefined : { y: -2 }}
                  whileTap={reduce ? undefined : { scale: 0.97 }}
                  transition={GLIDE}
                  className={`${FOCUS} inline-flex h-10 items-center gap-1.5 rounded-[12px] border border-red-500/30 bg-red-500/10 px-4 text-[12px] font-semibold text-red-400 transition-colors hover:border-red-500/50`}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                  O&apos;chirish
                </motion.button>
              </div>
            </motion.div>
          </AnimatePresence>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 py-16 text-center">
            <Info className={`size-8 ${MUTED} opacity-60`} aria-hidden="true" />
            <p className="text-[14px] font-semibold text-[var(--foreground)]">
              Xabar tanlanmagan
            </p>
            <p className={`text-[12px] ${MUTED}`}>
              Ro&apos;yxatdan bildirishnomani tanlang.
            </p>
          </div>
        )}
      </motion.section>
    </div>
  );
}
