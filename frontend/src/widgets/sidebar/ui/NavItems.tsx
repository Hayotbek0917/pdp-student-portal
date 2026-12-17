import { useRef } from "react";
import { NavLink } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "../../../shared/utils/cn";

const SMOOTH_TRANSITION =
  "transition-all duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)]";

export function NavItem({
  to,
  label,
  Icon,
  badge,
  collapsed,
  onClick,
}: {
  to: string;
  label: string;
  Icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  badge?: string | number;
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
              aria-hidden
              className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                         -translate-x-full group-hover:translate-x-[320%]
                         transition-transform duration-[900ms]
                         bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent"
            />
          )}
          <span className="relative grid place-items-center shrink-0">
            {isActive && !reduce && (
              <motion.span
                aria-hidden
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
              className="h-4 w-4 shrink-0 relative transition-transform duration-300 ease-out
                         group-hover:scale-110 group-hover:-rotate-6"
              aria-hidden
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

          {badge !== undefined && badge !== null && (
            <span
              className={cn(
                "ml-auto inline-flex items-center justify-center rounded-full text-[10px] font-bold leading-none",
                "bg-[#00b533]/15 text-[#00b533] ring-1 ring-inset ring-[#00b533]/25",
                "px-1.5 py-0.5 shrink-0",
                SMOOTH_TRANSITION,
                collapsed ? "lg:hidden" : "lg:opacity-100",
              )}
            >
              {badge}
            </span>
          )}

          {!collapsed && !reduce && badge === undefined && (
            <span
              aria-hidden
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
