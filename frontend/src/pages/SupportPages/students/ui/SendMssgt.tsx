// features/support-dashboard/components/SendMssgt.tsx
import { useEffect, useState, type FormEvent } from "react";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import { X, Send, MessageSquare, Sparkles } from "lucide-react";
import { useLazyTranslation } from "../../../../shared/config/i18n/useLazyTranslation";
import NumberFlow from "@number-flow/react";
import confetti from "canvas-confetti";

const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;

const overlayVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.18 } },
};

const panelVariants: Variants = {
  hidden: { opacity: 0, y: 28, scale: 0.95, filter: "blur(8px)" },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: SPRING,
  },
  exit: {
    opacity: 0,
    y: 16,
    scale: 0.97,
    filter: "blur(6px)",
    transition: { duration: 0.18 },
  },
};

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.08 } },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: SPRING },
};

type Props = {
  open: boolean;
  count: number;
  onClose: () => void;
  onSend?: (message: string) => void;
};

export default function SendMssgt({ open, count, onClose, onSend }: Props) {
  const { t } = useLazyTranslation("supportDashboard");
  const reduce = useReducedMotion();
  const [message, setMessage] = useState("");

  // Esc + блокировка скролла
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  // сброс при закрытии
  useEffect(() => {
    if (!open) setMessage("");
  }, [open]);

  const trimmed = message.trim();
  const canSend = trimmed.length > 0;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!canSend) return;
    onSend?.(trimmed);
    if (!reduce) {
      confetti({
        particleCount: 70,
        spread: 80,
        origin: { y: 0.6 },
        disableForReducedMotion: true,
      });
    }
    onClose();
  };

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center p-4"
            variants={overlayVariants}
            initial="hidden"
            animate="show"
            exit="exit"
          >
            <motion.div
              aria-hidden
              onClick={onClose}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="send-msg-title"
              variants={reduce ? undefined : panelVariants}
              initial={reduce ? { opacity: 0 } : "hidden"}
              animate={reduce ? { opacity: 1 } : "show"}
              exit={reduce ? { opacity: 0 } : "exit"}
              className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl
                         border border-[var(--pdp-card-border)]
                         bg-[var(--pdp-card-bg)]
                         shadow-[0_24px_80px_-24px_rgba(0,0,0,0.7)]
                         ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]"
            >
              {/* Decorative glows */}
              <motion.span
                aria-hidden
                className="pointer-events-none absolute -left-20 -top-24 -z-10 size-64 rounded-full bg-emerald-400/15 blur-3xl"
                animate={
                  reduce
                    ? undefined
                    : { scale: [1, 1.12, 1], opacity: [0.7, 0.95, 0.7] }
                }
                transition={{
                  duration: 3.6,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
              />

              {/* Header */}
              <motion.div
                variants={reduce ? undefined : stagger}
                initial={reduce ? false : "hidden"}
                animate={reduce ? undefined : "show"}
                className="flex items-center justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6"
              >
                <motion.div
                  variants={fadeUp}
                  className="flex min-w-0 items-center gap-3"
                >
                  <span
                    className="relative grid size-10 shrink-0 place-items-center rounded-2xl
                               bg-emerald-400/12 text-emerald-400 ring-1 ring-inset ring-white/10"
                    aria-hidden
                  >
                    <motion.span
                      className="absolute inset-0 rounded-2xl ring-2 ring-emerald-400/40"
                      animate={
                        reduce
                          ? undefined
                          : { scale: [1, 1.18, 1], opacity: [0.6, 0, 0.6] }
                      }
                      transition={{
                        duration: 2.4,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                    />
                    <MessageSquare className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <h2
                      id="send-msg-title"
                      className="min-w-0 break-words text-lg font-extrabold tracking-tight text-[var(--foreground)] sm:text-xl"
                    >
                      {t("sendMsg.title", { count })}
                    </h2>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--pdp-stat-fg-muted)]">
                      <Sparkles
                        className="size-3 text-emerald-400"
                        aria-hidden
                      />
                      <span className="tabular-nums">
                        <NumberFlow value={count} />
                      </span>
                    </p>
                  </div>
                </motion.div>

                <motion.button
                  type="button"
                  variants={fadeUp}
                  onClick={onClose}
                  aria-label={t("sendMsg.close")}
                  whileHover={reduce ? undefined : { scale: 1.08, rotate: 90 }}
                  whileTap={{ scale: 0.94 }}
                  transition={SPRING}
                  className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg
                             text-[var(--pdp-stat-fg-muted)]
                             transition-colors hover:bg-white/5 hover:text-[var(--foreground)]
                             focus-visible:outline-none focus-visible:ring-2
                             focus-visible:ring-emerald-400 focus-visible:ring-offset-2
                             focus-visible:ring-offset-[var(--pdp-card-bg)]"
                >
                  <X className="size-5" aria-hidden />
                </motion.button>
              </motion.div>

              {/* Form */}
              <motion.form
                variants={reduce ? undefined : stagger}
                initial={reduce ? false : "hidden"}
                animate={reduce ? undefined : "show"}
                onSubmit={handleSubmit}
                className="space-y-4 px-5 pb-5 pt-4 sm:px-6 sm:pb-6"
              >
                <motion.div variants={fadeUp} className="relative">
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={4}
                    autoFocus
                    placeholder={t("sendMsg.placeholder")}
                    className="w-full min-w-0 resize-y rounded-xl border border-[var(--pdp-card-border)]
                               bg-[var(--pdp-card-bg)] px-3.5 py-3 text-sm text-[var(--foreground)]
                               outline-none transition-[border-color,box-shadow] duration-200
                               placeholder:text-[var(--pdp-stat-fg-muted)]/70
                               focus:border-[#10b981]/60 focus:ring-2 focus:ring-[#10b981]/20"
                  />
                  <AnimatePresence>
                    {canSend && (
                      <motion.span
                        key="char-count"
                        initial={reduce ? false : { opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduce ? undefined : { opacity: 0, y: -4 }}
                        transition={SPRING}
                        className="pointer-events-none absolute bottom-2 right-3 text-[10px] font-medium tabular-nums text-[var(--pdp-stat-fg-muted)]"
                        aria-hidden
                      >
                        <NumberFlow value={trimmed.length} />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.div>

                <motion.button
                  type="submit"
                  variants={fadeUp}
                  disabled={!canSend}
                  whileHover={
                    reduce || !canSend ? undefined : { y: -2, scale: 1.02 }
                  }
                  whileTap={canSend ? { scale: 0.97 } : undefined}
                  transition={{ type: "spring", stiffness: 350, damping: 24 }}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2
                             rounded-xl bg-[var(--primary)] px-5 py-3 text-sm font-semibold
                             text-[var(--primary-foreground)]
                             shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_10px_28px_-12px_rgba(16,185,129,0.65)]
                             transition-[filter] hover:brightness-105
                             disabled:cursor-not-allowed disabled:opacity-50
                             focus-visible:outline-none focus-visible:ring-2
                             focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2
                             focus-visible:ring-offset-[var(--pdp-card-bg)]"
                >
                  <motion.span
                    aria-hidden
                    className="inline-flex"
                    animate={reduce ? undefined : { x: [0, 3, 0] }}
                    transition={{
                      duration: 1.8,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  >
                    <Send className="size-4" />
                  </motion.span>
                  {t("sendMsg.send")}
                </motion.button>
              </motion.form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
