// src/features/director-dashboard/components/NetProfit.tsx
import { TrendingUp } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import { motion, useReducedMotion } from "motion/react";
import NumberFlow from "@number-flow/react";
import { useIncome, useStats } from "../hooks/useDirectorData";
import { Change, State, formatSum } from "./shared";

const spring = {
  type: "spring",
  stiffness: 280,
  damping: 24,
  mass: 0.85,
} as const;
const soft = { type: "spring", stiffness: 180, damping: 22, mass: 1 } as const;

function AnimatedSum({ value }: { value: number }) {
  const reduced = useReducedMotion();
  if (reduced) return <span className="tabular-nums">{formatSum(value)}</span>;

  return (
    <NumberFlow
      value={value}
      locales="uz-UZ"
      format={{ style: "currency", currency: "UZS", maximumFractionDigits: 0 }}
      transformTiming={{ duration: 800, easing: "cubic-bezier(.22,1,.36,1)" }}
      spinTiming={{ duration: 800, easing: "cubic-bezier(.22,1,.36,1)" }}
      opacityTiming={{ duration: 300, easing: "ease-out" }}
      className="tabular-nums"
    />
  );
}

export default function NetProfit() {
  const income = useIncome();
  const stats = useStats();
  const reduced = useReducedMotion();

  const loading = income.isLoading || stats.isLoading;

  if (loading) {
    return (
      <section className="dd-card @container flex items-center gap-3 sm:gap-4">
        <Skeleton circle width={44} height={44} />
        <div className="min-w-0 flex-1">
          <Skeleton width={80} height={12} />
          <div className="my-1">
            <Skeleton width="70%" height={26} />
          </div>
          <Skeleton width="55%" height={12} />
        </div>
      </section>
    );
  }

  if (!income.data || !stats.data)
    return <State error={income.isError || stats.isError} />;

  return (
    <motion.section
      initial={reduced ? false : { opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={spring}
      whileHover={reduced ? undefined : { y: -4, scale: 1.01 }}
      whileTap={reduced ? undefined : { scale: 0.985 }}
      className="dd-card @container group flex items-center gap-3 will-change-transform sm:gap-4"
      style={{ transition: "box-shadow .25s ease" }}
    >
      <motion.div
        className="dd-icon shrink-0 origin-center @4xl:scale-110"
        initial={reduced ? false : { opacity: 0, scale: 0.5, rotate: -15 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ ...spring, delay: 0.06 }}
        whileHover={reduced ? undefined : { scale: 1.12, rotate: 6 }}
      >
        <motion.span
          className="inline-flex"
          animate={reduced ? undefined : { y: [0, -3, 0] }}
          transition={
            reduced
              ? undefined
              : { duration: 2.4, repeat: Infinity, ease: "easeInOut" }
          }
        >
          <TrendingUp />
        </motion.span>
      </motion.div>

      <div className="min-w-0 flex-1">
        <motion.p
          className="dd-muted text-[11px] @4xl:text-xs"
          initial={reduced ? false : { opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ ...soft, delay: 0.1 }}
        >
          Sof foyda
        </motion.p>

        <motion.p
          className="my-1 truncate text-xl font-bold tabular-nums sm:text-2xl @4xl:text-3xl"
          initial={reduced ? false : { opacity: 0, y: 12, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ ...spring, delay: 0.14 }}
        >
          <AnimatedSum value={income.data.net} />
        </motion.p>

        <motion.div
          initial={reduced ? false : { opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ ...soft, delay: 0.2 }}
        >
          <Change value={stats.data.profitChangePct} />
        </motion.div>
      </div>
    </motion.section>
  );
}
