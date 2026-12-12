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
      className={`pdp-focus relative grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border bg-[var(--card)] transition-[border-color,box-shadow] duration-500 active:scale-95 ${
        dark
          ? "border-[var(--primary)]/50 shadow-[0_0_22px_-4px_rgba(0,181,51,0.55)]"
          : "border-[var(--border)] hover:border-[var(--foreground)]/40"
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-7 overflow-visible"
        style={{
          transform: dark ? "rotate(-35deg)" : "rotate(0deg)",
          transition: `transform 700ms ${EASE}`,
        }}
        aria-hidden
      >
        <defs>
          {/* Затмение: чёрный круг вырезает диск и оставляет полумесяц */}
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
              }}
            />
          </mask>
        </defs>

        {/* Лучи: втягиваются и закручиваются */}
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

        {/* Диск: солнце / полумесяц */}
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

        {/* Звёзды в пустоте, вырезанной затмением */}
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
    </button>
  );
}
