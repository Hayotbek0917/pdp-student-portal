import { memo, useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Trophy } from "lucide-react";
import { useTranslation } from "react-i18next";
import { safeArray } from "../../../../shared/utils/safe-array";
import { GroupLeader } from "../../types/dashboard.types";
import asdImage from "../../../../shared/assets/images/asd123.png";

const EASE = [0.22, 1, 0.36, 1] as const;

interface GroupLeadersCardProps {
  leaders?: GroupLeader[];
  maxHeight?: string;
}

function useCountUp(
  ref: React.RefObject<HTMLSpanElement | null>,
  value: number,
  reduce: boolean | null,
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduce) {
      el.textContent = value.toLocaleString();
      return;
    }
    const duration = 900;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(value * eased).toLocaleString();
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, reduce, ref]);
}

function LeaderRow({
  leader,
  index,
  reduce,
  rowAria,
}: {
  leader: GroupLeader;
  index: number;
  reduce: boolean | null;
  rowAria: string;
}) {
  const isTop3 = index < 3;
  const pointsRef = useRef<HTMLSpanElement>(null);
  useCountUp(pointsRef, leader.points, reduce);

  return (
    <motion.li
      layout="position"
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        ease: EASE,
        delay: 0.05 * Math.min(index, 6),
        layout: { duration: 0.35, ease: EASE },
      }}
      aria-label={rowAria}
      className="group/row relative isolate overflow-hidden
                 flex items-center gap-2.5
                 rounded-xl
                 px-[clamp(0.4rem,0.3vw+0.3rem,0.6rem)]
                 py-[clamp(0.3rem,0.2vw+0.25rem,0.45rem)]
                 transition-colors duration-300"
    >
      {/* ✨ Hover shine-эффект для строки */}
      {!reduce && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                     -translate-x-full group-hover/row:translate-x-[320%]
                     transition-transform duration-[900ms]
                     bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                     z-10"
        />
      )}

      <div className="relative z-20 flex items-center gap-2 min-w-0 flex-1">
        <img
          src={asdImage}
          alt={leader.name}
          className="size-[clamp(1.5rem,0.9vw+1rem,1.85rem)] rounded-full object-cover shrink-0"
        />

        <span className="min-w-0 flex-1 text-[clamp(0.72rem,0.4vw+0.6rem,0.85rem)] font-semibold text-[var(--pdp-lib-fg)] truncate">
          {leader.name}
        </span>
      </div>

      <span
        className={[
          "relative z-20 shrink-0 tabular-nums text-right",
          "text-[clamp(0.68rem,0.4vw+0.55rem,0.8rem)]",
          "min-w-[3ch]",
          isTop3
            ? "font-bold text-[var(--pdp-lib-fg)]"
            : "font-semibold text-[var(--pdp-lib-fg-muted)]",
        ].join(" ")}
      >
        <span ref={pointsRef}>0</span>
        {isTop3 && (
          <Trophy
            className="inline-block ml-1 size-3 text-[var(--pdp-stat-coin)] align-[-1px]"
            aria-hidden
          />
        )}
      </span>
    </motion.li>
  );
}

export const GroupLeadersCard = memo(function GroupLeadersCard({
  leaders,
}: GroupLeadersCardProps) {
  const { t } = useTranslation("dashboard");
  const items = safeArray(leaders);
  const reduce = useReducedMotion();
  if (!items.length) return null;

  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE }}
      aria-labelledby="group-leaders-heading"
      className="group/card relative isolate overflow-hidden
                 bg-[var(--pdp-card-bg)] text-[var(--pdp-lib-fg)]
                 border border-[var(--pdp-card-border)] rounded-2xl
                 p-[clamp(0.8rem,0.6vw+0.5rem,1.05rem)]
                 transition-[border-color,box-shadow] duration-300
                 hover:border-[var(--pdp-card-hover-br)]
                 hover:shadow-[var(--pdp-card-hover-sh)]"
    >
      {/* ✨ Hover shine-эффект для всей карточки */}
      {!reduce && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                     -translate-x-full group-hover/card:translate-x-[320%]
                     transition-transform duration-[900ms]
                     bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                     z-10"
        />
      )}

      <div className="relative z-20 flex items-center justify-between gap-2 mb-3">
        <h3
          id="group-leaders-heading"
          className="font-heading font-extrabold text-[var(--pdp-lib-fg)]
                     text-[clamp(0.88rem,0.5vw+0.72rem,1.02rem)] tracking-tight"
        >
          {t("groupLeaders.title")}
        </h3>
        <span
          className="text-[0.66rem] tabular-nums
                     text-[var(--pdp-lib-accent-fg)]
                     bg-[var(--pdp-lib-accent-soft)]
                     ring-1 ring-inset ring-[var(--pdp-card-border)]
                     px-2 py-[0.15rem] rounded-full
                     font-semibold whitespace-nowrap"
        >
          {t("groupLeaders.count", { count: items.length })}
        </span>
      </div>

      <ol className="relative z-20 space-y-[clamp(6px,0.5vw,10px)]">
        {items.map((leader, i) => (
          <LeaderRow
            key={leader.id}
            leader={leader}
            index={i}
            reduce={reduce}
            rowAria={t("groupLeaders.rowAria", {
              place: i + 1,
              name: leader.name,
              points: leader.points,
            })}
          />
        ))}
      </ol>
    </motion.section>
  );
});

export default GroupLeadersCard;
