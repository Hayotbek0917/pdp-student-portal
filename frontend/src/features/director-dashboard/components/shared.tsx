import type { ReactNode } from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

export const formatNum = (n: number) => n.toLocaleString("en-US");
export const formatSum = (n: number) => `${formatNum(n)} so‘m`;

export const tooltipProps = {
  contentStyle: {
    background: "var(--dd-card)",
    border: "1px solid var(--dd-border)",
    borderRadius: 10,
    fontSize: 12,
    boxShadow: "0 6px 24px rgba(0,0,0,.12)",
    backdropFilter: "blur(6px)",
  },
  itemStyle: { color: "var(--dd-text)" },
  labelStyle: { color: "var(--dd-muted)" },
};

export function Change({ value }: { value: number }) {
  return (
    <span className={`text-xs ${value < 0 ? "dd-down" : "dd-up"}`}>
      {value > 0 ? "+" : ""}
      {value}% o‘tgan oyga nisbatan
    </span>
  );
}

export function State({ error }: { error: boolean }) {
  if (!error) return null;
  return (
    <div className="dd-card dd-down text-sm">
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
      className="dd-card"
      style={{
        transition: "transform .25s ease, box-shadow .25s ease",
      }}
    >
      <h2 className="mb-4 font-semibold tracking-tight">
        {loading ? <Skeleton width={120} height={18} /> : title}
      </h2>

      {loading ? (
        <div className="space-y-3">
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
