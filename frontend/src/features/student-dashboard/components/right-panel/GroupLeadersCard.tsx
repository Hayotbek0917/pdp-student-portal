import { memo, useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Trophy } from "lucide-react";
import { useLazyTranslation } from "../../../../shared/config/i18n/useLazyTranslation";
import { Link } from "react-router-dom";
import { safeArray } from "../../../../shared/utils/safe-array";
import { GroupLeader } from "../../types/dashboard.types";

function getInitials(name: string) {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

const EASE = [0.22, 1, 0.36, 1] as const;

const CARD_HEIGHT = "18rem";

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

  const medal =
    index === 0
      ? "from-amber-400/90 to-amber-600/90"
      : index === 1
        ? "from-slate-300/90 to-slate-500/90"
        : index === 2
          ? "from-orange-400/90 to-orange-600/90"
          : "";

  return (
    <motion.li
      layout="position"
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.45,
        ease: EASE,
        delay: 0.05 * Math.min(index, 6),
        layout: { duration: 0.35, ease: EASE },
      }}
      aria-label={rowAria}
      className="group/row relative isolate overflow-hidden
                 flex flex-1 items-center gap-3
                 rounded-[18px]
                 px-[clamp(0.65rem,0.4vw+0.45rem,0.85rem)]
                 py-[clamp(0.65rem,0.4vw+0.5rem,0.85rem)]
                 border border-transparent
                 bg-[var(--pdp-card-bg)]
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 transition-[border-color,box-shadow,transform] duration-300
                 hover:border-[var(--pdp-card-hover-br)]
                 hover:shadow-[var(--pdp-card-hover-sh)]"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-10"
      >
        {!reduce && (
          <span
            className="absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                       -translate-x-full group-hover/row:translate-x-[340%]
                       transition-transform duration-[900ms] ease-out
                       bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent"
          />
        )}
        <span
          className="absolute inset-0
                     bg-[radial-gradient(120%_120%_at_50%_0%,transparent_55%,rgba(0,0,0,0.18)_100%)]
                     opacity-70"
        />
      </span>

      <div className="relative z-20 flex items-center gap-2.5 min-w-0 flex-1">
        <div className="relative shrink-0">
          {isTop3 && (
            <span
              aria-hidden="true"
              className={`absolute -inset-[2px] rounded-full bg-gradient-to-br ${medal} blur-[2px] opacity-80`}
            />
          )}
          {leader.avatarUrl ? (
            <img
              src={leader.avatarUrl}
              alt={leader.name}
              className="relative size-[clamp(2rem,1.2vw+1.25rem,2.45rem)] rounded-full object-cover
                         ring-1 ring-white/20 dark:ring-white/10
                         shadow-[0_2px_6px_rgba(0,0,0,0.18)]"
            />
          ) : (
            <span
              className="relative flex size-[clamp(2rem,1.2vw+1.25rem,2.45rem)] items-center justify-center rounded-full
                         bg-[#00b533]/15 text-xs font-bold text-[#00b533]
                         ring-1 ring-white/20 dark:ring-white/10
                         shadow-[0_2px_6px_rgba(0,0,0,0.18)]"
            >
              {getInitials(leader.name)}
            </span>
          )}
        </div>

        <span className="min-w-0 flex-1 text-[clamp(0.84rem,0.45vw+0.68rem,0.96rem)] font-semibold text-[var(--pdp-lib-fg)] truncate tracking-[-0.01em]">
          {leader.name}
        </span>
      </div>

      <span
        className={[
          "relative z-20 shrink-0 tabular-nums text-right",
          "text-[clamp(0.8rem,0.45vw+0.65rem,0.92rem)]",
          "min-w-[3ch]",
          isTop3
            ? "font-bold text-[var(--pdp-lib-fg)]"
            : "font-semibold text-[var(--pdp-lib-fg-muted)]",
        ].join(" ")}
      >
        <span ref={pointsRef}>0</span>
        {isTop3 && (
          <Trophy
            className="inline-block ml-1.5 size-3.5 text-[var(--pdp-stat-coin)] align-[-2px]"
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
  const { t } = useLazyTranslation("dashboard");
  const items = safeArray(leaders);
  const reduce = useReducedMotion();
  if (!items.length) return null;

  return (
    <Link
      to="/rating"
      className="block rounded-[28px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00b533]/60"
    >
      <motion.section
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: EASE }}
      aria-labelledby="group-leaders-heading"
      style={{ minHeight: CARD_HEIGHT }}
      className={`group/card relative isolate overflow-hidden flex flex-col
                 bg-[var(--pdp-card-bg)] text-[var(--pdp-lib-fg)]
                 border border-[var(--pdp-card-border)]
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 rounded-[28px]
                 p-[clamp(0.8rem,0.6vw+0.5rem,1.05rem)]
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                 transition-[border-color,box-shadow,transform] duration-300
                 ${reduce ? "" : "hover:border-[var(--pdp-card-hover-br)] hover:shadow-[var(--pdp-card-hover-sh)]"}
                 before:pointer-events-none before:absolute before:inset-0
                 before:rounded-[inherit]
                 before:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                 after:pointer-events-none after:absolute after:inset-x-5 after:top-0
                 after:h-px after:bg-gradient-to-r after:from-transparent
                 after:via-white/25 after:to-transparent`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-10"
      >
        {!reduce && (
          <span
            className="absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                       -translate-x-full group-hover/card:translate-x-[340%]
                       transition-transform duration-[900ms] ease-out
                       bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent"
          />
        )}
        <span
          className="absolute inset-0
                     bg-[radial-gradient(120%_120%_at_50%_0%,transparent_55%,rgba(0,0,0,0.18)_100%)]
                     opacity-70"
        />
      </span>

      <div className="relative z-20 flex items-center justify-between gap-2 mb-3.5">
        <h3
          id="group-leaders-heading"
          className="font-heading font-bold text-[var(--pdp-lib-fg)]
                     text-[clamp(0.88rem,0.5vw+0.72rem,1.02rem)]
                     tracking-[-0.02em] leading-none"
        >
          {t("groupLeaders.title")}
        </h3>
        <span
          className="text-[0.66rem] tabular-nums
                     text-[var(--pdp-lib-accent-fg)]
                     bg-[var(--pdp-lib-accent-soft)]
                     ring-1 ring-inset ring-[var(--pdp-card-border)]
                     px-2.5 py-[0.2rem] rounded-full
                     font-semibold whitespace-nowrap
                     shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_1px_2px_rgba(0,0,0,0.10)]"
        >
          {t("groupLeaders.count", { count: items.length })}
        </span>
      </div>

      <ol className="relative z-20 flex flex-1 flex-col justify-between gap-[clamp(8px,0.6vw,12px)]">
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
    </Link>
  );
});

export default GroupLeadersCard;
