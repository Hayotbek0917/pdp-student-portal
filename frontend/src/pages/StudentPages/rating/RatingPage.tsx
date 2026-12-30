// i18nRatingPage.tsx
import { useState, useEffect } from "react";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  LayoutGroup,
  animate,
  useReducedMotion,
} from "framer-motion";
import { Trophy, Flame, Crown, Coins } from "lucide-react";
import confetti from "canvas-confetti";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";
import { useLeaderboardQuery } from "../../../shared/api/queries/student.queries";
import type {
  LeaderboardRowDto,
  MyRankDto,
} from "../../../shared/api/student.api";

const SPRING = { type: "spring", stiffness: 400, damping: 26 } as const;

type PodiumUser = {
  id: string;
  name: string;
  score: string;
  place: 1 | 2 | 3;
  initials: string;
};

type TabKey = "my" | "all" | "filial";

const PODIUM = {
  1: {
    ring: "from-yellow-500 via-yellow-400 to-yellow-500",
    text: "text-yellow-500",
    avatar: "size-16 sm:size-20 text-base sm:text-lg",
    block: "h-32 sm:h-44 from-[#292524] border-yellow-500/50",
    delay: 0.55,
  },
  2: {
    ring: "from-gray-500 via-gray-300 to-gray-500",
    text: "text-gray-400",
    avatar: "size-14 sm:size-16 text-sm",
    block: "h-24 sm:h-32 from-[#1e293b] border-gray-600/50",
    delay: 0.35,
  },
  3: {
    ring: "from-orange-700 via-orange-400 to-orange-700",
    text: "text-orange-700",
    avatar: "size-14 sm:size-16 text-sm",
    block: "h-20 sm:h-28 from-[#1e293b] border-orange-700/50",
    delay: 0.2,
  },
} as const;

const RANK_STYLE = [
  "border-yellow-500/50 bg-yellow-500/10 text-yellow-500",
  "border-gray-400/50 bg-gray-400/10 text-gray-400",
  "border-orange-500/50 bg-orange-500/10 text-orange-500",
];

const celebrate = () =>
  confetti({
    particleCount: 90,
    spread: 75,
    origin: { y: 0.45 },
    colors: ["#00b533", "#eab308", "#facc15"],
    disableForReducedMotion: true,
  });

function CountUp({ value }: { value: number }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);

  useEffect(() => {
    const controls = animate(0, value, {
      duration: reduce ? 0 : 1.4,
      ease: "easeOut",
      onUpdate: (v) => setN(Math.round(v)),
    });
    return () => controls.stop();
  }, [value, reduce]);

  return <>{n.toLocaleString()}</>;
}

function PodiumColumn({ user }: { user: PodiumUser }) {
  const { t, ready } = useLazyTranslation("studentRating");
  const place = user.place as 1 | 2 | 3;
  const s = PODIUM[place];
  const first = place === 1;

  return (
    <div className="flex flex-col items-center w-1/3 min-w-0">
      <motion.div
        initial={{ opacity: 0, scale: 0.4, y: -30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{
          type: "spring",
          stiffness: 220,
          damping: 15,
          delay: s.delay + 0.35,
        }}
        className="flex flex-col items-center w-full"
      >
        {first && (
          <motion.button
            type="button"
            onClick={celebrate}
            aria-label={t("podium.celebrateAria")}
            animate={{ y: [0, -6, 0], rotate: [-4, 4, -4] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            whileTap={{ scale: 0.85 }}
            className="mb-2 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-500"
          >
            <Trophy className="size-6 text-yellow-500 drop-shadow-[0_0_10px_rgba(234,179,8,0.5)]" />
          </motion.button>
        )}
        <motion.div
          whileHover={{ scale: 1.08 }}
          transition={SPRING}
          className={`relative rounded-full p-[3px] mb-2 overflow-hidden ${
            first ? "shadow-[0_0_30px_rgba(234,179,8,0.35)]" : ""
          }`}
        >
          <motion.span
            aria-hidden
            className={`absolute -inset-2 bg-gradient-to-tr ${s.ring}`}
            animate={first ? { rotate: 360 } : undefined}
            transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
          />
          <div
            className={`relative ${s.avatar} rounded-full bg-[#1A2235] flex items-center justify-center font-bold ${
              first
                ? "text-yellow-500"
                : place === 2
                  ? "text-gray-300"
                  : "text-orange-400"
            }`}
          >
            {user.initials}
          </div>
        </motion.div>
        <span className="w-full truncate text-center text-xs sm:text-base font-bold text-white tracking-[-0.01em]">
          {user.name}
        </span>
        <span
          className={`text-xs mb-3 tabular-nums ${first ? "text-yellow-500" : "text-gray-400"}`}
        >
          {user.score}
        </span>
      </motion.div>

      <motion.div
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{
          type: "spring",
          stiffness: 120,
          damping: 14,
          delay: s.delay,
        }}
        style={{ originY: 1 }}
        className={`relative w-full overflow-hidden rounded-t-[20px]
                      border-t-2 bg-gradient-to-b to-[#0f172a]
                      flex justify-center pt-4
                      ring-1 ring-inset ring-white/10
                      shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                      ${s.block}`}
      >
        {first && (
          <motion.div
            aria-hidden
            className="absolute inset-y-0 w-1/2 -skew-x-12
                        bg-gradient-to-r from-transparent via-yellow-500/15 to-transparent"
            initial={{ left: "-60%" }}
            animate={{ left: "130%" }}
            transition={{
              duration: 2,
              repeat: Infinity,
              repeatDelay: 2.5,
              delay: 1.5,
            }}
          />
        )}
        <span
          className={`relative text-4xl sm:text-6xl font-bold tracking-[-0.03em] ${s.text}`}
        >
          {place}
        </span>
      </motion.div>
    </div>
  );
}

const RatingSkeleton = () => {
  const colors = {
    baseColor: "var(--settings-card)",
    highlightColor: "var(--settings-border)",
  };
  return (
    <div className="w-full space-y-6">
      <Skeleton height={320} borderRadius={28} {...colors} />
      <Skeleton height={56} borderRadius={16} {...colors} />
      <div className="space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} height={80} borderRadius={20} {...colors} />
        ))}
      </div>
    </div>
  );
};

function MyRankCard({ myRank }: { myRank: MyRankDto }) {
  const { t, ready } = useLazyTranslation("studentRating");
  const reduce = useReducedMotion() ?? false;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative overflow-hidden flex items-center justify-between gap-3
                  bg-[#00b533]/10 backdrop-blur-xl rounded-[20px] p-4
                  border border-[#00b533]/30
                  ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                  shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_4px_20px_-10px_rgba(0,181,51,0.25)]
                  w-full"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-10"
      >
        {!reduce && (
          <span
            className="absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 -translate-x-full
                        bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                        transition-transform duration-[900ms] ease-out
                        group-hover:translate-x-[340%]"
          />
        )}
        <span
          className="absolute inset-0
                      bg-[radial-gradient(120%_120%_at_50%_0%,transparent_55%,rgba(0,0,0,0.18)_100%)]
                      opacity-70"
        />
      </span>

      <div className="relative z-20 flex items-center gap-3 sm:gap-4 min-w-0">
        <span className="text-lg font-bold text-[#00b533] tabular-nums">
          #{myRank.place}
        </span>
        <div className="relative size-10 shrink-0">
          <motion.span
            aria-hidden
            className="absolute inset-0 rounded-full border border-[#00b533]"
            animate={{ scale: [1, 1.5], opacity: [0.7, 0] }}
            transition={{ duration: 1.8, repeat: Infinity }}
          />
          <div
            className="size-10 rounded-full bg-[#00b533]/20 flex items-center justify-center
                            text-xs font-bold text-[#00b533]
                            ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                            shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
          >
            {myRank.initials}
          </div>
        </div>
        <span className="truncate text-sm font-semibold tracking-[-0.01em]">
          {myRank.name} {t("rank.you")}
        </span>
      </div>
      <span
        className="relative z-20 text-base font-bold text-[#00b533] tabular-nums
                        [text-shadow:0_1px_0_rgba(255,255,255,0.12),0_4px_12px_rgba(0,0,0,0.16)]"
      >
        <CountUp value={myRank.score} />
      </span>
    </motion.div>
  );
}

function LeaderRow({
  user,
  index,
  maxScore,
  activeTab,
}: {
  user: LeaderboardRowDto;
  index: number;
  maxScore: number;
  activeTab: TabKey;
}) {
  const { t, ready } = useLazyTranslation("studentRating");
  const reduce = useReducedMotion() ?? false;

  return (
    <motion.li
      initial={{ opacity: 0, x: -30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      whileHover={{ scale: 1.008, y: -2 }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 22,
        delay: index * 0.06,
      }}
      className="group relative overflow-hidden flex items-center justify-between gap-3
                  w-full rounded-[20px] p-4
                  bg-[var(--settings-card)]
                  border border-[var(--settings-border)]
                  ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                  shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.06)]
                  hover:border-[#00b533]/50 hover:shadow-[var(--pdp-card-hover-sh)]
                  transition-[border-color,box-shadow] duration-300
                  before:pointer-events-none before:absolute before:inset-0
                  before:rounded-[inherit]
                  before:shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]
                  after:pointer-events-none after:absolute after:inset-x-4 after:top-0
                  after:h-px after:bg-gradient-to-r after:from-transparent
                  after:via-white/25 after:to-transparent"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] z-10"
      >
        {!reduce && (
          <span
            className="absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 -translate-x-full
                        bg-gradient-to-r from-transparent via-[var(--pdp-shine)] to-transparent
                        transition-transform duration-[900ms] ease-out
                        group-hover:translate-x-[340%]"
          />
        )}
        <span
          className="absolute inset-0
                      bg-[radial-gradient(120%_120%_at_50%_0%,transparent_55%,rgba(0,0,0,0.18)_100%)]
                      opacity-70"
        />
      </span>

      <motion.span
        key={`${activeTab}-${user.id}`}
        aria-hidden
        className="absolute bottom-0 left-0 h-[3px] bg-gradient-to-r from-[#00b533] to-yellow-400
                    opacity-60 group-hover:opacity-100 z-10
                    shadow-[0_0_6px_#00b533]"
        initial={{ width: 0 }}
        animate={{ width: `${(user.score / maxScore) * 100}%` }}
        transition={{
          duration: 1.1,
          ease: "easeOut",
          delay: 0.2 + index * 0.08,
        }}
      />

      <div className="relative z-20 flex items-center gap-3 sm:gap-4 min-w-0">
        <span
          className={`w-6 shrink-0 flex justify-center text-sm font-bold ${
            ["text-yellow-500", "text-gray-400", "text-orange-500"][index] ??
            "text-[var(--settings-text-muted)]"
          }`}
        >
          {index === 0 ? (
            <Crown className="size-5" aria-label={t("rank.first")} />
          ) : (
            index + 1
          )}
        </span>
        <div
          className={`size-10 shrink-0 rounded-full border flex items-center justify-center
                        text-xs font-bold transition-transform
                        group-hover:rotate-6 group-hover:scale-110
                        ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                        shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]
                        ${
                          RANK_STYLE[index] ??
                          "border-transparent bg-gray-700 text-gray-300"
                        }`}
        >
          {user.initials}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm sm:text-base font-bold tracking-[-0.01em]">
            {user.name}
          </p>
          <p className="truncate text-xs text-[var(--settings-text-muted)]">
            {user.role}
          </p>
        </div>
      </div>

      <div className="relative z-20 flex items-center gap-4 sm:gap-8 shrink-0">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-yellow-500 tabular-nums">
          <Coins className="size-3.5" aria-hidden />
          {user.coins.toLocaleString()} tanga
        </span>
        <span className="min-w-[4.5rem] text-right text-sm sm:text-lg font-bold tabular-nums">
          <CountUp value={user.score} />{" "}
          <span className="text-xs font-semibold text-[var(--settings-text-muted)]">
            ball
          </span>
        </span>
      </div>
    </motion.li>
  );
}

export default function RatingPage() {
  const { t, ready } = useLazyTranslation("studentRating");
  const [activeTab, setActiveTab] = useState<TabKey>("my");
  const { data: ratingData, isLoading } = useLeaderboardQuery(activeTab);

  const leaderboard = ratingData?.leaderboard ?? [];
  const rawTop3 = ratingData?.top_3 ?? [];
  const myRank: MyRankDto = ratingData?.my_rank ?? {
    place: 0,
    name: "",
    score: 0,
    initials: "",
    distance_to_top3: 0,
    progress_to_top3_percent: 0,
  };

  // Visual podium order: 2nd (left), 1st (center tall), 3rd (right)
  const podiumSlots: PodiumUser[] = rawTop3.map((u, idx) => ({
    id: u.id,
    name: u.name,
    score: `${u.score.toLocaleString()} ball`,
    place: (idx + 1) as 1 | 2 | 3,
    initials: u.initials,
  }));
  const orderedTop3: PodiumUser[] =
    podiumSlots.length === 3
      ? [podiumSlots[1], podiumSlots[0], podiumSlots[2]]
      : podiumSlots;

  const maxScore = Math.max(1, ...leaderboard.map((u) => u.score));

  const TABS: { key: TabKey; label: string }[] = [
    { key: "my", label: t("tabs.my") },
    { key: "all", label: t("tabs.all") },
    { key: "filial", label: t("tabs.filial") },
  ];

  if (!ready) {
    return (
      <div className="min-h-screen bg-[var(--settings-bg)] p-4 sm:p-6 lg:p-8">
        <RatingSkeleton />
      </div>
    );
  }
  return (
    <MotionConfig reducedMotion="user">
      <div
        className="min-h-screen bg-[var(--settings-bg)] p-4
                        text-[var(--settings-text)] transition-colors duration-300
                        sm:p-6 lg:p-8 w-full"
      >
        <div className="w-full mx-auto">
          <div className="mb-6 flex items-center gap-3 border-b border-white/20 pb-4">
            <span
              className="inline-flex size-10 items-center justify-center rounded-[14px]
                          bg-[#00b533]/10 text-[#00b533]
                          ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                          shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.08)]"
            >
              <Trophy className="size-5" />
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-[-0.02em]">
              {t("page.title")}
            </h1>
          </div>
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div key="skeleton" exit={{ opacity: 0 }}>
                <RatingSkeleton />
              </motion.div>
            ) : (
              <motion.div
                key="content"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="w-full"
              >
                <section
                  className="relative w-full overflow-hidden rounded-[28px]
                              bg-[#0f172a] dark:bg-[#1A2235]
                              border border-white/5
                              ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                              shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_20px_60px_-12px_rgba(0,0,0,0.35)]
                              px-4 pt-6 sm:px-10 sm:pt-10 mb-8"
                >
                  <motion.div
                    aria-hidden
                    className="absolute -top-24 left-1/4 size-96 rounded-full
                                bg-[#00b533]/20 blur-[100px] pointer-events-none"
                    animate={{ x: [0, 80, 0], y: [0, 40, 0] }}
                    transition={{
                      duration: 10,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                  <motion.div
                    aria-hidden
                    className="absolute -bottom-24 right-1/4 size-96 rounded-full
                                bg-blue-500/20 blur-[100px] pointer-events-none"
                    animate={{ x: [0, -80, 0], y: [0, -40, 0] }}
                    transition={{
                      duration: 12,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />

                  <div className="relative flex flex-col lg:flex-row lg:items-end gap-8">
                    <div className="w-full lg:w-2/5 lg:pb-10 flex flex-col items-center lg:items-start text-center lg:text-left">
                      <div
                        className="inline-flex items-center gap-2 rounded-full
                                        bg-[#00b533]/10 border border-[#00b533]/20
                                        text-[#00b533] px-3 py-1.5 text-xs font-semibold
                                        uppercase tracking-[0.12em]
                                        shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
                      >
                        <Flame className="size-3.5" /> {t("hero.badge")}
                      </div>
                      <h2
                        className="text-3xl sm:text-5xl font-bold tracking-[-0.03em]
                                      text-white leading-[1.05] mb-4"
                      >
                        {t("hero.titleLine1")}
                        <br />
                        {t("hero.titleLine2")}
                      </h2>
                      <p className="text-sm text-gray-400 mb-6 max-w-sm">
                        {t("hero.subtitle")}
                      </p>
                      <div
                        className="w-full max-w-sm rounded-[20px] bg-black/40
                                        border border-white/5 p-4
                                        ring-1 ring-inset ring-white/10
                                        shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
                      >
                        <div className="flex justify-between text-xs font-semibold text-gray-300 mb-2">
                          <span>{t("hero.distanceLabel")}</span>
                          <span className="text-[#00b533]">
                            +{myRank.distance_to_top3.toLocaleString()} ball
                          </span>
                        </div>
                        <div
                          className="h-2 w-full rounded-full bg-gray-700/50 overflow-hidden
                                          shadow-[inset_0_1px_2px_rgba(0,0,0,0.35)]"
                        >
                          <motion.div
                            className="h-full rounded-full bg-gradient-to-r from-[#00b533] to-yellow-400
                                        shadow-[0_0_8px_#00b533,inset_0_1px_0_rgba(255,255,255,0.35)]"
                            initial={{ width: 0 }}
                            animate={{
                              width: `${myRank.progress_to_top3_percent}%`,
                            }}
                            transition={{
                              duration: 1.5,
                              ease: "easeOut",
                              delay: 0.8,
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="w-full lg:w-3/5 flex items-end justify-center gap-2 sm:gap-4">
                      {orderedTop3.map((u) => (
                        <PodiumColumn key={u.id} user={u} />
                      ))}
                    </div>
                  </div>
                </section>

                <LayoutGroup>
                  <div
                    className="flex w-full rounded-[16px] p-1.5 mb-6
                                    bg-[var(--settings-card)]
                                    border border-[var(--settings-border)]
                                    ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                                    shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_8px_rgba(0,0,0,0.06)]"
                  >
                    {TABS.map((tab) => (
                      <button
                        key={tab.key}
                        type="button"
                        aria-pressed={activeTab === tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={`relative flex-1 py-3 text-sm font-semibold rounded-[12px]
                                      transition-colors
                                      focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#00b533] ${
                                        activeTab === tab.key
                                          ? "text-[var(--settings-text)]"
                                          : "text-[var(--settings-text-muted)] hover:text-[var(--settings-text)]"
                                      }`}
                      >
                        {activeTab === tab.key && (
                          <motion.span
                            layoutId="tab-pill"
                            className="absolute inset-0 rounded-[12px]
                                        bg-[var(--settings-bg)]
                                        ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                                        shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(0,0,0,0.10)]"
                            transition={{
                              type: "spring",
                              stiffness: 380,
                              damping: 30,
                            }}
                          />
                        )}
                        <span className="relative">{tab.label}</span>
                      </button>
                    ))}
                  </div>
                </LayoutGroup>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: activeTab === "all" ? -20 : 20 }}
                    transition={{ duration: 0.25 }}
                    className="w-full"
                  >
                    <ul className="flex flex-col gap-3 w-full">
                      {leaderboard.map((user, i) => (
                        <LeaderRow
                          key={user.id}
                          user={user}
                          index={i}
                          maxScore={maxScore}
                          activeTab={activeTab}
                        />
                      ))}
                    </ul>
                    <div className="sticky bottom-4 z-20 mt-6">
                      <MyRankCard myRank={myRank} />
                    </div>
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}
