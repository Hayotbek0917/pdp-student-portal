// src/features/parent-dashboard/components/ParentsStatsGrid/ParentsStatsGrid.tsx
import type { PointerEvent, ComponentType } from "react";
import {
  MotionConfig,
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react";
import {
  Award,
  CheckCircle2,
  CircleDollarSign,
  TrendingDown,
  TrendingUp,
  Trophy,
} from "lucide-react";
import NumberFlow from "@number-flow/react";

import { useLazyTranslation } from "../../../../shared/config/i18n/useLazyTranslation";

/* ------------------------------------------------------------------ */
/*  MOTION                                                             */
/* ------------------------------------------------------------------ */

const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;

const MUTED = "text-[var(--pdp-stat-fg-muted)]";
const CARD =
  "border border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)] shadow-[var(--pdp-stat-shadow)]";

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 20, scale: 0.985, filter: "blur(6px)" },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: SPRING,
  },
};

/* ------------------------------------------------------------------ */
/*  POINTER GLOW                                                       */
/* ------------------------------------------------------------------ */

const trackPointer = (e: PointerEvent<HTMLElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - rect.top}px`);
};

/* ------------------------------------------------------------------ */
/*  TONES                                                              */
/* ------------------------------------------------------------------ */

type Tone = "accent" | "indigo" | "amber";

const TONE_BOX: Record<Tone, string> = {
  accent:
    "border-[var(--pdp-lib-accent-fg)]/35 bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]",
  indigo: "border-indigo-500/30 bg-indigo-500/10 text-indigo-400",
  amber: "border-amber-500/30 bg-amber-500/10 text-amber-400",
};

const TONE_TEXT: Record<Tone, string> = {
  accent: "text-[#00b533]",
  indigo: "text-indigo-400",
  amber: "text-amber-400",
};

/* ------------------------------------------------------------------ */
/*  DATA                                                               */
/* ------------------------------------------------------------------ */

type StatKey = "attendance" | "averageGrade" | "pdpCoins" | "groupRank";

interface StatConfig {
  key: StatKey;
  value: number;
  prefix?: string;
  suffix?: string;
  Icon: ComponentType<{ className?: string }>;
  tone: Tone;
  trend?: "up" | "down" | "flat";
}

const STATS: StatConfig[] = [
  {
    key: "attendance",
    value: 98,
    suffix: "%",
    Icon: CheckCircle2,
    tone: "accent",
    trend: "up",
  },
  {
    key: "averageGrade",
    value: 96,
    suffix: "%",
    Icon: Award,
    tone: "indigo",
    trend: "up",
  },
  {
    key: "pdpCoins",
    value: 3120,
    Icon: CircleDollarSign,
    tone: "amber",
    trend: "up",
  },
  {
    key: "groupRank",
    value: 1,
    prefix: "#",
    Icon: Trophy,
    tone: "accent",
    trend: "flat",
  },
];

/* ------------------------------------------------------------------ */
/*  TREND ICON                                                         */
/* ------------------------------------------------------------------ */

function TrendIcon({
  trend,
  reduce,
}: {
  trend?: "up" | "down" | "flat";
  reduce: boolean;
}) {
  if (!trend || trend === "flat") return null;
  const isUp = trend === "up";
  const Icon = isUp ? TrendingUp : TrendingDown;
  return (
    <motion.span
      initial={reduce ? false : { opacity: 0, y: isUp ? 4 : -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35, ...SPRING }}
      className={`inline-flex items-center ${
        isUp ? "text-[#00b533]" : "text-red-400"
      }`}
    >
      <Icon className="size-3.5" aria-hidden />
    </motion.span>
  );
}

/* ------------------------------------------------------------------ */
/*  STAT CARD                                                          */
/* ------------------------------------------------------------------ */

function StatCard({
  stat,
  reduce,
  label,
}: {
  stat: StatConfig;
  reduce: boolean;
  label: string;
}) {
  const { Icon, tone, value, prefix, suffix, trend } = stat;

  return (
    <motion.div
      variants={rise}
      whileHover={reduce ? undefined : { y: -3 }}
      transition={SPRING}
      onPointerMove={trackPointer}
      className={`${CARD} group relative flex items-center gap-4 overflow-hidden rounded-2xl px-4 py-4 transition-[border-color,box-shadow] duration-300 hover:border-[#00b533]/45 hover:shadow-[0_18px_40px_-24px_rgba(0,181,51,0.55)] sm:px-5 sm:py-5`}
    >
      {/* pointer glow */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(320px_circle_at_var(--x)_var(--y),#00b533,transparent)] opacity-0 transition-opacity duration-300 group-hover:opacity-[0.08]"
      />

      <div
        className={`relative grid size-12 shrink-0 place-items-center rounded-xl border ${TONE_BOX[tone]}`}
      >
        <Icon className="size-5" />
      </div>

      <div className="relative min-w-0">
        <p className={`truncate text-xs font-medium ${MUTED}`}>{label}</p>
        <p
          className={`mt-0.5 flex items-center gap-1.5 text-2xl font-extrabold tracking-tight tabular-nums ${TONE_TEXT[tone]}`}
        >
          <NumberFlow
            value={value}
            prefix={prefix}
            suffix={suffix}
            format={{ useGrouping: true }}
          />
          <TrendIcon trend={trend} reduce={reduce} />
        </p>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  COMPONENT                                                          */
/* ------------------------------------------------------------------ */

export default function ParentsStatsGrid() {
  const { t } = useLazyTranslation("parentStatsAndGrids");
  const reduce = useReducedMotion() ?? false;

  return (
    <MotionConfig reducedMotion="user">
      <motion.section
        variants={stagger}
        initial={reduce ? false : "hidden"}
        animate="show"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4"
      >
        {STATS.map((stat) => (
          <StatCard
            key={stat.key}
            stat={stat}
            reduce={reduce}
            label={t(`stats.${stat.key}`)}
          />
        ))}
      </motion.section>
    </MotionConfig>
  );
}
