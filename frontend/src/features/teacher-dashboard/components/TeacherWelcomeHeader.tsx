import { memo, useEffect, useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { Sparkles, CalendarDays, ArrowRight } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

interface TeacherWelcomeHeaderProps {
  teacher: { name: string; role: string };
  lessonsCount?: number;
}

export const TeacherWelcomeHeader = memo(function TeacherWelcomeHeader({
  teacher,
  lessonsCount = 2,
}: TeacherWelcomeHeaderProps) {
  const reduce = useReducedMotion() ?? false;

  const cardRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const mx = useMotionValue(-300);
  const my = useMotionValue(-300);
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, { stiffness: 240, damping: 26 });
  const rotateY = useSpring(tiltY, { stiffness: 240, damping: 26 });
  const spotlight = useMotionTemplate`radial-gradient(320px circle at ${mx}px ${my}px, var(--pdp-card-shine), transparent 70%)`;

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const el = cardRef.current;
    if (!el || rafRef.current) return;
    const { clientX, clientY } = e;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const r = el.getBoundingClientRect();
      const x = clientX - r.left;
      const y = clientY - r.top;
      mx.set(x);
      my.set(y);
      tiltY.set((x / r.width - 0.5) * 3);
      tiltX.set(-(y / r.height - 0.5) * 3);
    });
  };

  const handleLeave = () => {
    mx.set(-300);
    my.set(-300);
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <motion.section
      ref={cardRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      initial={reduce ? false : { y: 18, scale: 0.97, opacity: 0 }}
      animate={{ y: 0, scale: 1, opacity: 1 }}
      transition={{ duration: 0.65, ease: EASE }}
      className="group relative flex h-full w-full flex-col justify-center overflow-hidden
                 rounded-[24px] p-px
                 [transform-style:preserve-3d] [perspective:1000px]"
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
    >
      {/* conic-рамка на hover */}
      {!reduce && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid place-items-center
                     opacity-0 transition-opacity duration-700 group-hover:opacity-100"
        >
          <span
            className="block size-[180%] shrink-0
                       bg-[conic-gradient(from_0deg,transparent_0_70%,var(--pdp-welcome-accent)_90%,var(--pdp-welcome-accent)_100%)]
                       animate-[spin_6s_linear_infinite]
                       [animation-play-state:paused] group-hover:[animation-play-state:running]
                       will-change-transform"
          />
        </span>
      )}

      {/* внутренняя стеклянная карточка */}
      <div
        className="relative flex h-full w-full flex-col justify-center overflow-hidden
                   rounded-[23px] px-5 py-5 sm:px-6 sm:py-6
                   border border-[var(--pdp-welcome-border)]
                   shadow-[inset_0_1px_0_rgba(255,255,255,0.18),var(--pdp-stat-shadow)]
                   transition-[border-color,box-shadow] duration-300"
        style={{ background: "var(--pdp-welcome-bg)" }}
      >
        {/* плавающие пузыри */}
        {!reduce && (
          <>
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-10 size-48 rounded-full blur-3xl opacity-50"
              style={{
                background:
                  "radial-gradient(closest-side, var(--pdp-welcome-accent), transparent)",
              }}
              animate={{ x: [0, -24, 0], y: [0, 20, 0], scale: [1, 1.08, 1] }}
              transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -left-12 size-56 rounded-full blur-3xl opacity-40"
              style={{
                background:
                  "radial-gradient(closest-side, var(--pdp-welcome-accent), transparent)",
              }}
              animate={{ x: [0, 26, 0], y: [0, -18, 0], scale: [1, 1.1, 1] }}
              transition={{
                duration: 14,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 1.5,
              }}
            />
          </>
        )}

        {/* spotlight */}
        {!reduce && (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0
                       mix-blend-soft-light transition-opacity duration-500
                       group-hover:opacity-100"
            style={{ background: spotlight }}
          />
        )}

        {/* бегущий блик */}
        {!reduce && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                       -translate-x-full group-hover:translate-x-[320%]
                       transition-transform duration-[1100ms] ease-out
                       bg-gradient-to-r from-transparent via-[var(--pdp-card-shine)] to-transparent"
          />
        )}

        {/* верхний hairline */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px
                     bg-gradient-to-r from-transparent via-white/50 to-transparent
                     dark:via-white/20"
        />

        <div className="relative z-10 flex flex-col gap-2.5">
          {/* бейдж */}
          <motion.span
            initial={reduce ? false : { opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, ease: EASE, delay: 0.1 }}
            className="inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1
                       text-[11px] font-semibold
                       border border-[var(--pdp-welcome-badge-border)]
                       bg-[var(--pdp-welcome-badge-bg)]
                       text-[var(--pdp-welcome-accent)]
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]"
          >
            {!reduce && (
              <Sparkles className="size-3 animate-pulse" aria-hidden="true" />
            )}
            Xush kelibsiz, Ustoz!
          </motion.span>

          {/* заголовок */}
          <motion.h2
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE, delay: 0.18 }}
            className="font-heading font-bold leading-[1.15]
                       text-[22px] sm:text-[24px] lg:text-[28px]
                       truncate tracking-[-0.02em]
                       text-[var(--pdp-welcome-fg)]"
          >
            Xayrli kun, {teacher.name}!
          </motion.h2>

          {/* описание + мини-статы */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE, delay: 0.26 }}
            className="flex flex-wrap items-center gap-x-3 gap-y-1.5
                       text-[12px] sm:text-[13px] text-[var(--pdp-welcome-muted)]"
          >
            <span className="tracking-tight">
              Bugun jadvalingizda{" "}
              <span className="font-semibold text-[var(--pdp-welcome-accent)]">
                {lessonsCount} ta dars
              </span>{" "}
              mavjud. Barcha guruhlarda muvaffaqiyat tilaymiz!
            </span>

            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1
                         text-[11px] font-semibold
                         border border-[var(--pdp-welcome-badge-border)]
                         bg-[var(--pdp-welcome-badge-bg)]
                         text-[var(--pdp-welcome-accent)]"
            >
              <CalendarDays className="size-3.5" aria-hidden="true" />
              {lessonsCount} ta dars
            </span>
          </motion.div>
        </div>

        {/* декоративный уголок */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-4 bottom-4 hidden
                     size-10 place-items-center rounded-full
                     border border-[var(--pdp-welcome-badge-border)]
                     bg-[var(--pdp-welcome-badge-bg)]
                     text-[var(--pdp-welcome-accent)]
                     transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]
                     group-hover:scale-110 group-hover:rotate-45
                     sm:grid"
        >
          <ArrowRight className="size-4" aria-hidden="true" />
        </span>
      </div>
    </motion.section>
  );
});
