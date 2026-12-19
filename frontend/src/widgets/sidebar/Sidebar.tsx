import { memo, useEffect } from "react";
import { Link } from "react-router-dom";
import { X, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useLazyTranslation } from "../../shared/config/i18n/useLazyTranslation";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { cn } from "../../shared/utils/cn";
import { AnimatedLogo } from "./ui/AnimatedLogo";
import { NavItem } from "./ui/NavItems";
import type { SidebarNavItem } from "./config/types";

const SMOOTH_TRANSITION =
  "transition-all duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)]";
const EASE = [0.22, 1, 0.36, 1] as const;

export interface SidebarShellProps {
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  isDesktopCollapsed: boolean;
  onToggleDesktop: () => void;
  items: SidebarNavItem[];
  homePath: string;
  brandBadge?: string;
  footer?: React.ReactNode;
  /** i18n namespace для общих надписей сайдбара */
  ns?: string;
  className?: string;
}

export const Sidebar = memo(function Sidebar({
  isMobileOpen,
  onCloseMobile,
  isDesktopCollapsed,
  onToggleDesktop,
  items,
  homePath,
  brandBadge,
  footer,
  ns = "sidebar",
  className,
}: SidebarShellProps) {
  const reduce = useReducedMotion() ?? false;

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

  const { t, ready } = useLazyTranslation("sidebar");

  if (!ready) {
    return (
      <aside className="w-64 shrink-0 border-r border-[var(--settings-border)] bg-[var(--settings-card)]" />
    );
  }

  return (
    <>
      <div
        onClick={onCloseMobile}
        aria-hidden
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
        aria-label={t("navAria")}
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col justify-between overflow-x-hidden",
          "bg-[var(--pdp-sidebar-bg)] border-r border-[var(--pdp-sidebar-border)] p-3",
          "will-change-[transform,width]",
          SMOOTH_TRANSITION,
          "w-64",
          isMobileOpen ? "translate-x-0" : "-translate-x-full",
          "lg:static lg:translate-x-0",
          isDesktopCollapsed ? "lg:w-16" : "lg:w-64",
          className,
        )}
      >
        <div className="space-y-6">
          <div className="relative flex items-center justify-between px-0.5 pt-1 min-h-[36px]">
            <Link to={homePath}>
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
                  <div className="flex items-center gap-2">
                    <div className="font-heading text-lg font-extrabold leading-none text-[var(--pdp-sidebar-fg-hover)]">
                      PDP
                    </div>
                    {brandBadge && (
                      <span
                        className="inline-flex items-center rounded-md px-1.5 py-0.5
                                       text-[9px] font-bold tracking-wider uppercase leading-none
                                       bg-[#00b533] text-white shadow-[0_0_10px_rgba(0,181,51,0.45)]"
                      >
                        {brandBadge}
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] tracking-widest uppercase mt-1 truncate text-[var(--pdp-sidebar-fg)]">
                    {t("portalName")}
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
              className="lg:hidden p-1.5 rounded-lg text-[var(--pdp-sidebar-fg)] hover:text-[var(--pdp-hover-fg)]"
              aria-label={t("closeMenu")}
            >
              <X className="h-5 w-5" aria-hidden />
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
                SMOOTH_TRANSITION,
                isDesktopCollapsed &&
                  "lg:absolute lg:inset-0 lg:w-full lg:h-full lg:opacity-0 lg:hover:opacity-100 lg:bg-[var(--pdp-sidebar-bg)]/90",
              )}
              aria-label={isDesktopCollapsed ? t("expand") : t("collapse")}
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
            {items.map(({ labelKey, path, icon: Icon, badge }) => (
              <motion.div key={path} variants={itemVariants}>
                <NavItem
                  to={path}
                  label={t(labelKey)}
                  Icon={Icon}
                  badge={
                    typeof badge === "number"
                      ? t("badgeNew", { count: badge })
                      : badge
                  }
                  collapsed={isDesktopCollapsed}
                  onClick={onCloseMobile}
                />
              </motion.div>
            ))}
          </motion.nav>
        </div>

        {footer && <div className="mt-4 relative">{footer}</div>}
      </aside>
    </>
  );
});
