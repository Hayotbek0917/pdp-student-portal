// SupportChat.tsx
import { motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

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

export function SupportChat({ chats }: Props) {
  const { t } = useTranslation("supportDashboard");
  const reduce = useReducedMotion() ?? false;

  return (
    <section className="min-w-0 rounded-3xl border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-[var(--foreground)] sm:text-lg">
          {t("chat.title")}
        </h2>
        <Link
          to="/chat"
          className="shrink-0 text-sm font-semibold text-[#10b981] transition-[filter] hover:brightness-110"
        >
          {t("chat.viewAll")} →
        </Link>
      </div>

      <div className="space-y-3">
        {chats.map((chat, i) => (
          <motion.div
            key={chat.id}
            initial={reduce ? false : { opacity: 0, y: 20, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ ...SPRING, delay: Math.min(i, 6) * 0.07 }}
            whileHover={reduce ? undefined : { y: -3 }}
            className="group relative overflow-hidden rounded-2xl
                       border border-[var(--pdp-card-border)]
                       bg-[var(--pdp-card-bg)] p-4
                       transition-colors duration-300
                       hover:border-[#10b981]/40"
          >
            {!reduce && (
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-0
                           transition-opacity duration-300 group-hover:opacity-10
                           bg-[radial-gradient(280px_circle_at_50%_0%,#10b981,transparent)]"
              />
            )}

            <div className="relative">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="min-w-0 break-words text-sm font-bold text-[var(--foreground)] sm:text-base">
                  {chat.name}
                </h3>
                <span className="shrink-0 text-xs tabular-nums text-[var(--pdp-stat-fg-muted)]">
                  {chat.time}
                </span>
              </div>

              <p className="mt-1.5 line-clamp-2 break-words text-xs text-[var(--pdp-stat-fg-muted)] sm:text-sm">
                {chat.message}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
