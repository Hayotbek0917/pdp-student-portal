import { memo, type MemoExoticComponent, type ReactElement } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { useTranslation } from "react-i18next";
import { safeArray } from "../../../../shared/utils/safe-array";
import { MiniGame } from "../../types/dashboard.types";
import { Gamepad2, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const EASE = [0.22, 1, 0.36, 1] as const;

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.97 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.6, ease: EASE },
  },
};

const MotionLink = motion.create(Link);

// ============================================================
// 🔧 РАЗМЕРЫ КАРТОЧЕК — МЕНЯЙ ЗДЕСЬ
// ============================================================
const CARD_SIZE = {
  W: "w-full",
  H: "h-[150px]",
};

function GameCard({
  game,
  index,
  reduce,
}: {
  game: MiniGame;
  index: number;
  reduce: boolean;
}) {
  return (
    <MotionLink
      to="/typingrace"
      variants={cardVariants}
      whileHover={reduce ? undefined : { y: -2 }}
      whileTap={reduce ? undefined : { scale: 0.98 }}
      transition={{ type: "spring", stiffness: 400, damping: 26 }}
      className={`relative overflow-hidden group ${CARD_SIZE.W} ${CARD_SIZE.H}
                 flex flex-col justify-between
                 rounded-[24px] bg-[var(--pdp-card-bg)] text-[var(--pdp-lib-fg)]
                 border border-[var(--pdp-card-border)]
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 p-3.5 sm:p-4 text-left cursor-pointer
                 ${reduce ? "" : "hover:border-[var(--pdp-card-hover-br)] hover:shadow-[var(--pdp-card-hover-sh)]"}
                 transition-[border-color,box-shadow,transform] duration-300
                 will-change-transform
                 focus-visible:outline-2 focus-visible:outline-offset-2
                 focus-visible:outline-[var(--pdp-lib-accent-fg)]
                 before:pointer-events-none before:absolute before:inset-0
                 before:rounded-[inherit]
                 before:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                 after:pointer-events-none after:absolute after:inset-x-4 after:top-0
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
                       -translate-x-full group-hover:translate-x-[340%]
                       transition-transform duration-[900ms] ease-out
                       bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent"
          />
        )}

        {!reduce && (
          <motion.span
            className="absolute -top-12 -right-12 size-32 rounded-full
                       blur-[44px] bg-[var(--pdp-lib-accent)] opacity-55"
            animate={{ x: [0, -22, 0], y: [0, 20, 0] }}
            transition={{
              duration: 10 + (index % 3) * 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        )}

        <span
          className="absolute inset-0
                     bg-[radial-gradient(120%_120%_at_50%_0%,transparent_55%,rgba(0,0,0,0.18)_100%)]
                     opacity-70"
        />
      </span>

      <div className="relative z-20 shrink-0 size-10">
        {!reduce && (
          <motion.span
            aria-hidden="true"
            className="absolute inset-0 rounded-[12px] bg-[var(--pdp-lib-accent)]"
            animate={{ scale: [1, 1.5], opacity: [0.28, 0] }}
            transition={{
              duration: 2.6,
              repeat: Infinity,
              ease: "easeOut",
              delay: index * 0.3,
            }}
          />
        )}
        <div
          className="relative grid place-items-center size-full rounded-[12px]
                     bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]
                     border border-white/10 dark:border-white/15
                     shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_1px_2px_rgba(0,0,0,0.10)]
                     transition-transform duration-300 ease-out
                     group-hover:scale-105"
        >
          <Gamepad2 className="size-5" aria-hidden="true" />
        </div>
      </div>

      <div className="relative z-20 flex items-end justify-between gap-2">
        <span className="text-[13px] sm:text-sm font-semibold text-[var(--pdp-lib-fg)] truncate tracking-[-0.01em]">
          {game.title}
        </span>

        <span
          aria-hidden="true"
          className="grid place-items-center shrink-0 size-7 rounded-full
                     bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]
                     border border-white/10 dark:border-white/15
                     shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_1px_2px_rgba(0,0,0,0.10)]
                     transition-transform duration-300 ease-out
                     group-hover:scale-110"
        >
          <ArrowRight className="size-3.5" />
        </span>
      </div>
    </MotionLink>
  );
}

export interface MiniGamesListProps {
  games?: MiniGame[];
  maxHeight?: string;
}

function MiniGamesListBase({
  games,
  maxHeight: _maxHeight,
}: MiniGamesListProps) {
  const { t: _t } = useTranslation("dashboard");
  const items = safeArray(games);
  const reduce = useReducedMotion() ?? false;
  if (!items.length) return null;

  return (
    <motion.div
      variants={listVariants}
      initial={reduce ? false : "hidden"}
      animate="show"
      className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 w-full min-w-0"
    >
      {items.map((game, i) => (
        <GameCard key={game.id} game={game} index={i} reduce={reduce} />
      ))}
    </motion.div>
  );
}

export const MiniGamesList: MemoExoticComponent<
  (props: MiniGamesListProps) => ReactElement | null
> = memo(MiniGamesListBase);
