// StudentHeader.tsx
import { motion, useReducedMotion } from "motion/react";
import { Menu, Bell, MessageCircle, User } from "lucide-react";
import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";
import { LanguageSwitcher } from "../../../shared/ui/LanguageSwitcher";
import { ThemeToggle } from "../../../shared/ui/Theme/ThemeToggle";
import { Link } from "react-router-dom";
import { useStudentProfileQuery } from "../../../shared/api/queries/student.queries";
import { NotificationBadge } from "../../../components/noitifactionBadge/NotificationBadge";
import { useNotificationsWs } from "../../../shared/hooks/useNotificationsWs";

export interface StudentHeaderProps {
  onOpenMobileMenu: () => void;
  isMobileOpen: boolean;
}

const SPRING = { type: "spring", stiffness: 400, damping: 26 } as const;

export function StudentHeader({
  onOpenMobileMenu,
  isMobileOpen,
}: StudentHeaderProps) {
  const { t, ready } = useLazyTranslation("header");
  const reduce = useReducedMotion() ?? false;
  const { data: profile } = useStudentProfileQuery();

  // Один WS на всё приложение (хедер всегда смонтирован)
  useNotificationsWs();

  return (
    <motion.header
      initial={reduce ? false : { y: -12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 240, damping: 26 }}
      className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3
                 border-b border-[var(--border)]
                 bg-[var(--background)]/80
                 backdrop-blur-xl backdrop-saturate-150
                 px-4 sm:gap-4 sm:px-6 lg:px-8
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_1px_0_rgba(0,0,0,0.04)]"
    >
      {/* ── LEFT: menu ── */}
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <motion.button
          type="button"
          onClick={onOpenMobileMenu}
          whileHover={reduce ? undefined : { scale: 1.05 }}
          whileTap={reduce ? undefined : { scale: 0.95 }}
          transition={SPRING}
          className="lg:hidden inline-flex items-center justify-center rounded-[12px]
                     border border-[var(--border)] bg-[var(--card)]
                     ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                     shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(0,0,0,0.10)]
                     p-2 text-[var(--muted-foreground)] transition-colors
                     hover:text-[var(--foreground)]
                     focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00B533]"
          aria-label={t("common.openMenu", "Открыть меню")}
          aria-controls="app-sidebar"
          aria-expanded={isMobileOpen}
        >
          <Menu className="h-5 w-5" />
        </motion.button>
      </div>

      {/* ── RIGHT: actions ── */}
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <div className="hidden sm:flex items-center gap-1.5">
          <LanguageSwitcher />
          <ThemeToggle />
        </div>

        <span
          aria-hidden
          className="hidden sm:block h-6 w-px bg-[var(--border)] mx-1"
        />

        <Link
          to="/notifications"
          className="relative inline-flex h-9 w-9 items-center justify-center rounded-[12px]
                     border border-transparent text-[var(--muted-foreground)]
                     transition-[border-color,background-color,color,box-shadow] duration-300
                     hover:border-[var(--border)] hover:bg-[var(--card)]
                     hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.10)]
                     hover:text-[var(--foreground)]
                     focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00B533]"
          aria-label={t("common.notifications", "Уведомления")}
        >
          <Bell className="h-4 w-4" />
          <NotificationBadge />
        </Link>

        <Link
          to="/chat"
          className="inline-flex h-9 w-9 items-center justify-center rounded-[12px]
                     border border-transparent text-[var(--muted-foreground)]
                     transition-[border-color,background-color,color,box-shadow] duration-300
                     hover:border-[var(--border)] hover:bg-[var(--card)]
                     hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.10)]
                     hover:text-[var(--foreground)]
                     focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00B533]"
          aria-label={t("common.chat", "Чат")}
        >
          <MessageCircle className="h-4 w-4" />
        </Link>

        <Link
          to="/profile"
          className="ml-1 inline-flex size-10 items-center justify-center overflow-hidden rounded-[14px]
             bg-[#00b533]/10 text-[#00b533]
             ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
             shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.08)]
             transition-colors hover:bg-[#00b533]/15
             focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00B533]"
          aria-label={t("common.profile", "Профиль")}
        >
          {profile?.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={profile.name || ""}
              className="size-full object-cover"
            />
          ) : (
            <User className="size-5" />
          )}
        </Link>
      </div>
    </motion.header>
  );
}
