// src/features/director-dashboard/components/DirectorIncome.tsx
import { Banknote } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import { motion, useReducedMotion } from "motion/react";
import NumberFlow from "@number-flow/react";
import { useIncome, useStats } from "../hooks/useDirectorData";
import { Change, State, formatSum } from "./shared";

const spring = {
  type: "spring",
  stiffness: 280,
  damping: 24,
  mass: 0.8,
} as const;
const soft = { type: "spring", stiffness: 160, damping: 22, mass: 1 } as const;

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

export default function DirectorIncome() {
  const income = useIncome();
  const stats = useStats();
  const reduced = useReducedMotion();

  if (income.isLoading || stats.isLoading) {
    return (
      <section className="dd-card @container flex items-center gap-3 sm:gap-4">
        <Skeleton circle width={44} height={44} />
        <div className="min-w-0 flex-1">
          <Skeleton width={60} height={12} />
          <div className="my-1">
            <Skeleton width="70%" height={26} />
          </div>
          <Skeleton width="55%" height={12} />
          <div className="mt-2">
            <Skeleton height={8} borderRadius={999} />
          </div>
          <div className="mt-1">
            <Skeleton width="50%" height={11} />
          </div>
        </div>
      </section>
    );
  }

  if (!income.data || !stats.data)
    return <State error={income.isError || stats.isError} />;

  const { totalIncome, totalExpense } = income.data;
  const share = totalIncome
    ? Math.round((totalExpense / totalIncome) * 100)
    : 0;
  const clamped = Math.min(share, 100);

  return (
    <motion.section
      initial={reduced ? false : { opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={spring}
      whileHover={reduced ? undefined : { y: -4 }}
      whileTap={reduced ? undefined : { scale: 0.98 }}
      className="dd-card @container flex items-center gap-3 will-change-transform sm:gap-4"
      style={{ transition: "box-shadow .25s ease" }}
    >
      <motion.div
        className="dd-icon shrink-0 origin-center @4xl:scale-110"
        initial={reduced ? false : { opacity: 0, scale: 0.5, rotate: -15 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ ...spring, delay: 0.05 }}
        whileHover={reduced ? undefined : { scale: 1.1, rotate: 5 }}
      >
        <Banknote />
      </motion.div>

      <div className="min-w-0 flex-1">
        <motion.p
          className="dd-muted text-[11px] @4xl:text-xs"
          initial={reduced ? false : { opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ ...soft, delay: 0.08 }}
        >
          Tushum
        </motion.p>

        <motion.p
          className="my-1 truncate text-xl font-bold tabular-nums sm:text-2xl @4xl:text-3xl"
          initial={reduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...spring, delay: 0.12 }}
        >
          <AnimatedSum value={totalIncome} />
        </motion.p>

        <motion.div
          initial={reduced ? false : { opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ ...soft, delay: 0.18 }}
        >
          <Change value={stats.data.revenueChangePct} />
        </motion.div>

        <motion.div
          className="dd-track mt-1.5 h-1.5 overflow-hidden rounded-full @4xl:mt-2 @4xl:h-2"
          initial={reduced ? false : { opacity: 0, scaleX: 0.7, originX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ ...soft, delay: 0.22 }}
        >
          <motion.div
            className="dd-fill"
            initial={reduced ? { width: `${clamped}%` } : { width: 0 }}
            animate={{ width: `${clamped}%` }}
            transition={
              reduced
                ? { duration: 0 }
                : { type: "spring", stiffness: 110, damping: 20, delay: 0.28 }
            }
          />
        </motion.div>

        <motion.p
          className="dd-muted mt-1 text-[11px] @4xl:text-xs"
          initial={reduced ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...soft, delay: 0.32 }}
        >
          Xarajat tushumning{" "}
          <span className="font-semibold tabular-nums">{share}%</span>
        </motion.p>
      </div>
    </motion.section>
  );
}
