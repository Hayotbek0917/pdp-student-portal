// hooks/useMagnetic.ts
import { useEffect, useRef, type RefObject } from "react";
import { gsap } from "gsap";
import { useReducedMotion } from "./useReducerMotion";

type Options = {
  /** 0..1 — доля смещения (по умолчанию 0.35) */
  strength?: number;
  /** px — радиус магнита (по умолчанию 90) */
  radius?: number;
  /** во сколько увеличивать при hover (по умолчанию 1.03) */
  scale?: number;
  /** лёгкий 3D-tilt: max градусов по X/Y (по умолчанию 0 — выключено) */
  tilt?: number;
  /** слушать pointermove на window (магнит «тянется» даже вне bbox) */
  useWindowMove?: boolean;
  /** отключить полностью (например, когда disabled) */
  disabled?: boolean;
  /** колбэк на вход курсора в радиус */
  onEnter?: () => void;
  /** колбэк на выход из радиуса */
  onLeave?: () => void;
};

/**
 * Магнитный hover-эффект для CTA/кнопок.
 *
 * - Только `(hover: hover) and (pointer: fine)`.
 * - Уважает `prefers-reduced-motion: reduce` (полностью выключается).
 * - Вне вьюпорта — listeners снимаются (IntersectionObserver).
 * - Использует `gsap.quickTo` (быстрее, чем `gsap.to` в цикле).
 * - Cleanup: снимает listeners + сбрасывает `will-change` и transform-свойства.
 *
 * Пример:
 * ```tsx
 * const ref = useMagnetic<HTMLButtonElement>({ strength: 0.4, tilt: 6 });
 * return <button ref={ref}>Get started</button>;
 * ```
 */
export function useMagnetic<T extends HTMLElement = HTMLButtonElement>(
  opts: Options = {},
): RefObject<T | null> {
  const {
    strength = 0.35,
    radius = 90,
    scale = 1.03,
    tilt = 0,
    useWindowMove = false,
    disabled,
    onEnter,
    onLeave,
  } = opts;

  const ref = useRef<T | null>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || disabled) return;
    if (reduce) return; // пользователь просил меньше анимаций

    /* Только устройства с настоящим курсором */
    const fine =
      typeof window !== "undefined" &&
      window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
    if (!fine) return;

    /* ── Быстрые сеттеры ─────────────────────────────────── */
    const hasQuickTo = typeof gsap.quickTo === "function";

    /**
     * Тип сеттера: принимает число и (опционально) объект vars.
     * `gsap.quickTo` возвращает именно `(value: number, start?: object) => gsap.core.Tween`.
     * Fallback-обёртка через `gsap.to` приводится к той же сигнатуре.
     */
    type Setter = (value: number) => void;

    const makeSetter = (prop: string, duration: number): Setter => {
      if (hasQuickTo) {
        const quick = gsap.quickTo(el, prop, {
          duration,
          ease: "power3.out",
        });
        return (v: number) => {
          quick(v);
        };
      }
      return (v: number) => {
        gsap.to(el, { [prop]: v, duration, ease: "power3.out" });
      };
    };

    const xTo = makeSetter("x", 0.45);
    const yTo = makeSetter("y", 0.45);
    const sTo = makeSetter("scale", 0.4);

    /* Tilt — только если включён (иначе не тратим ресурсы) */
    const rxTo = tilt > 0 ? makeSetter("rotationX", 0.5) : null;
    const ryTo = tilt > 0 ? makeSetter("rotationY", 0.5) : null;

    let inside = false;

    const reset = () => {
      xTo(0);
      yTo(0);
      sTo(1);
      rxTo?.(0);
      ryTo?.(0);
      if (inside) {
        inside = false;
        onLeave?.();
      }
    };

    const onMove = (e: PointerEvent) => {
      /* Тип pointer — только мышь/перо, пальцы не считаем */
      if (e.pointerType === "touch") return;

      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);

      /* Enter / leave события (для колбэков) */
      const nowInside = dist <= radius;
      if (nowInside && !inside) {
        inside = true;
        onEnter?.();
      } else if (!nowInside && inside) {
        inside = false;
        onLeave?.();
      }

      if (dist > radius) {
        xTo(0);
        yTo(0);
        sTo(1);
        rxTo?.(0);
        ryTo?.(0);
        return;
      }

      const k = 1 - dist / radius; // 1 в центре, 0 на границе
      xTo(dx * strength * k);
      yTo(dy * strength * k);
      sTo(1 + (scale - 1) * k);

      if (rxTo && ryTo && tilt > 0) {
        /* Нормализуем в -1..1 и умножаем на tilt */
        const nx = Math.max(-1, Math.min(1, dx / (r.width / 2)));
        const ny = Math.max(-1, Math.min(1, dy / (r.height / 2)));
        ryTo(nx * tilt);
        rxTo(-ny * tilt);
      }
    };

    const onPointerLeave = () => reset();
    const onWindowBlur = () => reset();

    /* ── Навешиваем listeners ────────────────────────────── */
    const attach = () => {
      /* will-change только пока магнит активен */
      el.style.willChange = "transform";
      if (useWindowMove) {
        window.addEventListener("pointermove", onMove, { passive: true });
        window.addEventListener("blur", onWindowBlur);
        el.addEventListener("pointerleave", onPointerLeave);
        el.addEventListener("pointercancel", onPointerLeave);
      } else {
        el.addEventListener("pointermove", onMove, { passive: true });
        el.addEventListener("pointerleave", onPointerLeave);
        el.addEventListener("pointercancel", onPointerLeave);
      }
    };

    const detach = () => {
      if (useWindowMove) {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("blur", onWindowBlur);
        el.removeEventListener("pointerleave", onPointerLeave);
        el.removeEventListener("pointercancel", onPointerLeave);
      } else {
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onPointerLeave);
        el.removeEventListener("pointercancel", onPointerLeave);
      }
      el.style.willChange = "";
    };

    /* ── Экономим ресурсы: активен только во вьюпорте ────── */
    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) attach();
            else detach();
          }
        },
        { rootMargin: "80px" }, // чуть заранее, чтобы успеть подготовиться
      );
      io.observe(el);
    } else {
      attach();
    }

    /* ── Cleanup ─────────────────────────────────────────── */
    return () => {
      io?.disconnect();
      detach();
      /* Сбрасываем только то, что мы навесили — не ломаем чужие transform */
      gsap.killTweensOf(el);
      gsap.set(el, {
        x: 0,
        y: 0,
        scale: 1,
        rotationX: 0,
        rotationY: 0,
      });
    };
  }, [
    strength,
    radius,
    scale,
    tilt,
    useWindowMove,
    disabled,
    reduce,
    onEnter,
    onLeave,
  ]);

  return ref;
}

export default useMagnetic;
