// features/support-dashboard/components/SendMssgt.tsx
import { useEffect, useState, type FormEvent } from "react";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
} from "framer-motion";
import { X, Send } from "lucide-react";
import { useTranslation } from "react-i18next";

const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;

type Props = {
  open: boolean;
  count: number;
  onClose: () => void;
  onSend?: (message: string) => void;
};

export default function SendMssgt({ open, count, onClose, onSend }: Props) {
  const { t } = useTranslation("supportDashboard");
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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const text = message.trim();
    if (!text) return;
    onSend?.(text);
    onClose();
  };

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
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
              initial={reduce ? false : { opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.97 }
              }
              transition={SPRING}
              className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl
                         border border-[var(--pdp-card-border)]
                         bg-[var(--pdp-card-bg)]
                         shadow-[0_24px_80px_-24px_rgba(0,0,0,0.7)]
                         ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute -left-20 -top-24 -z-10 size-64 rounded-full bg-emerald-400/15 blur-3xl"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
              />

              <div className="flex items-center justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
                <h2
                  id="send-msg-title"
                  className="min-w-0 break-words text-lg font-extrabold tracking-tight text-[var(--foreground)] sm:text-xl"
                >
                  {t("sendMsg.title", { count })}
                </h2>
                <motion.button
                  type="button"
                  onClick={onClose}
                  aria-label={t("sendMsg.close")}
                  whileHover={reduce ? undefined : { scale: 1.08 }}
                  whileTap={{ scale: 0.94 }}
                  transition={SPRING}
                  className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg
                             text-[var(--pdp-stat-fg-muted)]
                             transition-colors hover:bg-white/5 hover:text-[var(--foreground)]"
                >
                  <X className="size-5" aria-hidden />
                </motion.button>
              </div>

              <form
                onSubmit={handleSubmit}
                className="space-y-4 px-5 pb-5 pt-4 sm:px-6 sm:pb-6"
              >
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

                <motion.button
                  type="submit"
                  disabled={!message.trim()}
                  whileHover={reduce || !message.trim() ? undefined : { y: -2 }}
                  whileTap={message.trim() ? { scale: 0.97 } : undefined}
                  transition={{ type: "spring", stiffness: 350, damping: 24 }}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2
                             rounded-xl bg-[var(--primary)] px-5 py-3 text-sm font-semibold
                             text-[var(--primary-foreground)]
                             shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_10px_28px_-12px_rgba(16,185,129,0.65)]
                             transition-[filter] hover:brightness-105
                             disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="size-4" aria-hidden />
                  {t("sendMsg.send")}
                </motion.button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
