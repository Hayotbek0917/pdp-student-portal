import { useTranslation } from "react-i18next";
import { useEffect, useRef, useState } from "react";
import i18n from "i18next";
import { useAuthStore } from "../store/auth/useAuthStore";
import { loadRoleNamespaces, normalizeLang } from "../config/i18n/i18n";

const LANGS = [
  { code: "uz", name: "O‘zbekcha" },
  { code: "ru", name: "Русский" },
  { code: "en", name: "English" },
] as const;

const CSS = `
@keyframes pdp-meridian { 0% { transform: scaleX(1) } 50% { transform: scaleX(0.02) } 100% { transform: scaleX(1) } }
.pdp-globe ellipse { transform-box: fill-box; transform-origin: center; animation: pdp-meridian 9s linear infinite; }
.pdp-globe ellipse:nth-of-type(2) { animation-delay: -3s; }
.pdp-globe ellipse:nth-of-type(3) { animation-delay: -6s; }
.pdp-globe[data-fast="true"] ellipse { animation-duration: 0.9s; }
.pdp-switch:hover .pdp-globe ellipse { animation-duration: 3.5s; }
.pdp-switch:hover .pdp-globe[data-fast="true"] ellipse { animation-duration: 0.9s; }
@media (prefers-reduced-motion: reduce) { .pdp-globe ellipse { animation: none; } }
`;

export function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const [fast, setFast] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const current = i18n.language?.split("-")[0] ?? "en";

  const changeLang = async (next: "en" | "ru" | "uz") => {
    await i18n.changeLanguage(next);
    localStorage.setItem("pdp_lang", next);
    const role = useAuthStore.getState().role;
    if (role === "student" || role === "teacher") {
      await loadRoleNamespaces(normalizeLang(next), role);
    }
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="pdp-switch relative inline-block">
      <style>{CSS}</style>

      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Language"
        onClick={() => setOpen((v) => !v)}
        className={`pdp-focus relative grid size-11 cursor-pointer place-items-center rounded-full border transition-colors duration-300 ${
          open
            ? "border-[var(--primary)] bg-[var(--primary)] text-white shadow-[0_6px_20px_-6px_rgba(0,181,51,0.6)]"
            : "border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:border-[var(--primary)] hover:text-[var(--primary)]"
        }`}
      >
        <svg
          className="pdp-globe size-6"
          data-fast={fast}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        >
          <circle cx="12" cy="12" r="9.5" />
          <ellipse cx="12" cy="12" rx="9.5" ry="9.5" />
          <ellipse cx="12" cy="12" rx="9.5" ry="9.5" />
          <ellipse cx="12" cy="12" rx="9.5" ry="9.5" />
          <path d="M3 12h18" />
          <path d="M4.5 7.2h15M4.5 16.8h15" opacity="0.55" />
        </svg>

        <span
          aria-hidden
          className={`absolute -bottom-1 -right-1 grid h-[18px] min-w-[22px] place-items-center rounded-full px-1 text-[9px] font-extrabold leading-none ring-2 ring-[var(--background)] transition-colors duration-300 ${
            open
              ? "bg-white text-[var(--primary)]"
              : "bg-[var(--primary)] text-white"
          }`}
        >
          {current.toUpperCase()}
        </span>
      </button>

      <div
        role="listbox"
        aria-label="Language"
        className={`absolute right-0 top-full z-50 mt-2 w-44 origin-top-right rounded-2xl border border-[var(--border)] bg-[var(--card)] p-1.5 shadow-xl backdrop-blur-md transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          open
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
            : "pointer-events-none -translate-y-1 scale-95 opacity-0"
        }`}
      >
        {LANGS.map((lang) => {
          const isActive = lang.code === current;
          return (
            <button
              key={lang.code}
              type="button"
              role="option"
              aria-selected={isActive}
              tabIndex={open ? 0 : -1}
              onClick={() => changeLang(lang.code)}
              className={`pdp-focus flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                isActive
                  ? "bg-[var(--primary)]/10 font-semibold text-[var(--primary)]"
                  : "text-[var(--foreground)] hover:bg-[var(--border)]"
              }`}
            >
              <span>{lang.name}</span>
              <span
                className={`text-[11px] font-bold tracking-wider ${
                  isActive ? "" : "text-[var(--muted-foreground)]"
                }`}
              >
                {lang.code.toUpperCase()}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
