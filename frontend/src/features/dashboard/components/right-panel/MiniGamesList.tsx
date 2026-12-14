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
  hidden: { opacity: 0, y: 16, scale: 0.97 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.55, ease: EASE },
  },
};

const MotionLink = motion.create(Link);

// ============================================================
// 🔧 РАЗМЕРЫ КАРТОЧЕК — МЕНЯЙ ЗДЕСЬ
// ============================================================
const CARD_SIZE = {
  W: "w-full", // 🔧 ширина карточки
  H: "h-[150px]", // 🔧 высота карточки
};

function GameCard({
  game,
  index,
  reduce,
  comingSoonText,
}: {
  game: MiniGame;
  index: number;
  reduce: boolean;
  comingSoonText: string;
}) {
  return (
    <MotionLink
      to="/dnx"
      onClick={(e) => {
        e.preventDefault();
        alert(comingSoonText);
      }}
      variants={cardVariants}
      className={`relative overflow-hidden group ${CARD_SIZE.W} ${CARD_SIZE.H}
                 flex flex-col justify-between
                 rounded-2xl bg-[var(--pdp-card-bg)] border border-[var(--pdp-card-border)]
                 p-3.5 sm:p-4 text-left cursor-pointer
                 hover:border-[var(--pdp-card-hover-br)]
                 hover:shadow-[var(--pdp-card-hover-sh)]
                 transition-[border-color,box-shadow] duration-300
                 focus-visible:outline-2 focus-visible:outline-offset-2
                 focus-visible:outline-[var(--pdp-lib-accent-fg)]`}
    >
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

      <div className="relative z-20 shrink-0 size-10">
        {!reduce && (
          <motion.span
            aria-hidden="true"
            className="absolute inset-0 rounded-lg bg-[var(--pdp-lib-accent)]"
            animate={{ scale: [1, 1.5], opacity: [0.28, 0] }}
            transition={{
              duration: 2.4,
              repeat: Infinity,
              ease: "easeOut",
              delay: index * 0.3,
            }}
          />
        )}
        <div
          className="relative grid place-items-center size-full rounded-lg
                     bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]"
        >
          <Gamepad2 className="size-5" aria-hidden="true" />
        </div>
      </div>

      <div className="relative z-20 flex items-end justify-between gap-2">
        <span className="text-[13px] sm:text-sm font-semibold text-[var(--pdp-lib-fg)] truncate">
          {game.title}
        </span>

        <span
          aria-hidden="true"
          className="grid place-items-center shrink-0 size-6 rounded-md
                     bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]"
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
  const { t } = useTranslation("dashboard");
  const items = safeArray(games);
  const reduce = useReducedMotion() ?? false;
  if (!items.length) return null;

  const comingSoonText = t("miniGames2.comingSoon");

  return (
    <motion.div
      variants={listVariants}
      initial={reduce ? false : "hidden"}
      animate="show"
      className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 w-full min-w-0"
    >
      {items.map((game, i) => (
        <GameCard
          key={game.id}
          game={game}
          index={i}
          reduce={reduce}
          comingSoonText={comingSoonText}
        />
      ))}
    </motion.div>
  );
}

export const MiniGamesList: MemoExoticComponent<
  (props: MiniGamesListProps) => ReactElement | null
> = memo(MiniGamesListBase);
