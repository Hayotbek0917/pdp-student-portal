import {
  memo,
  useState,
  type MemoExoticComponent,
  type ReactElement,
} from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { safeArray } from "../../../../shared/utils/safe-array";
import { MiniGame } from "../../types/dashboard.types";
import { Gamepad2, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import typingracePhoto from "../../../../shared/assets/images/typing-race-image.jpeg";
import bugdetective from "../../../../shared/assets/images/bug-detective-images.jpeg";
import kahoot from "../../../../shared/assets/images/kahoot-images.jpeg";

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

// Чуть увеличил высоту, чтобы фон-фото смотрелось лучше
const CARD_SIZE = {
  W: "w-full",
  H: "h-[96px] sm:h-[104px]",
};

type GameVisual = {
  photo: string;
  title: string;
  subtitle?: string;
  href: string;
};

const GAME_VISUALS: Record<string, GameVisual> = {
  "1": {
    photo: typingracePhoto,
    title: "Typing Race",
    href: "/typingrace",
  },
  "2": {
    photo: kahoot,
    title: "Tezkor Savol",
    subtitle: "Tez kunda",
    href: "",
  },
  "3": {
    photo: bugdetective,
    title: "Bug Detective",
    href: "/bugdetective",
  },
};

const FALLBACK_VISUAL: GameVisual = {
  photo: "",
  title: "Мини-игра",
  subtitle: "Скоро",
  href: "/",
};

function getGameVisual(game: MiniGame): GameVisual {
  const key = String(game.id ?? "");
  return (
    GAME_VISUALS[key] ?? {
      ...FALLBACK_VISUAL,
      title: game.title || FALLBACK_VISUAL.title,
    }
  );
}

function GameCard({
  game,
  reduce,
}: {
  game: MiniGame;
  reduce: boolean;
}) {
  const visual = getGameVisual(game);
  const [imgFailed, setImgFailed] = useState(false);
  const showPhoto = Boolean(visual.photo) && !imgFailed;
  const isDisabled = !visual.href;

  return (
    <MotionLink
      to={visual.href || "#"}
      onClick={(e) => {
        if (isDisabled) e.preventDefault();
      }}
      aria-disabled={isDisabled || undefined}
      variants={cardVariants}
      whileHover={reduce ? undefined : { y: -2 }}
      whileTap={reduce ? undefined : { scale: 0.98 }}
      transition={{ type: "spring", stiffness: 400, damping: 26 }}
      className={`relative overflow-hidden group ${CARD_SIZE.W} ${CARD_SIZE.H}
                 flex flex-col justify-end
                 rounded-[24px] bg-[var(--pdp-card-bg)] text-white
                 border border-[var(--pdp-card-border)]
                 ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                 p-3.5 sm:p-4 text-left cursor-pointer
                 ${reduce ? "" : "hover:border-[var(--pdp-card-hover-br)] hover:shadow-[var(--pdp-card-hover-sh)]"}
                 transition-[border-color,box-shadow,transform] duration-300
                 will-change-transform
                 focus-visible:outline-2 focus-visible:outline-offset-2
                 focus-visible:outline-[var(--pdp-lib-accent-fg)]
                 before:pointer-events-none before:absolute before:inset-0
                 before:rounded-[inherit] before:z-30
                 before:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]`}
    >
      {/* Фон-фото на весь div */}
      {showPhoto ? (
        <img
          src={visual.photo}
          alt={visual.title}
          onError={() => setImgFailed(true)}
          draggable={false}
          className="pointer-events-none absolute inset-0 size-full object-cover object-center
                     transition-transform duration-500 ease-out
                     group-hover:scale-[1.06]"
        />
      ) : (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid place-items-center
                     bg-[var(--pdp-lib-accent-soft)] text-[var(--pdp-lib-accent-fg)]"
        >
          <Gamepad2 className="size-8" />
        </span>
      )}

      {/* Затемнение поверх фото для читаемости текста */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10
                   bg-gradient-to-t from-black/85 via-black/40 to-black/10"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10
                   bg-[radial-gradient(120%_120%_at_50%_0%,transparent_55%,rgba(0,0,0,0.35)_100%)]"
      />

      {/* Блик при hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-20"
      >
        {!reduce && (
          <span
            className="absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                       -translate-x-full group-hover:translate-x-[340%]
                       transition-transform duration-[900ms] ease-out
                       bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent"
          />
        )}
      </span>

      {/* Название + стрелка */}
      <div className="relative z-20 flex items-end justify-between gap-2">
        <span className="flex flex-col min-w-0">
          <span className="text-[13px] sm:text-sm font-semibold text-white truncate tracking-[-0.01em] drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
            {visual.title}
          </span>
          {visual.subtitle && (
            <span className="text-[11px] text-white/70 truncate drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
              {visual.subtitle}
            </span>
          )}
        </span>

        <span
          aria-hidden="true"
          className="grid place-items-center shrink-0 size-7 rounded-full
                     bg-white/15 text-white backdrop-blur-sm
                     border border-white/20
                     shadow-[0_1px_2px_rgba(0,0,0,0.25)]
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

function MiniGamesListBase({ games }: MiniGamesListProps) {
  const items = safeArray(games);
  const reduce = useReducedMotion() ?? false;
  if (!items.length) return null;

  return (
    <motion.div
      variants={listVariants}
      initial={reduce ? false : "hidden"}
      animate="show"
      className="grid grid-cols-1 gap-4 sm:gap-5 lg:gap-6 w-full min-w-0"
    >
      {items.map((game) => (
        <GameCard key={game.id} game={game} reduce={reduce} />
      ))}
    </motion.div>
  );
}

export const MiniGamesList: MemoExoticComponent<
  (props: MiniGamesListProps) => ReactElement | null
> = memo(MiniGamesListBase);
