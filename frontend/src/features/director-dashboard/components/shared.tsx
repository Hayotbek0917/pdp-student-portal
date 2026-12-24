// src/features/director-dashboard/components/shared.tsx
import type { ReactNode } from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

export const formatNum = (n: number) => n.toLocaleString("en-US");
export const formatSum = (n: number) => `${formatNum(n)} so‘m`;

export const tooltipProps = {
  contentStyle: {
    // fallback-цепочка: если --dd-card не определён — берём --dd-card-bg
    background: "var(--dd-card, var(--dd-card-bg))",
    border: "1px solid var(--dd-border)",
    borderRadius: 10,
    fontSize: 12,
    boxShadow: "0 6px 24px rgba(0,0,0,.12)",
    backdropFilter: "blur(6px)",
  },
  itemStyle: { color: "var(--dd-text, var(--foreground))" },
  labelStyle: { color: "var(--dd-muted)" },
};

export function Change({ value }: { value: number }) {
  return (
    <span
      className={`whitespace-nowrap text-[11px] @4xl:text-xs ${
        value < 0 ? "dd-down" : "dd-up"
      }`}
    >
      {value > 0 ? "+" : ""}
      {value}% o‘tgan oyga nisbatan
    </span>
  );
}

export function State({ error }: { error: boolean }) {
  if (!error) return null;
  return (
    <div className="dd-card dd-down px-4 py-3 text-sm">
      Ma’lumot yuklanmadi. Sahifani yangilang.
    </div>
  );
}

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
      className="dd-card @container"
      style={{
        transition: "transform .25s ease, box-shadow .25s ease",
      }}
    >
      <h2 className="mb-3 text-[15px] font-semibold tracking-tight @4xl:mb-4 @4xl:text-base">
        {loading ? <Skeleton width={120} height={18} /> : title}
      </h2>

      {loading ? (
        <div className="space-y-2 @4xl:space-y-3">
          <Skeleton height={32} borderRadius={8} />
          <Skeleton height={14} width="80%" borderRadius={6} />
          <Skeleton height={14} width="55%" borderRadius={6} />
        </div>
      ) : (
        <div className="animate-[fadeIn_.35s_ease]">{children}</div>
      )}
    </section>
  );
}
