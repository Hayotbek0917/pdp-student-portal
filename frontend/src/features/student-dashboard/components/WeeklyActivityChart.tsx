import {
  memo,
  useMemo,
  type MemoExoticComponent,
  type ReactElement,
} from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";
import { safeArray } from "../../../shared/utils/safe-array";
import { WeeklyActivity } from "../types/dashboard.types";
import type { TFunction } from "i18next";
import { TrendingUp, Calendar } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

function getItemMinutes(item: WeeklyActivity): number {
  if (typeof item.minutes === "number" && Number.isFinite(item.minutes)) {
    return Math.max(0, Math.round(item.minutes));
  }
  return Math.max(0, Math.round((item.hours || 0) * 60));
}

function formatTotalMinutes(
  totalMinutes: number,
  t: TFunction<"dashboard">,
): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h && m) return t("weeklyActivity.hours", { h, m });
  if (h) return t("weeklyActivity.hoursOnly", { h });
  return t("weeklyActivity.minutesOnly", { m });
}

function formatShortDate(iso?: string): string {
  if (!iso) return "";
  const parts = iso.split("-");
  if (parts.length !== 3) return "";
  return `${parts[2]}.${parts[1]}`;
}

function shortDay(label: string, t: TFunction<"dashboard">): string {
  const lower = label.toLowerCase();
  const key = `weeklyActivity.days.${lower}`;
  const translated = t(key);
  if (translated !== key) return translated;
  return label.slice(0, 3);
}

export interface WeeklyActivityChartProps {
  data?: WeeklyActivity[];
}

function WeeklyActivityChartBase({ data }: WeeklyActivityChartProps) {
  const { t, ready } = useLazyTranslation("dashboard");
  const items = safeArray(data);
  const reduce = useReducedMotion() ?? false;

  const { maxMinutes, totalMinutes, bestIndex, averageMinutes } = useMemo(() => {
    if (!items.length)
      return { maxMinutes: 60, totalMinutes: 0, bestIndex: -1, averageMinutes: 0 };
    let maxM = 1,
      sum = 0,
      best = -1,
      bestM = 0;
    for (let i = 0; i < items.length; i++) {
      const m = getItemMinutes(items[i]);
      sum += m;
      if (m > maxM) maxM = m;
      if (m > bestM) {
        bestM = m;
        best = i;
      }
    }
    return {
      maxMinutes: maxM,
      totalMinutes: sum,
      bestIndex: best,
      averageMinutes: sum / items.length,
    };
  }, [items]);

  if (!items.length) return null;

  const ariaLabel =
    t("weeklyActivity.ariaLabel", {
      total: formatTotalMinutes(totalMinutes, t),
    }) +
    (bestIndex >= 0
      ? " " +
        t("weeklyActivity.ariaBest", {
          day: items[bestIndex].day,
          hours: formatTotalMinutes(getItemMinutes(items[bestIndex]), t),
        })
      : "");

  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: EASE }}
      role="img"
      aria-label={ariaLabel}
      className={[
        "group/surface relative isolate overflow-hidden",
        "bg-[var(--pdp-card-bg)]",
        "text-[var(--pdp-lib-fg)]",
        "border border-[var(--pdp-card-border)]",
        "ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]",
        "rounded-[28px]",
        "p-[clamp(1rem,0.8vw+0.6rem,1.5rem)]",
        "shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]",
        "transition-[border-color,box-shadow,transform] duration-300",
        reduce
          ? ""
          : "hover:border-[var(--pdp-card-hover-br)] hover:shadow-[var(--pdp-card-hover-sh)]",
        "before:pointer-events-none before:absolute before:inset-0",
        "before:rounded-[inherit]",
        "before:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]",
        "after:pointer-events-none after:absolute after:inset-x-6 after:top-0",
        "after:h-px after:bg-gradient-to-r after:from-transparent",
        "after:via-white/25 after:to-transparent",
      ].join(" ")}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-10"
      >
        {!reduce && (
          <span
            className="absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                       -translate-x-full group-hover/surface:translate-x-[340%]
                       transition-transform duration-[1200ms] ease-out
                       bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent"
          />
        )}

        <span
          aria-hidden
          className="pdp-live-glow absolute inset-0 opacity-25"
        />

        <span aria-hidden className="pdp-spark" />

        <span
          className="absolute inset-0
                     bg-[radial-gradient(120%_120%_at_50%_0%,transparent_55%,rgba(0,0,0,0.18)_100%)]
                     opacity-70"
        />
      </span>

      {/* HEADER */}
      <div className="relative z-20 flex flex-wrap items-start justify-between gap-4 mb-6">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 mb-1.5">
            <span
              className="grid place-items-center size-9 rounded-[12px]
                         bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]
                         border border-white/10 dark:border-white/15
                         shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_1px_2px_rgba(0,0,0,0.10)]"
              aria-hidden
            >
              <TrendingUp className="size-4" />
            </span>
            <h3
              className="font-heading font-bold text-[var(--pdp-lib-fg)]
                         text-[clamp(1rem,0.6vw+0.85rem,1.25rem)]
                         tracking-[-0.02em] leading-none"
            >
              {t("weeklyActivity.title")}
            </h3>
          </div>
          <p className="text-[0.7rem] uppercase tracking-[0.12em] text-[var(--pdp-lib-fg-muted)] ml-[2.875rem] font-semibold">
            {t("weeklyActivity.subtitle")}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <motion.span
            initial={reduce ? false : { opacity: 0, scale: 0.9, y: -2 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="inline-flex items-center gap-1.5 shrink-0
                       rounded-full px-3 py-1.5
                       bg-[var(--pdp-lib-accent-soft)]
                       border border-white/10 dark:border-white/15
                       ring-1 ring-inset ring-[var(--pdp-card-border)]
                       text-[var(--pdp-lib-accent-fg)]
                       text-[0.7rem] font-semibold tabular-nums whitespace-nowrap
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_1px_2px_rgba(0,0,0,0.10)]"
          >
            <Calendar className="size-3" aria-hidden />
            {formatTotalMinutes(totalMinutes, t)}
          </motion.span>
          <span
            className="inline-flex items-center gap-1 shrink-0
                       rounded-full px-2.5 py-1.5
                       bg-[var(--pdp-card-border)]/40
                       text-[var(--pdp-lib-fg-muted)]
                       text-[0.66rem] font-semibold tabular-nums whitespace-nowrap"
            title={`avg: ${formatTotalMinutes(averageMinutes, t)}`}
          >
            ~ {formatTotalMinutes(averageMinutes, t)}
          </span>
        </div>
      </div>

      {/* CHART */}
      <div
        className="relative z-20 flex items-end justify-between h-[clamp(140px,22vh,200px)]"
        style={{ gap: "clamp(4px, 0.5vw, 10px)" }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 flex flex-col justify-between"
        >
          {[0, 1, 2, 3].map((k) => (
            <span
              key={k}
              className="h-px w-full bg-[var(--pdp-card-border)] opacity-30"
            />
          ))}
        </div>

        {items.map((item, i) => {
          const itemMinutes = getItemMinutes(item);
          const heightPercent =
            itemMinutes > 0
              ? Math.max((itemMinutes / maxMinutes) * 100, 6)
              : 4;
          const isToday = !!item.isToday;
          const isBest = i === bestIndex && itemMinutes > 0;
          const shortDt = formatShortDate(item.date);
          const tooltipText = shortDt
            ? `${shortDt} · ${formatTotalMinutes(itemMinutes, t)}`
            : formatTotalMinutes(itemMinutes, t);

          return (
            <div
              key={item.day}
              className="relative flex flex-col items-center gap-2 flex-1 min-w-0 justify-end h-full group/bar"
            >
              <span
                role="tooltip"
                className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2
                           translate-y-1 opacity-0
                           group-hover/bar:opacity-100 group-hover/bar:translate-y-0
                           group-focus-within/bar:opacity-100 group-focus-within/bar:translate-y-0
                           transition-[opacity,transform] duration-200
                           hidden [@media(hover:hover)]:inline-flex
                           rounded-lg px-2 py-1 text-[0.62rem] font-semibold
                           bg-[var(--pdp-lib-fg)] text-[var(--pdp-card-bg)]
                           whitespace-nowrap tabular-nums
                           shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_6px_14px_-8px_rgba(0,0,0,0.5)] z-20"
              >
                {tooltipText}
              </span>

              <div className="relative w-full h-full flex items-end">
                {isToday && !reduce && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 bottom-0
                               h-full rounded-t-[12px]
                               bg-[var(--pdp-lib-accent)] opacity-30 blur-md
                               animate-[pdp-bar-breathe_3.2s_ease-in-out_infinite]"
                  />
                )}

                <motion.div
                  tabIndex={0}
                  aria-label={`${item.day}: ${formatTotalMinutes(itemMinutes, t)}`}
                  className={[
                    "relative w-full origin-bottom",
                    "transition-[box-shadow,transform] duration-300",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pdp-lib-accent-fg)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--pdp-card-bg)]",
                    isToday
                      ? "bg-[linear-gradient(180deg,var(--pdp-bar-today-from)_0%,var(--pdp-bar-today-to)_100%)] shadow-[0_8px_24px_-10px_rgba(0,60,30,0.55)]"
                      : "bg-[linear-gradient(180deg,var(--pdp-bar-from)_0%,var(--pdp-bar-to)_100%)]",
                    "rounded-t-[10px] group-hover/bar:rounded-t-[14px]",
                  ].join(" ")}
                  style={{ height: `${heightPercent}%` }}
                  initial={reduce ? false : { scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{
                    scaleY: { duration: 0.65, ease: EASE, delay: 0.06 * i },
                  }}
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-x-1 top-0 h-1 rounded-t-[10px]
                               bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.4),transparent)]
                               opacity-60"
                  />
                  {isBest && !isToday && (
                    <span
                      aria-hidden
                      className="absolute -top-2 left-1/2 -translate-x-1/2
                                 size-2 rounded-full bg-[var(--pdp-lib-accent-fg)]
                                 shadow-[0_0_0_3px_var(--pdp-card-bg),0_0_12px_var(--pdp-lib-accent-fg)]"
                    />
                  )}
                  {isToday && (
                    <span
                      aria-hidden
                      className="absolute -inset-px rounded-t-[10px]
                                 ring-1 ring-inset ring-[var(--pdp-lib-accent-fg)]/40"
                    />
                  )}
                </motion.div>
              </div>

              <span
                className={[
                  "tabular-nums transition-all duration-200",
                  isToday
                    ? "text-[0.72rem] font-bold text-[var(--pdp-lib-accent-fg)]"
                    : "text-[0.66rem] font-medium text-[var(--pdp-lib-fg-muted)] group-hover/bar:text-[var(--pdp-lib-fg)]",
                ].join(" ")}
                aria-hidden
              >
                {shortDay(item.day, t)}
              </span>
              <span className="sr-only">{item.day}</span>
            </div>
          );
        })}
      </div>
    </motion.section>
  );
}

export const WeeklyActivityChart: MemoExoticComponent<
  (props: WeeklyActivityChartProps) => ReactElement | null
> = memo(WeeklyActivityChartBase);

export default WeeklyActivityChart;
