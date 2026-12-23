import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  Bell,
  CircleHelp,
  Menu,
  Building2,
  CalendarRange,
  ChevronDown,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { LanguageSwitcher } from "../../../shared/ui/LanguageSwitcher";
import { ThemeToggle } from "../../../shared/ui/Theme/ThemeToggle";
import { useAuthStore } from "../../../shared/store/auth/useAuthStore";
import { Link } from "react-router-dom";

export interface DirectorHeaderProps {
  onOpenMobileMenu: () => void;
  isMobileOpen: boolean;
}

const SPRING = { type: "spring", stiffness: 400, damping: 26 } as const;

const PERIODS = [
  { value: "7d", label: "Oxirgi 7 kun" },
  { value: "30d", label: "Oxirgi 30 kun" },
  { value: "90d", label: "Oxirgi 90 kun" },
];

export function DirectorHeader({
  onOpenMobileMenu,
  isMobileOpen,
}: DirectorHeaderProps) {
  const { t } = useTranslation();
  const reduce = useReducedMotion() ?? false;
  const user = useAuthStore((s) => s.user);

  const [period, setPeriod] = useState("30d");
  const [branch, setBranch] = useState("all");
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const fullName = user?.full_name || "Azizbek Karimov";
  const initials = fullName
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <motion.header
      initial={reduce ? false : { y: -12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 240, damping: 26 }}
      className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3
                 border-b border-[var(--border)]
                 bg-[var(--background)]/80 backdrop-blur-xl backdrop-saturate-150
                 px-4 sm:gap-4 sm:px-6 lg:px-8"
    >
      {/* LEFT */}
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <motion.button
          type="button"
          onClick={onOpenMobileMenu}
          whileHover={reduce ? undefined : { scale: 1.05 }}
          whileTap={reduce ? undefined : { scale: 0.95 }}
          transition={SPRING}
          className="lg:hidden inline-flex items-center justify-center rounded-[12px]
                     border border-[var(--border)] bg-[var(--card)]
                     p-2 text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
          aria-label={t("common.openMenu", "Открыть меню")}
          aria-controls="app-sidebar"
          aria-expanded={isMobileOpen}
        >
          <Menu className="h-5 w-5" />
        </motion.button>

        {/* Period select */}
        <div className="relative">
          <CalendarRange className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="appearance-none rounded-[12px] border border-[var(--border)]
                       bg-[var(--card)] py-2 pl-9 pr-8 text-xs sm:text-sm
                       text-[var(--foreground)] outline-none
                       focus:border-[#00B533] focus:ring-2 focus:ring-[#00B533]/20"
            aria-label="Период"
          >
            {PERIODS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
        </div>

        {/* Branch select */}
        <div className="relative hidden sm:block">
          <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
          <select
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            className="appearance-none rounded-[12px] border border-[var(--border)]
                       bg-[var(--card)] py-2 pl-9 pr-8 text-xs sm:text-sm
                       text-[var(--foreground)] outline-none
                       focus:border-[#00B533] focus:ring-2 focus:ring-[#00B533]/20"
            aria-label="Филиал"
          >
            <option value="all">Barcha filiallar</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
        </div>
      </div>

      {/* RIGHT */}
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <div className="hidden sm:flex items-center gap-1.5">
          <LanguageSwitcher />
          <ThemeToggle />
        </div>

        <Link to="/director/notification">
          <button
            type="button"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-[12px]
                     border border-[var(--border)] bg-[var(--card)]
                     text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            aria-label={t("common.notifications", "Уведомления")}
          >
            <Bell className="h-4 w-4" />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.8)]" />
          </button>
        </Link>

        <button
          type="button"
          className="inline-flex h-9 w-9 items-center justify-center rounded-[12px]
                     border border-[var(--border)] bg-[var(--card)]
                     text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
          aria-label="Yordam"
        >
          <CircleHelp className="h-4 w-4" />
        </button>

        <span
          aria-hidden
          className="hidden sm:block h-6 w-px bg-[var(--border)] mx-1"
        />

        {/* Profile */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen((v) => !v)}
            className="flex items-center gap-2 rounded-[12px] px-1.5 py-1
                       hover:bg-[var(--card)] transition-colors"
            aria-haspopup="menu"
            aria-expanded={profileOpen}
          >
            <span
              className="inline-flex size-9 items-center justify-center rounded-full
                             bg-[#00b533]/15 text-[#00b533] font-bold text-xs
                             ring-1 ring-inset ring-[#00b533]/30"
            >
              {initials}
            </span>
            <span className="hidden sm:flex flex-col items-start leading-tight">
              <span className="text-sm font-semibold text-[var(--foreground)]">
                {fullName}
              </span>
              <span className="text-[11px] text-[var(--muted-foreground)]">
                Bosh direktor
              </span>
            </span>
            <ChevronDown className="hidden sm:block h-4 w-4 text-[var(--muted-foreground)]" />
          </button>

          {profileOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-48 rounded-[12px] border border-[var(--border)]
                         bg-[var(--card)] p-1 shadow-lg"
            >
              <a
                role="menuitem"
                href="/director/profile"
                className="block rounded-lg px-3 py-2 text-sm hover:bg-[var(--muted)]"
              >
                Profil
              </a>
              <a
                role="menuitem"
                href="/director/settings"
                className="block rounded-lg px-3 py-2 text-sm hover:bg-[var(--muted)]"
              >
                Sozlamalar
              </a>
            </div>
          )}
        </div>
      </div>
    </motion.header>
  );
}
