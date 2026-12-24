// src/pages/director/DirectorDashboardPage.tsx
import {
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from "motion/react";
import { LayoutDashboard } from "lucide-react";

import "../../../features/director-dashboard/styles/director-theme-tokens.css";
import "../../../features/director-dashboard/styles/director-costum.css";

import BranchAttendanceCard from "../../../features/director-dashboard/components/BranchAttendanceCard";
import CourseDistributionChart from "../../../features/director-dashboard/components/CourseDistributionChart";
import DirectorIncome from "../../../features/director-dashboard/components/DirectorIncome";
import DirectorStatsGrid from "../../../features/director-dashboard/components/DirectorStatsGrid";
import MonthlyRevenueChart from "../../../features/director-dashboard/components/MonthlyRevenueChart";
import NetProfit from "../../../features/director-dashboard/components/NetProfit";
import StudentsByBranchChart from "../../../features/director-dashboard/components/StudentsByBranchChart";

// ЗАМЕНИ НА СВОИ КАРТИНКИ (или оставь как есть, если пути совпадают)
import shapka from "../../../shared/assets/images/shapka-sayta.jpeg";
import lightShapka from "../../../shared/assets/images/shapka-sayta-light-v.jpeg";

const spring = { type: "spring", stiffness: 300, damping: 28 } as const;

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: spring },
};

const greetingVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};
const lineVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: spring },
};

function Greeting({
  title,
  kicker,
  subtitle,
  isDark,
}: {
  title: string;
  kicker: string;
  subtitle: string;
  isDark: boolean;
}) {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 220], [0, -36]);
  const opacity = useTransform(scrollY, [0, 200], [1, 0]);

  return (
    <motion.div
      style={reduce ? undefined : { y, opacity }}
      className="relative z-10 mx-auto w-full max-w-[1200px] px-3 pt-7 sm:px-5 sm:pt-9 lg:px-6 lg:pt-12"
    >
      <motion.div
        variants={greetingVariants}
        initial="hidden"
        animate="show"
        className="mb-3 flex flex-col gap-1.5 sm:mb-4"
      >
        <div className="flex items-center gap-3 sm:gap-4">
          <motion.span
            initial={reduce ? false : { scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ type: "spring", stiffness: 160, damping: 20 }}
            className="h-9 w-[3px] shrink-0 origin-top rounded-full bg-gradient-to-b from-emerald-300 via-emerald-400 to-emerald-600 shadow-[0_0_14px_rgba(52,211,153,0.75)] sm:h-10 lg:h-12"
          />
          <motion.h1
            variants={lineVariants}
            className={`min-w-0 break-words text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl lg:leading-tight ${
              isDark
                ? "text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.7)]"
                : "text-[var(--dd-fg)] drop-shadow-[0_2px_10px_rgba(255,255,255,0.65)]"
            }`}
          >
            {title}{" "}
            <span className="inline-block origin-[70%_70%] animate-[wave_2s_ease-in-out_infinite] drop-shadow-[0_0_14px_rgba(251,191,36,0.35)] motion-reduce:animate-none">
              👋
            </span>
          </motion.h1>
        </div>
        <motion.p
          variants={lineVariants}
          className={`pl-[15px] text-xs sm:pl-[16px] sm:text-sm lg:pl-[17px] ${
            isDark ? "text-white/60" : "text-[var(--dd-fg)]/70"
          }`}
        >
          {kicker} · {subtitle}
        </motion.p>
      </motion.div>
    </motion.div>
  );
}

export default function DirectorDashboardPage() {
  const reduce = useReducedMotion() ?? false;
  // ⚠️ замени на свой способ определения темы, если он есть
  const isDark =
    typeof document !== "undefined" &&
    document.documentElement.classList.contains("dark");

  return (
    <MotionConfig reducedMotion="user">
      <main className="dd-page relative isolate min-h-screen w-full overflow-x-clip px-3 py-5 sm:px-5 sm:py-6 lg:px-6">
        {/* --- HERO ФОН (как в DashboardPage) --- */}
        <div className="pointer-events-none absolute left-0 inset-x-0 top-0 h-52 w-full overflow-hidden rounded-2xl dark:rounded-none sm:h-60 lg:h-68">
          <div className="relative size-full dark:[mask-image:linear-gradient(to_right,transparent_0%,#000_14%,#000_86%,transparent_100%),linear-gradient(to_bottom,#000_0%,#000_28%,rgba(0,0,0,0.4)_65%,transparent_100%)] dark:[-webkit-mask-image:linear-gradient(to_right,transparent_0%,#000_14%,#000_86%,transparent_100%),linear-gradient(to_bottom,#000_0%,#000_28%,rgba(0,0,0,0.4)_65%,transparent_100%)] dark:[mask-composite:intersect] dark:[-webkit-mask-composite:source-in]">
            <img
              src={isDark ? shapka : lightShapka}
              alt=""
              aria-hidden
              className="size-full scale-105 object-cover object-center opacity-100 will-change-transform animate-[heroDrift_20s_ease-in-out_infinite] motion-reduce:animate-none"
            />

            {isDark ? (
              <>
                <div className="absolute inset-0 bg-gradient-to-r from-[#04100b]/85 via-[#04100b]/45 to-transparent" />
                <div className="absolute inset-0 bg-[radial-gradient(60%_90%_at_12%_50%,rgba(16,185,129,0.28),transparent_65%)]" />
                <div className="absolute inset-0 bg-[radial-gradient(120%_70%_at_50%_0%,rgba(255,255,255,0.08),transparent_60%)]" />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0b0f14]/35 to-[#0b0f14]" />
              </>
            ) : (
              <>
                <div className="absolute inset-0 bg-gradient-to-r from-[var(--dd-card-bg,#fff)]/70 via-[var(--dd-card-bg,#fff)]/25 to-transparent" />
                <div className="absolute inset-0 bg-[radial-gradient(60%_90%_at_12%_50%,rgba(16,185,129,0.10),transparent_65%)]" />
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-b from-transparent to-[var(--dd-card-bg,#fff)]" />
              </>
            )}

            <div className="absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/8 to-transparent blur-2xl animate-[sheen_11s_ease-in-out_infinite] motion-reduce:animate-none" />
          </div>
        </div>

        <Greeting
          title="Salom Sar.."
          kicker="Boshqaruv paneli"
          subtitle="PDP Academy barcha filiallari bo‘yicha umumiy holat"
          isDark={isDark}
        />

        <motion.div
          variants={stagger}
          initial={reduce ? false : "hidden"}
          animate="show"
          className="@container relative z-10 mx-auto flex w-full max-w-[1200px] flex-col gap-4 sm:gap-5"
        >
          {/* Старый header убираем — он заменён Greeting */}
          <motion.div
            variants={rise}
            className="grid gap-3 sm:gap-4 lg:grid-cols-2"
          >
            <DirectorIncome />
            <NetProfit />
          </motion.div>

          <motion.div variants={rise}>
            <DirectorStatsGrid />
          </motion.div>

          <motion.div
            variants={rise}
            className="grid gap-3 sm:gap-4 lg:grid-cols-[7fr_5fr]"
          >
            <MonthlyRevenueChart />
            <CourseDistributionChart />
          </motion.div>

          <motion.div
            variants={rise}
            className="grid gap-3 sm:gap-4 lg:grid-cols-[5fr_7fr]"
          >
            <BranchAttendanceCard />
            <StudentsByBranchChart />
          </motion.div>
        </motion.div>
      </main>
    </MotionConfig>
  );
}
