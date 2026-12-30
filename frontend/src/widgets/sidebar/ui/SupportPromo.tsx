// src/widgets/sidebar/ui/SupportPromo.tsx
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import "@fontsource/caveat/500.css";

type PromoItem = { id: string; lines: string[] };

// Тексты и переносы строк — как на макетах
const PROMO_ITEMS: PromoItem[] = [
  { id: "feature", lines: ["Yangi funksiya", "taklif qilmoqchimisiz?"] },
  { id: "help", lines: ["Nimadir tushunarsizmi?", "Bizga yozing"] },
  { id: "feedback", lines: ["Biror narsa yoqdimi?", "Bizga ayting"] },
  { id: "issue", lines: ["Muammo chiqdimi?"] },
];

const START = 0.15; // пауза перед первой строкой, с
const CHAR = 0.04; // скорость «письма», с на символ
const GAP = 0.2; // пауза между строками, с
const ARROW = 0.55; // рисование стрелки, с
const HOLD = 3.2; // сколько держим готовый текст, с

// Когда начинается и сколько длится каждая строка
function getTimeline(lines: string[]) {
  let time = START;
  const steps = lines.map((text) => {
    const step = { text, delay: time, duration: text.length * CHAR };
    time += step.duration + GAP;
    return step;
  });
  return { steps, arrowAt: time, total: time + ARROW };
}

export function SupportPromo({
  openSupport,
  collapsed,
}: {
  openSupport: () => void;
  collapsed: boolean;
}) {
  const reduce = useReducedMotion() ?? false;
  const [index, setIndex] = useState(0);

  const current = PROMO_ITEMS[index];
  const { steps, arrowAt, total } = getTimeline(current.lines);

  useEffect(() => {
    if (collapsed) return;
    const seconds = (reduce ? 1.5 : total) + HOLD;
    const t = window.setTimeout(
      () => setIndex((i) => (i + 1) % PROMO_ITEMS.length),
      seconds * 1000,
    );
    return () => window.clearTimeout(t);
  }, [index, collapsed, reduce, total]);

  if (collapsed) return null;

  return (
    <button
      type="button"
      onClick={openSupport}
      aria-label={current.lines.join(" ")}
      className="pdp-focus group relative left-[-15px] mb-3 hidden h-[86px] w-full select-none rounded-lg lg:block"
    >
      <AnimatePresence mode="wait">
        <motion.span
          key={current.id}
          aria-hidden="true"
          exit={{ opacity: 0, y: reduce ? 0 : -6 }}
          transition={{ duration: 0.25 }}
          className="flex h-full -rotate-2 flex-col items-end justify-end pb-4 pr-8 text-[22px] font-medium leading-[1.25] text-[#f5d05a] transition-[filter] group-hover:brightness-125"
          style={{ fontFamily: '"Caveat", cursive' }}
        >
          {steps.map((step, i) => (
            <span key={step.text} className="relative whitespace-nowrap">
              {/* строка проявляется слева направо, будто пишется от руки */}
              <motion.span
                className="block px-0.5"
                initial={
                  reduce ? false : { clipPath: "inset(-25% 100% -35% 0%)" }
                }
                animate={{ clipPath: "inset(-25% -5% -35% 0%)" }}
                transition={{
                  delay: step.delay,
                  duration: step.duration,
                  ease: "linear",
                }}
              >
                {step.text}
              </motion.span>

              {i === steps.length - 1 && (
                <Arrow delay={arrowAt} reduce={reduce} />
              )}
            </span>
          ))}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

// Нарисованная от руки стрелка: сначала дуга, потом наконечник
function Arrow({ delay, reduce }: { delay: number; reduce: boolean }) {
  const draw = (at: number, duration: number) => ({
    initial: reduce ? false : { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity: 1 },
    transition: {
      pathLength: { delay: at, duration, ease: "easeInOut" as const },
      opacity: { delay: at, duration: 0.01 },
    },
  });

  return (
    <motion.svg
      viewBox="0 0 28 28"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="absolute left-full top-1/2 size-7 overflow-visible"
      animate={reduce ? undefined : { x: [0, 2, 0], y: [0, 3, 0] }}
      transition={{
        delay: delay + ARROW,
        duration: 1.4,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    >
      <motion.path
        d="M2 6 C 13 2, 23 10, 22 25"
        {...draw(delay, ARROW * 0.7)}
      />
      <motion.path
        d="M16 18.5 L22 25.5 L26.5 17.5"
        {...draw(delay + ARROW * 0.7, ARROW * 0.3)}
      />
    </motion.svg>
  );
}
