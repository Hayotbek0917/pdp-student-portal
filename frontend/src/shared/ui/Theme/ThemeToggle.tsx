import { useId } from "react";
import type { MouseEvent } from "react";
import { useThemeStore } from "../../store/theme/useThemeStore";

const RAYS = Array.from({ length: 8 }, (_, i) => i * 45);
const EASE = "cubic-bezier(0.22,1,0.36,1)";

export function ThemeToggle() {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const maskId = useId();

  const dark = theme === "dark";

  const handleToggle = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    toggleTheme({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={dark ? "Включить светлую тему" : "Включить тёмную тему"}
      onClick={handleToggle}
      className={`pdp-focus relative grid size-11 shrink-0 cursor-pointer place-items-center
                  rounded-full border
                  ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                  shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_2px_8px_rgba(0,0,0,0.12)]
                  transition-[border-color,box-shadow,transform] duration-500
                  active:scale-95
                  ${
                    dark
                      ? "border-[var(--primary)]/50 bg-[var(--card)] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_0_22px_-4px_rgba(0,181,51,0.55)]"
                      : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--foreground)]/40"
                  }`}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-7 overflow-visible"
        style={{
          transform: dark ? "rotate(-35deg)" : "rotate(0deg)",
          transition: `transform 700ms ${EASE}`,
          willChange: "transform",
        }}
        aria-hidden
      >
        <defs>
          <mask id={maskId}>
            <rect width="24" height="24" fill="white" />
            <circle
              cx="12"
              cy="12"
              r="5.6"
              fill="black"
              style={{
                transform: dark
                  ? "translate(4.6px, -4.6px)"
                  : "translate(15px, -15px)",
                transition: `transform 700ms ${EASE}`,
                willChange: "transform",
              }}
            />
          </mask>

          <radialGradient id={`${maskId}-glow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.55" />
            <stop offset="60%" stopColor="var(--primary)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g
          stroke={dark ? "var(--primary)" : "var(--foreground)"}
          strokeWidth="1.5"
          strokeLinecap="round"
          style={{
            transformOrigin: "12px 12px",
            transform: dark
              ? "rotate(120deg) scale(0.3)"
              : "rotate(0) scale(1)",
            opacity: dark ? 0 : 1,
            transition: `transform 700ms ${EASE}, opacity 400ms, stroke 500ms`,
            willChange: "transform, opacity",
          }}
        >
          {RAYS.map((a) => (
            <line
              key={a}
              x1="12"
              y1="2"
              x2="12"
              y2="4"
              transform={`rotate(${a} 12 12)`}
            />
          ))}
        </g>

        <circle
          cx="12"
          cy="12"
          r="6.4"
          mask={`url(#${maskId})`}
          style={{
            fill: dark ? "var(--primary)" : "var(--foreground)",
            filter: dark ? "drop-shadow(0 0 3px rgba(0,181,51,0.8))" : "none",
            transition: "fill 500ms, filter 500ms",
          }}
        />

        <g
          fill="var(--primary)"
          style={{
            opacity: dark ? 1 : 0,
            transition: `opacity 500ms ${dark ? "350ms" : "0ms"}`,
          }}
        >
          <circle cx="17.5" cy="6.5" r="0.9" />
          <circle cx="20" cy="11" r="0.55" />
          <circle cx="14.5" cy="3.8" r="0.55" />
        </g>
      </svg>

      {/* Soft ambient glow behind the icon in dark mode */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full opacity-0 transition-opacity duration-500"
        style={{
          background: dark
            ? "radial-gradient(circle at 50% 50%, rgba(0,181,51,0.35), transparent 70%)"
            : "transparent",
          opacity: dark ? 0.9 : 0,
        }}
      />
    </button>
  );
}
