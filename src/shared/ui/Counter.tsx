import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useReducedMotion } from "../hooks/ui/useReducerMotion";

interface Props {
  to: number;
  suffix?: string;
  duration?: number;
  delay?: number;
  className?: string;
}

const format = (n: number) => Math.round(n).toLocaleString("ru-RU");

/**
 * Живой счётчик. Стартует, когда элемент попадает в видимую область.
 * Анимируется прокси-объект (а не innerText), поэтому нет проблем со snap/округлением.
 */
export function Counter({
  to,
  suffix = "",
  duration = 1.6,
  delay = 0.4,
  className,
}: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (reduced) {
      el.textContent = format(to);
      return;
    }

    el.textContent = "0";
    const proxy = { v: 0 };
    let tween: gsap.core.Tween | undefined;

    const run = () => {
      tween = gsap.to(proxy, {
        v: to,
        duration,
        delay,
        ease: "power2.out",
        onUpdate: () => {
          el.textContent = format(proxy.v);
        },
      });
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          run();
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);

    return () => {
      io.disconnect();
      tween?.kill();
    };
  }, [to, duration, delay, reduced]);

  return (
    <span className={className}>
      <span ref={ref} className="tabular-nums">
        0
      </span>
      {suffix}
    </span>
  );
}
