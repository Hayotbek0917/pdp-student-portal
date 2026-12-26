// src/features/director-dashboard/components/shared.tsx
import type { ReactNode } from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

/* eslint-disable react-refresh/only-export-components */
export const formatNum = (n: number) => n.toLocaleString("en-US");
export const formatSum = (n: number) => `${formatNum(n)} so‘m`;

export const tooltipProps = {
  contentStyle: {
    background: "var(--pdp-card-bg)",
    border: "1px solid var(--pdp-card-border)",
    borderRadius: 14,
    fontSize: 12,
    boxShadow: "var(--pdp-card-hover-sh)",
    backdropFilter: "blur(6px)",
    color: "var(--foreground)",
  },
  itemStyle: { color: "var(--foreground)" },
  labelStyle: {
    color: "var(--pdp-stat-fg-muted)",
    fontWeight: 600,
    marginBottom: 4,
  },
};
/* eslint-enable react-refresh/only-export-components */

/* ------------------------------------------------------------------ */
/*  CHANGE (процент изменения)                                         */
/* ------------------------------------------------------------------ */

export function Change({ value }: { value: number }) {
  const positive = value >= 0;
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap
                  rounded-full px-2 py-0.5 text-[11px] font-semibold
                  tabular-nums @4xl:text-xs
                  ${
                    positive
                      ? "bg-[var(--pdp-stat-accent-soft)] text-[var(--pdp-stat-success)]"
                      : "bg-[var(--destructive)]/10 text-[var(--destructive)]"
                  }`}
    >
      {value > 0 ? "+" : ""}
      {value}%
      <span className="font-normal opacity-80">o‘tgan oyga nisbatan</span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  STATE (ошибка загрузки)                                            */
/* ------------------------------------------------------------------ */

export function State({ error }: { error: boolean }) {
  if (!error) return null;
  return (
    <div
      role="alert"
      className="relative overflow-hidden rounded-[28px]
                 border border-[var(--destructive)]/30
                 bg-[var(--destructive)]/10 px-4 py-3
                 text-sm font-medium text-[var(--destructive)]
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]"
    >
      Ma’lumot yuklanmadi. Sahifani yangilang.
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  CARD (универсальная карточка с фирменными эффектами)               */
/* ------------------------------------------------------------------ */

export function Card({
  title,
  children,
  loading = false,
}: {
  title: string;
  children?: ReactNode;
  loading?: boolean;
}) {
  return (
    <section
      className="group relative @container overflow-hidden rounded-[28px]
                 border border-[var(--pdp-card-border)]
                 bg-[var(--pdp-card-bg)] text-[var(--foreground)]
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 px-4 py-5 sm:px-5 sm:py-6
                 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_12px_rgba(0,0,0,0.06)]
                 transition-[border-color,box-shadow,transform] duration-500
                 hover:border-[var(--pdp-card-hover-br)]
                 hover:shadow-[var(--pdp-card-hover-sh)]"
    >
      {/* Верхний блик */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px
                   bg-gradient-to-r from-transparent via-white/30 to-transparent
                   dark:via-white/20"
      />

      {/* Shine при hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 -left-1/2 z-10 w-1/2 -skew-x-12
                   -translate-x-full bg-gradient-to-r from-transparent
                   via-[var(--pdp-shine)] to-transparent
                   transition-transform duration-[1100ms] ease-out
                   group-hover:translate-x-[340%]
                   motion-reduce:hidden"
      />

      <h2
        className="relative z-20 mb-3 font-heading text-[15px] font-extrabold
                   tracking-[-0.02em] text-[var(--pdp-stat-fg)]
                   @4xl:mb-4 @4xl:text-base"
      >
        {loading ? (
          <Skeleton
            width={120}
            height={18}
            baseColor="var(--pdp-card-border)"
            highlightColor="var(--pdp-card-bg)"
          />
        ) : (
          title
        )}
      </h2>

      {loading ? (
        <div className="relative z-20 space-y-2 @4xl:space-y-3">
          <Skeleton
            height={32}
            borderRadius={10}
            baseColor="var(--pdp-card-border)"
            highlightColor="var(--pdp-card-bg)"
          />
          <Skeleton
            height={14}
            width="80%"
            borderRadius={6}
            baseColor="var(--pdp-card-border)"
            highlightColor="var(--pdp-card-bg)"
          />
          <Skeleton
            height={14}
            width="55%"
            borderRadius={6}
            baseColor="var(--pdp-card-border)"
            highlightColor="var(--pdp-card-bg)"
          />
        </div>
      ) : (
        <div className="relative z-20 animate-[fadeIn_.35s_ease]">
          {children}
        </div>
      )}
    </section>
  );
}
