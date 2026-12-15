import { memo, useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  MessageSquareMore,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { SIDEBAR_NAV_ITEMS } from "./sidebar.config";
import { Button } from "../../shared/ui/Button/Button"; // Yo'lni o'zingiznikiga moslang

import { cn } from "../../shared/utils/cn";
import logo from "../../shared/assets/logos/logo.png";
import { useSupportStore } from "../../shared/store/supportModal/useSupportModal";

interface SidebarProps {
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  isDesktopCollapsed: boolean;
  onToggleDesktop: () => void;
}

const SMOOTH_TRANSITION =
  "transition-all duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)]";
const TypewriterText = ({
  text,
  delay = 0,
  onComplete,
}: {
  text: string;
  delay?: number;
  onComplete?: () => void;
}) => {
  const [displayed, setDisplayed] = useState("");
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const startTimer = setTimeout(() => setStarted(true), delay);
    return () => clearTimeout(startTimer);
  }, [delay]);

  useEffect(() => {
    if (!started) return;
    let i = 0;
    const interval = setInterval(() => {
      setDisplayed(text.slice(0, i + 1));
      i++;
      if (i >= text.length) {
        clearInterval(interval);
        if (onComplete) setTimeout(onComplete, 4000); // Tugagandan so'ng 2 soniya kutish
      }
    }, 50); // Har bir harf orasidagi vaqt (ms)
    return () => clearInterval(interval);
  }, [started, text, onComplete]);

  return <>{displayed}</>;
};

const EASE = [0.22, 1, 0.36, 1] as const;

function AnimatedLogo({
  src = logo,
  alt = "",
  size = 32,
  reduce,
}: {
  src?: string;
  alt?: string;
  size?: number;
  reduce: boolean;
}) {
  return (
    <motion.div
      whileHover={reduce ? undefined : { scale: 1.1, rotate: -6 }}
      whileTap={reduce ? undefined : { scale: 0.94 }}
      transition={{ duration: 0.3, ease: EASE }}
      className="relative grid place-items-center shrink-0 rounded-full
                 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-nav-active-fg)]"
      style={{ width: size, height: size }}
      aria-hidden={alt === "" ? true : undefined}
    >
      {!reduce && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full border border-[var(--pdp-logo-ring)]"
          animate={{ scale: [1, 1.35], opacity: [0.35, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeOut" }}
        />
      )}
      {!reduce && (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[-15%] rounded-full opacity-60
                     bg-[conic-gradient(from_0deg,transparent_0deg,transparent_300deg,var(--pdp-logo-glow)_360deg)]"
          animate={{ rotate: 360 }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        />
      )}
      <motion.div
        className="relative z-10 grid place-items-center w-full h-full"
        animate={reduce ? undefined : { scale: [1, 1.04, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <img
          src={src}
          alt={alt}
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="rounded-full object-cover select-none w-full h-full
                     transition-transform duration-300 ease-out
                     group-hover:scale-110 group-hover:-rotate-6"
        />
      </motion.div>
      {!reduce && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 rounded-full blur-md bg-[var(--pdp-logo-glow)]"
        />
      )}
    </motion.div>
  );
}

function NavItem({
  to,
  label,
  Icon,
  collapsed,
  onClick,
}: {
  to: string;
  label: string;
  Icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  collapsed: boolean;
  onClick: () => void;
}) {
  const reduce = useReducedMotion() ?? false;
  const ref = useRef<HTMLAnchorElement>(null);

  return (
    <NavLink
      ref={ref}
      to={to}
      onClick={onClick}
      title={collapsed ? label : undefined}
      className={({ isActive }) =>
        cn(
          "group relative flex items-center overflow-hidden rounded-xl px-[11px] py-2.5 text-sm font-medium",
          "transition-colors duration-200",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-nav-active-fg)]",
          isActive
            ? "bg-[var(--pdp-nav-active-bg)] dark:bg-[#0e2a1b] text-[var(--pdp-nav-active-fg)] dark:text-[#e7eaeb]"
            : "text-[var(--pdp-sidebar-fg)] hover:bg-[var(--pdp-nav-hover-bg)] hover:text-[var(--pdp-hover-fg)]",
        )
      }
    >
      {({ isActive }) => (
        <>
          {!reduce && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                         -translate-x-full group-hover:translate-x-[320%]
                         transition-transform duration-[900ms]
                         bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent"
            />
          )}
          <span className="relative grid place-items-center shrink-0">
            {isActive && !reduce && (
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 rounded-md border border-[var(--pdp-logo-ring)]"
                animate={{ scale: [1, 1.55], opacity: [0.35, 0] }}
                transition={{
                  duration: 2.4,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
              />
            )}
            <Icon
              className={cn(
                "h-4 w-4 shrink-0 relative transition-transform duration-300 ease-out",
                "group-hover:scale-110 group-hover:-rotate-6",
              )}
              aria-hidden={true}
            />
          </span>
          <span
            className={cn(
              "whitespace-nowrap overflow-hidden",
              SMOOTH_TRANSITION,
              collapsed
                ? "lg:ml-0 lg:max-w-0 lg:opacity-0"
                : "ml-3 lg:max-w-[180px] font-bold lg:opacity-100",
            )}
          >
            {label}
          </span>
          {!collapsed && !reduce && (
            <span
              aria-hidden="true"
              className="ml-auto hidden lg:grid place-items-center h-4 w-4 rounded-full
                         opacity-0 bg-transparent text-[var(--pdp-sidebar-fg)]
                         transition-all duration-300
                         group-hover:opacity-100
                         group-hover:bg-[var(--pdp-nav-active-fg)]
                         group-hover:text-[var(--pdp-sidebar-bg)]"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-2.5 w-2.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
              >
                <path
                  d="M9 6l6 6-6 6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          )}
        </>
      )}
    </NavLink>
  );
}

export const Sidebar = memo(function Sidebar({
  isMobileOpen,
  onCloseMobile,
  isDesktopCollapsed,
  onToggleDesktop,
}: SidebarProps) {
  const { t } = useTranslation("sidebar");
  const reduce = useReducedMotion() ?? false;
  const [showFirst, setShowFirst] = useState(true);
  const [showSecond, setShowSecond] = useState(false);

  const openSupport = useSupportStore((state) => state.openSupport);

  useEffect(() => {
    if (!isMobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseMobile();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isMobileOpen, onCloseMobile]);

  const listVariants: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.07, delayChildren: 0.12 } },
  };
  const itemVariants: Variants = {
    hidden: { opacity: 0, x: -18 },
    show: { opacity: 1, x: 0, transition: { duration: 0.5, ease: EASE } },
  };

  return (
    <>
      <div
        onClick={onCloseMobile}
        aria-hidden="true"
        className={cn(
          "fixed inset-0 z-40 pdp-mobile-overlay lg:hidden",
          "transition-opacity duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
          isMobileOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none",
        )}
      />
      <aside
        id="app-sidebar"
        aria-label={t("t.navAria", "Main navigation")}
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col justify-between overflow-x-hidden",
          "bg-[var(--pdp-sidebar-bg)] border-r border-[var(--pdp-sidebar-border)] p-3",
          "will-change-[transform,width]",
          SMOOTH_TRANSITION,
          "w-64",
          isMobileOpen ? "translate-x-0" : "-translate-x-full",
          "lg:static lg:translate-x-0",
          isDesktopCollapsed ? "lg:w-16" : "lg:w-64",
        )}
      >
        <div className="space-y-6">
          <div className="relative flex items-center justify-between px-0.5 pt-1 min-h-[36px]">
            <Link to="/dashboard">
              <div className="flex items-center gap-2.5 min-w-0">
                <AnimatedLogo reduce={reduce} size={32} />
                <div
                  className={cn(
                    "min-w-0 overflow-hidden whitespace-nowrap",
                    SMOOTH_TRANSITION,
                    isDesktopCollapsed
                      ? "lg:w-0 lg:opacity-0 lg:pointer-events-none"
                      : "lg:w-36 lg:opacity-100",
                  )}
                >
                  <div className="font-heading text-lg font-extrabold leading-none text-[var(--pdp-sidebar-fg-hover)]">
                    PDP
                  </div>
                  <div className="text-[10px] tracking-widest uppercase mt-1 truncate text-[var(--pdp-sidebar-fg)]">
                    {t("t.portalName", "Academy")}
                  </div>
                </div>
              </div>
            </Link>
            <motion.button
              type="button"
              onClick={onCloseMobile}
              whileHover={reduce ? undefined : { scale: 1.1, rotate: 90 }}
              whileTap={reduce ? undefined : { scale: 0.9 }}
              transition={{ duration: 0.25, ease: EASE }}
              className="lg:hidden p-1.5 rounded-lg text-[var(--pdp-sidebar-fg)] hover:text-[var(--pdp-hover-fg)]
                         focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-nav-active-fg)]"
              aria-label={t("common.closeMenu", "Закрыть меню")}
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </motion.button>
            <motion.button
              type="button"
              onClick={onToggleDesktop}
              whileHover={reduce ? undefined : { scale: 1.08 }}
              whileTap={reduce ? undefined : { scale: 0.92 }}
              transition={{ duration: 0.25, ease: EASE }}
              className={cn(
                "hidden lg:inline-flex items-center justify-center p-1.5 rounded-lg shrink-0 cursor-pointer",
                "text-[var(--pdp-sidebar-fg)] hover:text-[var(--pdp-hover-fg)] hover:bg-[var(--pdp-nav-hover-bg)]",
                "focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pdp-nav-active-fg)]",
                SMOOTH_TRANSITION,
                isDesktopCollapsed &&
                  "lg:absolute lg:inset-0 lg:w-full lg:h-full lg:opacity-0 lg:hover:opacity-100 lg:bg-[var(--pdp-sidebar-bg)]/90",
              )}
              aria-label={
                isDesktopCollapsed
                  ? t("t.expand", "Развернуть меню")
                  : t("t.collapse", "Свернуть меню")
              }
            >
              {isDesktopCollapsed ? (
                <PanelLeftOpen className="h-5 w-5" />
              ) : (
                <PanelLeftClose className="h-5 w-5" />
              )}
            </motion.button>
          </div>

          <motion.nav
            className="space-y-1"
            variants={listVariants}
            initial={reduce ? false : "hidden"}
            animate="show"
          >
            {SIDEBAR_NAV_ITEMS.map(({ labelKey, path, icon: Icon }, i) => (
              <motion.div key={path} variants={itemVariants}>
                <NavItem
                  to={path}
                  label={t(labelKey)}
                  Icon={Icon}
                  collapsed={isDesktopCollapsed}
                  onClick={onCloseMobile}
                  {...{ "data-index": i }}
                />
              </motion.div>
            ))}
          </motion.nav>
        </div>

        {/* PASTKI QISM - TUGMA VA SUZUVCHI MATN */}
        <div className="mt-4 relative">
          {/* SUZUVCHI MATN VA STRELKA */}
          {!isDesktopCollapsed && (
            <motion.div
              className="absolute -top-20 left-22 -translate-x-1/2 pointer-events-none select-none z-20 flex flex-col items-center justify-center w-[200px]"
              animate={{
                y: [0, -6, 0],
                rotate: [-1, 1, -1],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <div
                // MATN RANGI #00b533 (YASHIL) QILINDI
                className="text-center text-[#26ae4d] text-[15px] font-bold tracking-wide leading-tight
                   drop-shadow-[0_0_5px_rgba(0,181,51,0.3)]"
                style={{
                  height: "30px",
                }}
              >
                {showFirst && (
                  <TypewriterText
                    text={t(
                      "supportPrompt1",
                      "Yangi funksiya taklif qilmoqchimisiz?",
                    )}
                    delay={500}
                    onComplete={() => {
                      setShowFirst(false);
                      setShowSecond(true);
                    }}
                  />
                )}
                {showSecond && (
                  <TypewriterText
                    text={t("supportPrompt2", "Nimadir tushunarsizmi?")}
                    delay={300}
                  />
                )}
              </div>

              <svg
                width="40"
                height="35"
                viewBox="0 0 40 40"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                // STRELKA RANGI #00b533 (YASHIL) QILINDI
                className="text-[#00b533] mt-1 ml-8 drop-shadow-[0_0_3px_rgba(0,181,51,0.4)]"
              >
                <path
                  d="M5 5C15 5 25 15 25 30M25 30L16 25M25 30L34 22"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </motion.div>
          )}

          {/* TUGMA - BUTTON.TSX DAN FOYDALANILDI */}
          <Button
            onClick={openSupport}
            variant="primary" // Sizning Button.tsx dagi asosiy yashil dizayn
            className="w-full flex items-center justify-center gap-2 py-3 text-sm font-semibold rounded-xl shadow-lg"
          >
            <MessageSquareMore className="h-5 w-5 shrink-0" />
            <span
              className={cn(
                "whitespace-nowrap overflow-hidden",
                SMOOTH_TRANSITION,
                isDesktopCollapsed ? "lg:hidden" : "block",
              )}
            >
              {t("support", "Bizga yozing")}
            </span>
          </Button>
        </div>
      </aside>
    </>
  );
});
