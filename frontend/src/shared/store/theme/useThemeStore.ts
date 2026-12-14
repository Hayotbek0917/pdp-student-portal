import { create } from "zustand";

type Theme = "light" | "dark";

interface ThemeState {
  theme: Theme;
  toggleTheme: (origin?: { x: number; y: number }) => void;
  setTheme: (theme: Theme) => void;
  initTheme: () => void;
}

type ViewTransitionDoc = Document & {
  startViewTransition?: (cb: () => void) => { ready: Promise<void> };
};

const getInitialTheme = (): Theme => {
  if (typeof window === "undefined") return "light";
  try {
    const stored = localStorage.getItem("pdp-theme");
    if (stored === "light" || stored === "dark") return stored;
  } catch {}
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

/* ---------- Мягкое раскрытие ---------- */

const DURATION = 1100;
const STEPS = 72;
const FEATHER_BASE = 28; // минимальная мягкость края, px
const FEATHER_RATIO = 0.24; // край растёт вместе с радиусом

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;

const softCircle = (x: number, y: number, r: number) => {
  const f = r === 0 ? 0 : FEATHER_BASE + r * FEATHER_RATIO;
  const solid = Math.max(0, r - f);
  return `radial-gradient(circle ${Math.max(r, 0.1).toFixed(1)}px at ${x}px ${y}px, #000 ${solid.toFixed(1)}px, transparent ${r.toFixed(1)}px)`;
};

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: "light",

  setTheme: (theme) => {
    set({ theme });
    if (typeof window !== "undefined") {
      document.documentElement.classList.toggle("dark", theme === "dark");
      try {
        localStorage.setItem("pdp-theme", theme);
      } catch {}
    }
  },

  toggleTheme: (origin) => {
    const next = get().theme === "dark" ? "light" : "dark";
    const apply = () => get().setTheme(next);
    const doc = document as ViewTransitionDoc;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!doc.startViewTransition || reduced || !origin) {
      apply();
      return;
    }

    // Радиус, при котором непрозрачная часть маски покрывает самый дальний угол
    const reach = Math.hypot(
      Math.max(origin.x, window.innerWidth - origin.x),
      Math.max(origin.y, window.innerHeight - origin.y),
    );
    const Rmax = ((reach + FEATHER_BASE) / (1 - FEATHER_RATIO)) * 1.02;

    const transition = doc.startViewTransition(apply);

    transition.ready
      .then(() => {
        // Новая тема проступает через размытый по краю круг
        const frames = Array.from({ length: STEPS + 1 }, (_, i) => {
          const t = i / STEPS;
          const img = softCircle(origin.x, origin.y, easeInOutCubic(t) * Rmax);
          return { maskImage: img, WebkitMaskImage: img, offset: t };
        });

        document.documentElement.animate(frames, {
          duration: DURATION,
          easing: "linear",
          fill: "both",
          pseudoElement: "::view-transition-new(root)",
        });

        // Старая тема чуть отступает назад и теряет резкость
        document.documentElement.animate(
          {
            transform: ["scale(1)", "scale(0.985)"],
            filter: ["blur(0px) brightness(1)", "blur(2px) brightness(0.85)"],
          },
          {
            duration: DURATION,
            easing: "cubic-bezier(0.65, 0, 0.35, 1)",
            fill: "both",
            pseudoElement: "::view-transition-old(root)",
          },
        );
      })
      .catch(() => {});
  },

  initTheme: () => {
    if (typeof window === "undefined") return;
    get().setTheme(getInitialTheme());
  },
}));
