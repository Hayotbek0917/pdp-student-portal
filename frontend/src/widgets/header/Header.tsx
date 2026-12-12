import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Menu, Search, Bell, User, MessageCircle, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LanguageSwitcher } from "../../shared/ui/LanguageSwitcher";
import { ThemeToggle } from "../../shared/ui/Theme/ThemeToggle";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";

interface HeaderProps {
  onOpenMobileMenu: () => void;
  isMobileOpen: boolean;
}

export function Header({ onOpenMobileMenu, isMobileOpen }: HeaderProps) {
  const { t } = useTranslation();
  const reduce = useReducedMotion() ?? false;

  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // ⌘K / Ctrl+K — фокус на поиск
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <motion.header
      initial={{ y: -12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 240, damping: 26 }}
      className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--background)]/80 px-4 backdrop-blur-md sm:gap-4 sm:px-6 lg:px-8"
    >
      {/* ── LEFT: menu + search ── */}
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden inline-flex items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--card)] p-2 text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00B533]"
          aria-label={t("common.openMenu", "Открыть меню")}
          aria-controls="app-sidebar"
          aria-expanded={isMobileOpen}
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Поиск — главный элемент */}
        <motion.div
          whileFocus={reduce ? undefined : { scale: 1.01 }}
          className="group relative min-w-0 flex-1 max-w-md"
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)] transition-colors group-focus-within:text-[#00B533]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("common.search", "Qidirish...")}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] py-2 pl-9 pr-16 text-xs outline-none transition-all duration-200 focus:border-[#00B533] focus:ring-2 focus:ring-[#00B533]/20 sm:text-sm"
            aria-label={t("common.search", "Поиск")}
          />
          <div className="absolute inset-y-0 right-2 flex items-center gap-1">
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                aria-label={t("common.clear", "Очистить")}
                className="rounded-md p-1 text-[var(--muted-foreground)] transition-colors hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              <kbd className="hidden sm:inline-flex items-center rounded bg-[var(--muted)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--muted-foreground)] tabular-nums">
                ⌘ K
              </kbd>
            )}
          </div>
        </motion.div>
      </div>

      {/* ── RIGHT: actions ── */}
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <div className="hidden sm:flex items-center gap-1.5">
          <LanguageSwitcher />
          <ThemeToggle />
        </div>

        {/* Divider */}
        <span
          aria-hidden
          className="hidden sm:block h-6 w-px bg-[var(--border)] mx-1"
        />

        <Link
          to="/notifications"
          className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-transparent text-[var(--muted-foreground)] transition-colors hover:border-[var(--border)] hover:bg-[var(--card)] hover:text-[var(--foreground)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00B533]"
          aria-label={t("common.notifications", "Уведомления")}
        >
          <Bell className="h-4 w-4" />
          {/* Dot notification indicator */}
          <span
            aria-hidden
            className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#00B533]"
          />
        </Link>
        <Link
          to="/chat"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-transparent text-[var(--muted-foreground)] transition-colors hover:border-[var(--border)] hover:bg-[var(--card)] hover:text-[var(--foreground)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00B533]"
          aria-label={t("common.chat", "Чат")}
        >
          <MessageCircle className="h-4 w-4" />
        </Link>

        <Link
          to="/profile"
          className="ml-1 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00B533]"
          aria-label={t("common.profile", "Профиль")}
        >
          <User className="h-4 w-4" />
        </Link>
      </div>
    </motion.header>
  );
}
