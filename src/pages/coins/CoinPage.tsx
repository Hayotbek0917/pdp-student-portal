import { useEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  AnimatePresence,
  type Variants,
} from "motion/react";
import NumberFlow from "@number-flow/react";
import confetti from "canvas-confetti";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import {
  Gamepad2,
  Swords,
  Puzzle,
  Trophy,
  ArrowRight,
  Sparkles,
  Zap,
  TrendingUp,
} from "lucide-react";
import { Button } from "../../shared/ui/Button/Button";

import coins from "../../shared/assets/images/coins.png";
import stars from "../../shared/assets/images/books.png";

// ─── Easing & variants ───
const EASE = [0.22, 1, 0.36, 1] as const;

const containerVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: EASE },
  },
};

const heroBlock = (delay: number): Variants => ({
  hidden: { opacity: 0, y: 32, scale: 0.96 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 220,
      damping: 22,
      mass: 0.9,
      delay,
    },
  },
});

// ─── Данные (без изменений) ───
const GAMES = [
  {
    id: 1,
    title: "Duel",
    description:
      "Do'stingizni jangga chorlang va bilimingizni sinab ko'ring. G'olib tanga oladi.",
    icon: Swords,
    reward: 50,
    rewardLabel: "+50 tanga",
    bgIcon: "bg-blue-500/10",
    colorIcon: "text-blue-500",
    barColor: "bg-blue-500",
    progress: 0.72,
    difficulty: "O'rta",
  },
  {
    id: 2,
    title: "Tezkor Savol",
    description:
      "30 soniya ichida imkon qadar ko'proq savollarga to'g'ri javob bering.",
    icon: Puzzle,
    reward: 20,
    rewardLabel: "+20 tanga",
    bgIcon: "bg-purple-500/10",
    colorIcon: "text-purple-500",
    barColor: "bg-purple-500",
    progress: 0.88,
    difficulty: "Oson",
  },
  {
    id: 3,
    title: "Kod Jangi",
    description:
      "Frontend va Backend dasturchilar o'rtasidagi qiziqarli kodlash musobaqasi.",
    icon: Gamepad2,
    reward: 100,
    rewardLabel: "+100 tanga",
    bgIcon: "bg-[#00b533]/10",
    colorIcon: "text-[#00b533]",
    barColor: "bg-[#00b533]",
    progress: 0.45,
    difficulty: "Qiyin",
  },
] as const;

// ─── Хук имитации загрузки (можно заменить на реальный fetch) ───
function useFakeLoading(duration = 900) {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), duration);
    return () => clearTimeout(t);
  }, [duration]);
  return loading;
}

// ─── Счётчик ───
function Counter({
  value,
  reduce,
  className,
}: {
  value: number;
  reduce: boolean;
  className?: string;
}) {
  const [display, setDisplay] = useState(reduce ? value : 0);

  useEffect(() => {
    if (reduce) {
      setDisplay(value);
      return;
    }
    const duration = 1200;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(value * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, reduce]);

  return (
    <NumberFlow
      value={display}
      locales="ru-RU"
      className={className}
      format={{ useGrouping: true }}
    />
  );
}

// ─── Прогресс-бар ───
function ProgressBar({
  value,
  colorClass,
  reduce,
}: {
  value: number;
  colorClass: string;
  reduce: boolean;
}) {
  const pct = Math.round(value * 100);
  return (
    <div className="flex items-center gap-2">
      <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-[var(--settings-border)]">
        <motion.div
          className={`h-full rounded-full ${colorClass}`}
          initial={{ width: reduce ? `${pct}%` : "0%" }}
          whileInView={{ width: `${pct}%` }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 1, ease: EASE, delay: 0.15 }}
        />
      </div>
      <span className="text-[11px] font-semibold tabular-nums text-[var(--settings-text-muted)]">
        {pct}%
      </span>
    </div>
  );
}

// ─── Skeleton: HERO ───
function HeroSkeleton() {
  return (
    <div className="relative w-full overflow-hidden rounded-3xl bg-[var(--settings-card)] border border-[var(--settings-border)] shadow-sm">
      <div className="relative z-10 p-6 sm:p-10">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div className="space-y-2">
            <Skeleton width={110} height={10} />
            <Skeleton width={180} height={18} />
          </div>
          <Skeleton width={180} height={44} borderRadius={16} />
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-8 w-full max-w-4xl mx-auto">
          {/* Tangalar */}
          <div className="flex flex-col items-center gap-3 flex-1">
            <Skeleton circle width={80} height={80} />
            <Skeleton width={120} height={40} />
            <Skeleton width={80} height={12} />
          </div>

          <div className="hidden md:block w-px h-32 bg-[var(--settings-border)] opacity-50" />

          {/* Ballar */}
          <div className="flex flex-col items-center gap-3 flex-1">
            <Skeleton circle width={80} height={80} />
            <Skeleton width={140} height={40} />
            <Skeleton width={70} height={12} />
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[var(--settings-border)] flex items-center justify-between gap-3">
          <Skeleton width={160} height={12} />
          <Skeleton width={120} height={12} />
        </div>
      </div>
    </div>
  );
}

// ─── Skeleton: карточка игры ───
function GameCardSkeleton() {
  return (
    <div className="relative flex flex-col overflow-hidden rounded-3xl bg-[var(--settings-card)] border border-[var(--settings-border)] shadow-sm">
      <div className="h-1 w-full bg-[var(--settings-border)]" />
      <div className="flex flex-col flex-1 p-6 sm:p-7">
        <div className="flex items-start justify-between mb-5">
          <Skeleton width={56} height={56} borderRadius={16} />
          <Skeleton width={90} height={28} borderRadius={999} />
        </div>

        <Skeleton width={60} height={10} style={{ marginBottom: 10 }} />
        <Skeleton width={"60%"} height={22} style={{ marginBottom: 8 }} />
        <Skeleton count={2} height={12} style={{ marginBottom: 4 }} />

        <div className="mt-auto space-y-3 pt-4">
          <Skeleton width={70} height={10} />
          <Skeleton height={6} borderRadius={999} />
          <div className="flex items-center justify-between pt-3 border-t border-[var(--settings-border)]">
            <Skeleton width={50} height={12} />
            <Skeleton width={100} height={36} borderRadius={12} />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Skeleton: секция игр ───
function GamesSkeleton() {
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6">
        <div className="space-y-2">
          <Skeleton width={200} height={26} />
          <Skeleton width={160} height={14} />
        </div>
        <Skeleton width={220} height={12} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <GameCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

// ─── Карточка игры ───
function GameCard({
  game,
  index,
  reduce,
}: {
  game: (typeof GAMES)[number];
  index: number;
  reduce: boolean;
}) {
  const Icon = game.icon;

  const handlePlay = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    confetti({
      particleCount: 40,
      spread: 60,
      startVelocity: 28,
      gravity: 0.9,
      ticks: 90,
      origin: {
        x: (rect.left + rect.width / 2) / window.innerWidth,
        y: (rect.top + rect.height / 2) / window.innerHeight,
      },
      colors: ["#00b533", "#22c55e", "#a3e635"],
      disableForReducedMotion: true,
    });
  };

  return (
    <motion.div
      variants={itemVariants}
      whileHover={reduce ? undefined : { y: -6 }}
      whileTap={reduce ? undefined : { scale: 0.98 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
      className="group relative flex flex-col overflow-hidden rounded-3xl bg-[var(--settings-card)] border border-[var(--settings-border)] hover:border-[#00b533]/40 shadow-sm hover:shadow-xl transition-colors duration-300"
    >
      {/* ✨ Hover shine-эффект */}
      {!reduce && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                     -translate-x-full group-hover:translate-x-[320%]
                     transition-transform duration-[900ms]
                     bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                     z-10"
        />
      )}

      <div className={`relative z-20 h-1 w-full ${game.barColor} opacity-80`} />

      <div className="relative z-20 flex flex-col flex-1 p-6 sm:p-7">
        <div className="flex items-start justify-between mb-5">
          <motion.div
            whileHover={reduce ? undefined : { rotate: -8, scale: 1.08 }}
            transition={{ type: "spring", stiffness: 300, damping: 18 }}
            className={`inline-flex items-center justify-center p-3.5 rounded-2xl ${game.bgIcon} ${game.colorIcon}`}
          >
            <Icon className="size-7" />
          </motion.div>

          <div className="flex items-center gap-1.5 rounded-full bg-[var(--settings-bg)] border border-[var(--settings-border)] px-3 py-1.5">
            <Trophy className="size-3.5 text-yellow-500" />
            <span className="text-xs font-bold text-[var(--settings-text)] tabular-nums">
              {game.rewardLabel}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--settings-text-muted)]">
            {game.difficulty}
          </span>
          <span className="h-0.5 w-6 rounded-full bg-[var(--settings-border)]" />
          <span className="text-[10px] font-semibold tabular-nums text-[var(--settings-text-muted)]">
            #{index + 1}
          </span>
        </div>

        <h3 className="text-xl sm:text-2xl font-bold mb-1.5 text-[var(--settings-text)] tracking-tight">
          {game.title}
        </h3>
        <p className="text-sm text-[var(--settings-text-muted)] leading-relaxed mb-5">
          {game.description}
        </p>

        <div className="mt-auto space-y-3">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--settings-text-muted)]">
            <span className="flex items-center gap-1">
              <TrendingUp className="size-3.5" />
              Faollik
            </span>
          </div>
          <ProgressBar
            value={game.progress}
            colorClass={game.barColor}
            reduce={reduce}
          />

          <div className="flex items-center justify-between pt-3 border-t border-[var(--settings-border)]">
            <span className="text-xs font-semibold text-[var(--settings-text-muted)]">
              Mukofot
            </span>
            <Button
              variant="primary"
              onClick={handlePlay}
              className="gap-2 px-4 py-2 rounded-xl font-bold text-sm group-hover:gap-3 transition-all duration-300"
            >
              O'ynash
              <motion.span
                className="inline-flex"
                whileHover={reduce ? undefined : { x: 2 }}
              >
                <ArrowRight className="size-4" />
              </motion.span>
            </Button>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute -top-16 -right-16 size-40 rounded-full bg-[#00b533]/0 blur-3xl group-hover:bg-[#00b533]/10 transition-colors duration-500" />
    </motion.div>
  );
}

// ─── Главная страница ───
export default function CoinPage() {
  const reduce = useReducedMotion() ?? false;
  const [activeStat, setActiveStat] = useState<"coins" | "points">("coins");
  const loading = useFakeLoading(900);

  const tabs = [
    { key: "coins" as const, label: "Tangalar", icon: Zap },
    { key: "points" as const, label: "Ballar", icon: Sparkles },
  ];

  return (
    <SkeletonTheme
      baseColor="var(--settings-border)"
      highlightColor="var(--settings-card)"
    >
      <div className="min-h-screen bg-[var(--settings-bg)] text-[var(--settings-text)] p-4 sm:p-8 transition-colors duration-300">
        <div className="w-full mx-auto max-w-7xl space-y-8">
          {/* ═══════════ HERO ═══════════ */}
          <AnimatePresence mode="wait" initial={false}>
            {loading ? (
              <motion.div
                key="hero-skeleton"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <HeroSkeleton />
              </motion.div>
            ) : (
              <motion.section
                key="hero-content"
                initial="hidden"
                animate="show"
                variants={heroBlock(0.05)}
                className="group relative w-full overflow-hidden rounded-3xl bg-[var(--settings-card)] border border-[var(--settings-border)] shadow-sm"
              >
                {/* ✨ Hover shine-эффект */}
                {!reduce && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                               -translate-x-full group-hover:translate-x-[320%]
                               transition-transform duration-[900ms]
                               bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                               z-10"
                  />
                )}

                <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 size-72 rounded-full bg-[#00b533]/10 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-32 right-0 size-72 rounded-full bg-[#00b533]/5 blur-3xl" />

                <div className="relative z-20 p-6 sm:p-10">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-widest text-[var(--settings-text-muted)]">
                        Sizning hisobingiz
                      </p>
                      <h1 className="text-lg sm:text-xl font-bold text-[var(--settings-text)] mt-1">
                        Balans va statistika
                      </h1>
                    </div>

                    <div className="relative inline-flex items-center gap-1 rounded-2xl bg-[var(--settings-bg)] border border-[var(--settings-border)] p-1">
                      {tabs.map((tab) => {
                        const active = activeStat === tab.key;
                        const Icon = tab.icon;
                        return (
                          <button
                            key={tab.key}
                            onClick={() => setActiveStat(tab.key)}
                            className="relative z-10 flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold transition-colors"
                            style={{
                              color: active
                                ? "var(--settings-bg)"
                                : "var(--settings-text-muted)",
                            }}
                          >
                            {active && (
                              <motion.span
                                layoutId="tab-pill"
                                className="absolute inset-0 -z-10 rounded-xl bg-[var(--settings-text)]"
                                transition={{
                                  type: "spring",
                                  stiffness: 400,
                                  damping: 32,
                                }}
                              />
                            )}
                            <Icon className="size-4" />
                            {tab.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-col md:flex-row items-center justify-between gap-8 w-full max-w-4xl mx-auto">
                    <motion.div
                      variants={heroBlock(0.15)}
                      className="flex flex-col items-center gap-3 flex-1"
                    >
                      <motion.div
                        animate={reduce ? undefined : { rotateY: [0, 360] }}
                        transition={{
                          duration: 1.2,
                          repeat: Infinity,
                          repeatDelay: 3.8,
                          ease: "easeInOut",
                        }}
                        style={{ transformPerspective: 400 }}
                      >
                        <img
                          src={coins}
                          alt="Tangalar"
                          className="size-16 sm:size-20 object-contain drop-shadow-md"
                        />
                      </motion.div>

                      <Counter
                        value={2450}
                        reduce={reduce}
                        className="font-extrabold tracking-tight text-[var(--settings-text)] text-4xl sm:text-5xl leading-none tabular-nums"
                      />
                      <p className="text-sm font-semibold text-[var(--settings-text-muted)] tracking-wide uppercase">
                        Tangalar
                      </p>
                    </motion.div>

                    <motion.div
                      variants={heroBlock(0.25)}
                      className="hidden md:block w-px h-32 bg-[var(--settings-border)]"
                    />

                    <motion.div
                      variants={heroBlock(0.3)}
                      className="flex flex-col items-center gap-3 flex-1"
                    >
                      <motion.div
                        animate={
                          reduce
                            ? undefined
                            : { scale: [1, 1.15, 1], rotate: [0, 10, 0] }
                        }
                        transition={{
                          duration: 1.4,
                          repeat: Infinity,
                          repeatDelay: 2.6,
                          ease: "easeInOut",
                          delay: 1,
                        }}
                      >
                        <img
                          src={stars}
                          alt="Ballar"
                          className="size-16 sm:size-20 object-contain drop-shadow-md"
                        />
                      </motion.div>

                      <Counter
                        value={12840}
                        reduce={reduce}
                        className="font-extrabold tracking-tight text-[var(--settings-text)] text-4xl sm:text-5xl leading-none tabular-nums"
                      />
                      <p className="text-sm font-semibold text-[var(--settings-text-muted)] tracking-wide uppercase">
                        Ballar
                      </p>
                    </motion.div>
                  </div>

                  <motion.div
                    variants={heroBlock(0.4)}
                    className="mt-8 pt-6 border-t border-[var(--settings-border)] flex items-center justify-center sm:justify-between flex-wrap gap-3 text-xs"
                  >
                    <div className="flex items-center gap-1.5 text-[var(--settings-text-muted)] font-medium">
                      <Sparkles className="size-3.5 text-[#00b533]" />
                      <span>Bugun +180 tanga ishladingiz</span>
                    </div>
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={activeStat}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        className="font-bold text-[var(--settings-text)] tabular-nums"
                      >
                        {activeStat === "coins"
                          ? "2450 tanga mavjud"
                          : "12840 ball to'plangan"}
                      </motion.span>
                    </AnimatePresence>
                  </motion.div>
                </div>
              </motion.section>
            )}
          </AnimatePresence>

          {/* ═══════════ ИГРЫ ═══════════ */}
          <AnimatePresence mode="wait" initial={false}>
            {loading ? (
              <motion.div
                key="games-skeleton"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <GamesSkeleton />
              </motion.div>
            ) : (
              <motion.div
                key="games-content"
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.2 }}
                variants={containerVariants}
              >
                <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold flex items-center gap-2 text-[var(--settings-text)]">
                      <Sparkles className="size-6 text-[#00b533]" />
                      Tanga ishlash
                    </h2>
                    <p className="text-sm text-[var(--settings-text-muted)] mt-1">
                      O'yinlarni tanlang va mukofot oling
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[var(--settings-text-muted)] hidden sm:inline">
                    Eng yaxshi o'yinchilar bilan raqobatlashing
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                  {GAMES.map((game, i) => (
                    <GameCard
                      key={game.id}
                      game={game}
                      index={i}
                      reduce={reduce}
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </SkeletonTheme>
  );
}
