// SupportChat.tsx
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { MessageSquare, ArrowRight, Clock } from "lucide-react";
import NumberFlow from "@number-flow/react";
import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";

export type ChatPreview = {
  id: string | number;
  name: string;
  /** "21:40" */
  time: string;
  message: string;
};

type Props = {
  chats: ChatPreview[];
};

const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export function SupportChat({ chats }: Props) {
  const { t, ready } = useLazyTranslation("supportDashboard");
  const reduce = useReducedMotion() ?? false;

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--y", `${e.clientY - rect.top}px`);
  };

  if (!ready) {
    return (
      <section className="min-w-0 rounded-3xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] p-4 sm:p-6">
        <div className="h-6 w-40 rounded bg-[var(--pdp-card-border)]/40 animate-pulse mb-4" />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-[88px] rounded-2xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] animate-pulse"
            />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="min-w-0 rounded-3xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] p-4 sm:p-6">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <motion.span
            initial={reduce ? false : { scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={SPRING}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--primary)]/10 text-[var(--primary)]"
            aria-hidden
          >
            <MessageSquare className="size-5" />
          </motion.span>
          <h2 className="min-w-0 break-words text-base font-bold text-[var(--foreground)] sm:text-lg">
            {t("chat.title")}
          </h2>
          <span className="inline-flex shrink-0 items-center rounded-full border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--pdp-stat-fg-muted)]">
            <NumberFlow value={chats.length} />
          </span>
        </div>
        <Link
          to="/chat"
          className="group/link inline-flex shrink-0 items-center gap-1 rounded-xl px-2 py-1 text-sm font-semibold text-[#10b981] transition-[filter] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10b981] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--pdp-card-bg)]"
        >
          {t("chat.viewAll")}
          <motion.span
            aria-hidden
            className="inline-flex"
            whileHover={reduce ? undefined : { x: 3 }}
            transition={SPRING}
          >
            <ArrowRight className="size-4" />
          </motion.span>
        </Link>
      </div>

      {/* Chat list */}
      <ul className="space-y-3">
        <AnimatePresence initial={false} mode="popLayout">
          {chats.map((chat, i) => (
            <motion.li
              key={chat.id}
              layout
              initial={reduce ? false : { opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                reduce
                  ? undefined
                  : {
                      opacity: 0,
                      x: 28,
                      scale: 0.96,
                      transition: { duration: 0.2 },
                    }
              }
              transition={{ ...SPRING, delay: Math.min(i, 6) * 0.07 }}
              whileHover={reduce ? undefined : { y: -4 }}
              onMouseMove={(e) =>
                handleMove(e as unknown as React.MouseEvent<HTMLDivElement>)
              }
              style={{ ["--x" as string]: "50%", ["--y" as string]: "50%" }}
              className="group relative list-none overflow-hidden rounded-2xl
                         border border-[var(--pdp-card-border)]
                         bg-[var(--pdp-card-bg)] p-4
                         transition-[border-color,box-shadow] duration-300
                         hover:border-[#10b981]/40
                         hover:shadow-[0_12px_32px_-14px_rgba(16,185,129,0.45)]"
            >
              {/* cursor spotlight */}
              {!reduce && (
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 opacity-0
                             transition-opacity duration-300 group-hover:opacity-100"
                  style={{
                    background:
                      "radial-gradient(200px circle at var(--x) var(--y), rgba(16,185,129,0.14), transparent 65%)",
                  }}
                />
              )}

              <div className="relative flex items-start gap-3">
                {/* Avatar */}
                <motion.span
                  aria-hidden
                  initial={reduce ? false : { scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{
                    ...SPRING,
                    delay: Math.min(i, 6) * 0.07 + 0.08,
                  }}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-xl
                             bg-[var(--primary)]/10 text-sm font-bold text-[var(--primary)]
                             ring-1 ring-[var(--pdp-card-border)]"
                >
                  {getInitials(chat.name)}
                </motion.span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="min-w-0 break-words text-sm font-bold text-[var(--foreground)] sm:text-base">
                      {chat.name}
                    </h3>
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs tabular-nums text-[var(--pdp-stat-fg-muted)]">
                      <Clock className="size-3" aria-hidden />
                      {chat.time}
                    </span>
                  </div>

                  <p className="mt-1.5 line-clamp-2 break-words text-xs text-[var(--pdp-stat-fg-muted)] sm:text-sm">
                    {chat.message}
                  </p>
                </div>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </section>
  );
}
