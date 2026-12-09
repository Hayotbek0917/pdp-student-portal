// hooks/useReducedMotion.ts
import { useEffect, useState } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

/** Legacy-подпись Safari < 14 / старых WebView. */
type LegacyMediaQueryList = MediaQueryList & {
  addListener?: (listener: (e: MediaQueryListEvent) => void) => void;
  removeListener?: (listener: (e: MediaQueryListEvent) => void) => void;
};

/**
 * SSR-safe флаг «пользователь просил уменьшить анимации».
 *
 * - Первый рендер: `false` на сервере (чтобы не было hydration-mismatch)
 *   и реальное значение на клиенте (через lazy-init).
 * - Подписка на изменения системной настройки (включая legacy Safari).
 * - Не падает в jsdom/Vitest, если `matchMedia` нет.
 *
 * @returns `true` — анимации нужно уменьшить.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    if (typeof window.matchMedia !== "function") return false;
    return window.matchMedia(QUERY).matches;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (typeof window.matchMedia !== "function") return;

    const mq = window.matchMedia(QUERY) as LegacyMediaQueryList;

    /* На случай, если начальное значение «протухло» между SSR и hydration */
    setReduced(mq.matches);

    const onChange = (e: MediaQueryListEvent) => {
      setReduced(e.matches);
    };

    /* Современные браузеры */
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    }

    /* Legacy Safari < 14 / старые WebView */
    if (typeof mq.addListener === "function") {
      mq.addListener(onChange);
      return () => {
        mq.removeListener?.(onChange);
      };
    }

    /* Совсем древний/неполный API — просто нет подписки */
    return;
  }, []);

  return reduced;
}

export default useReducedMotion;
