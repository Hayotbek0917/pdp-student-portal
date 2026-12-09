import { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Star, Trophy, User } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

// Namuna ma'lumotlar
const TOP_3 = [
  { id: 1, name: "Javohir", score: "2", place: 2 },
  { id: 2, name: "Madina", score: "1", place: 1 },
  { id: 3, name: "Diyor", score: "3", place: 3 },
];

const LEADERBOARD = [
  { id: 1, name: "Madina Tursunova", score: 14280 },
  { id: 2, name: "Javohir Aliyev", score: 13650 },
  { id: 3, name: "Diyor Rustamov", score: 12840 },
  { id: 4, name: "Shahnoza Sobirova", score: 12400 },
  { id: 5, name: "Bekzod Umarov", score: 12150 },
];

const MY_RANK = { place: 12, name: "Azizbek", score: 12840 };

// ─── Skeleton komponenti ───
const RatingSkeleton = () => (
  <div className="max-w-5xl mx-auto space-y-6">
    <Skeleton
      height={40}
      width={200}
      className="mb-6"
      baseColor="var(--settings-card)"
      highlightColor="var(--settings-border)"
    />
    <Skeleton
      height={280}
      borderRadius={24}
      baseColor="var(--settings-card)"
      highlightColor="var(--settings-border)"
    />
    <Skeleton
      height={56}
      borderRadius={16}
      baseColor="var(--settings-card)"
      highlightColor="var(--settings-border)"
    />
    <div className="space-y-3 mt-6">
      {[1, 2, 3, 4, 5].map((i) => (
        <Skeleton
          key={i}
          height={72}
          borderRadius={16}
          baseColor="var(--settings-card)"
          highlightColor="var(--settings-border)"
        />
      ))}
    </div>
  </div>
);

export default function RatingPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"my" | "all">("all");
  const reduce = useReducedMotion() ?? false;

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-[var(--settings-bg)] text-[var(--settings-text)] p-4 sm:p-8 transition-colors duration-300">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-6">
          Reyting
        </h1>

        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <RatingSkeleton />
            </motion.div>
          ) : (
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              {/* ─── TOP 3 PODIUM (SARIQ FON) ─── */}
              <div className="group relative bg-[#fbbf24] rounded-3xl p-6 sm:p-8 mb-6 overflow-hidden">
                {/* ✨ Hover shine для жёлтого фона (чёрный блик) */}
                {!reduce && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12
                               -translate-x-full group-hover:translate-x-[320%]
                               transition-transform duration-[900ms]
                               bg-gradient-to-r from-transparent via-black/10 to-transparent
                               z-10"
                  />
                )}

                <div className="relative z-20">
                  <h2 className="text-lg sm:text-xl font-bold text-black mb-8">
                    Birga o'samiz. Birga yutamiz.
                  </h2>

                  <div className="flex items-end justify-center gap-2 sm:gap-6">
                    {/* 2-o'rin */}
                    <div className="flex flex-col items-center w-1/3">
                      <div className="relative mb-3">
                        <div className="size-14 sm:size-20 rounded-full border-4 border-[#fbbf24] bg-gray-300 flex items-center justify-center overflow-hidden">
                          <User className="size-8 text-gray-600" />
                        </div>
                      </div>
                      <span className="text-sm sm:text-base font-bold text-black mb-2 truncate w-full text-center">
                        Javohir
                      </span>

                      <div className="w-full bg-[#f6ba1c] border-2 border-black rounded-t-xl rounded-b-md h-20 sm:h-28 flex items-start justify-center pt-3 shadow-inner">
                        <span className="text-3xl sm:text-4xl font-black text-black">
                          2
                        </span>
                      </div>
                    </div>

                    {/* 1-o'rin */}
                    <div className="flex flex-col items-center w-1/3">
                      <div className="relative mb-3">
                        <div className="size-16 sm:size-24 rounded-full border-4 border-[#fbbf24] bg-gray-300 flex items-center justify-center overflow-hidden shadow-lg">
                          <User className="size-10 text-gray-600" />
                        </div>
                        <Trophy className="absolute -top-6 left-1/2 -translate-x-1/2 size-8 text-yellow-700 drop-shadow-md" />
                      </div>
                      <span className="text-base sm:text-lg font-bold text-black mb-2 truncate w-full text-center">
                        Madina
                      </span>

                      <div className="w-full bg-[#f6ba1c] border-2 border-black rounded-t-xl rounded-b-md h-28 sm:h-36 flex items-start justify-center pt-3 shadow-inner">
                        <span className="text-4xl sm:text-5xl font-black text-black">
                          1
                        </span>
                      </div>
                    </div>

                    {/* 3-o'rin */}
                    <div className="flex flex-col items-center w-1/3">
                      <div className="relative mb-3">
                        <div className="size-14 sm:size-20 rounded-full border-4 border-[#fbbf24] bg-gray-300 flex items-center justify-center overflow-hidden">
                          <User className="size-8 text-gray-600" />
                        </div>
                      </div>
                      <span className="text-sm sm:text-base font-bold text-black mb-2 truncate w-full text-center">
                        Diyor
                      </span>

                      <div className="w-full bg-[#f6ba1c] border-2 border-black rounded-t-xl rounded-b-md h-16 sm:h-24 flex items-start justify-center pt-3 shadow-inner">
                        <span className="text-3xl sm:text-4xl font-black text-black">
                          3
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ─── TABS (Mening darajam / Barcha darajalar) ─── */}
              <div className="flex bg-[var(--settings-card)] rounded-2xl p-1.5 mb-6 border border-[var(--settings-border)]">
                <button
                  onClick={() => setActiveTab("my")}
                  className={`flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all ${
                    activeTab === "my"
                      ? "bg-[var(--settings-bg)] text-[var(--settings-text)] shadow-sm"
                      : "text-[var(--settings-text-muted)] hover:text-[var(--settings-text)]"
                  }`}
                >
                  Mening darajam
                </button>
                <button
                  onClick={() => setActiveTab("all")}
                  className={`flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all ${
                    activeTab === "all"
                      ? "bg-[var(--settings-bg)] text-[var(--settings-text)] shadow-sm"
                      : "text-[var(--settings-text-muted)] hover:text-[var(--settings-text)]"
                  }`}
                >
                  Barcha darajalar
                </button>
              </div>

              {/* ─── LEADERBOARD LIST ─── */}
              <div className="flex flex-col gap-2">
                {LEADERBOARD.map((user, index) => (
                  <motion.div
                    key={user.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="group relative overflow-hidden flex items-center justify-between bg-[var(--settings-card)] rounded-2xl p-3 sm:px-5 border border-[var(--settings-border)] hover:border-[#00b533]/30 transition-colors"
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

                    <div className="relative z-20 flex items-center gap-4 min-w-0">
                      <span className="text-sm font-bold text-[var(--settings-text-muted)] w-4 text-center">
                        {index + 1}.
                      </span>
                      <div className="size-10 rounded-full bg-gray-700 overflow-hidden flex items-center justify-center shrink-0">
                        <User className="size-5 text-gray-400" />
                      </div>
                      <span className="text-sm sm:text-base font-semibold text-[var(--settings-text)] truncate">
                        {user.name}
                      </span>
                    </div>
                    <span className="relative z-20 text-sm sm:text-base font-bold text-[var(--settings-text)] tabular-nums shrink-0">
                      {user.score.toLocaleString()}
                    </span>
                  </motion.div>
                ))}
              </div>

              {/* ─── MY RANK (PASTKI YASHIL QATOR) ─── */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.4 }}
                className="group relative overflow-hidden mt-6 flex items-center justify-between bg-[#00b533]/10 rounded-2xl p-4 border border-[#00b533]/30"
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

                <div className="relative z-20 flex items-center gap-3">
                  <span className="text-sm font-bold text-[#00b533]">
                    #{MY_RANK.place}
                  </span>
                  <span className="text-sm text-[var(--settings-text-muted)]">
                    ·
                  </span>
                  <span className="text-sm font-semibold text-[var(--settings-text)]">
                    {MY_RANK.name} · Siz
                  </span>
                </div>
                <span className="relative z-20 text-sm font-bold text-[#00b533] tabular-nums">
                  {MY_RANK.score.toLocaleString()}
                </span>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
