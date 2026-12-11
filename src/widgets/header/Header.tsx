import { Menu, Search, Bell, User } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LanguageSwitcher } from "../../shared/ui/LanguageSwitcher";
import { ThemeToggle } from "../../shared/ui/Theme/ThemeToggle";
import { Link } from "react-router-dom";

interface HeaderProps {
  onOpenMobileMenu: () => void;
  isMobileOpen: boolean;
}

export function Header({ onOpenMobileMenu, isMobileOpen }: HeaderProps) {
  const { t } = useTranslation();

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--background)]/80 backdrop-blur-md px-4 sm:px-6 lg:px-8 h-16">
      <div className="flex items-center gap-3 flex-1 max-w-md">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00B533]"
          aria-label={t("common.openMenu", "Открыть меню")}
          aria-controls="app-sidebar"
          aria-expanded={isMobileOpen}
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Поиск */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted-foreground)]" />
          <input
            type="text"
            placeholder={t("common.search", "Qidirish...")}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] pl-9 pr-12 py-2 text-xs outline-none transition-colors focus:border-[#00B533] focus:ring-1 focus:ring-[#00B533]"
            aria-label={t("common.search", "Поиск")}
          />
          <kbd className="hidden sm:inline-block absolute right-2.5 top-1/2 -translate-y-1/2 rounded bg-[var(--muted)] px-1.5 py-0.5 text-[10px] text-[var(--muted-foreground)]">
            ⌘ K
          </kbd>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <LanguageSwitcher />
        <ThemeToggle />
        <Link
          to="/notifications"
          className="p-2 rounded-xl border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer inline-flex items-center justify-center"
          aria-label={t("common.notifications", "Уведомления")}
        >
          <Bell className="h-4 w-4" />
        </Link>

        <Link to="/profile">
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
            aria-label={t("common.profile", "Профиль")}
          >
            <User className="h-4 w-4" />
          </button>
        </Link>
      </div>
    </header>
  );
}
