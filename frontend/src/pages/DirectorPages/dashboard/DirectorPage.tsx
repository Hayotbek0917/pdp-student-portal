// src/pages/director/DirectorDashboardPage.tsx
import { useEffect, useState } from "react";
import {
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from "motion/react";

import BranchAttendanceCard from "../../../features/director-dashboard/components/BranchAttendanceCard";
import CourseDistributionChart from "../../../features/director-dashboard/components/CourseDistributionChart";
import DirectorIncome from "../../../features/director-dashboard/components/DirectorIncome";
import DirectorStatsGrid from "../../../features/director-dashboard/components/DirectorStatsGrid";
import MonthlyRevenueChart from "../../../features/director-dashboard/components/MonthlyRevenueChart";
import NetProfit from "../../../features/director-dashboard/components/NetProfit";
import StudentsByBranchChart from "../../../features/director-dashboard/components/StudentsByBranchChart";

import shapka from "../../../shared/assets/images/shapka-sayta.jpeg";
import lightShapka from "../../../shared/assets/images/shapka-sayta-light-v.jpeg";
import { Link } from "react-router-dom";

/* ------------------------------------------------------------------ */
/*  MOTION                                                             */
/* ------------------------------------------------------------------ */

const spring = { type: "spring", stiffness: 300, damping: 28 } as const;
const softSpring = { type: "spring", stiffness: 220, damping: 26 } as const;

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: softSpring },
};

const greetingVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};

const lineVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: spring },
};

/* ------------------------------------------------------------------ */
/*  THEME HOOK                                                         */
/* ------------------------------------------------------------------ */

function useIsDark() {
  const [isDark, setIsDark] = useState(
    () =>
      typeof document !== "undefined" &&
      document.documentElement.classList.contains("dark"),
  );

  useEffect(() => {
    const root = document.documentElement;

    const update = () => setIsDark(root.classList.contains("dark"));

    update();

    const observer = new MutationObserver(update);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });

    return () => observer.disconnect();
  }, []);

  return isDark;
}

/* ------------------------------------------------------------------ */
/*  HERO BACKGROUND (использует общие токены --pdp-*)                  */
/* ------------------------------------------------------------------ */

function HeroBackdrop({ isDark }: { isDark: boolean }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute left-0 inset-x-0 top-0 h-64 w-full overflow-hidden rounded-2xl dark:rounded-none sm:h-72 lg:h-80"
    >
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
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[var(--pdp-app-bg)]/35 to-[var(--pdp-app-bg)]" />
          </>
        ) : (
          <>
            <div className="absolute inset-0 bg-gradient-to-r from-[var(--pdp-card-bg)]/70 via-[var(--pdp-card-bg)]/25 to-transparent" />
            <div className="absolute inset-0 bg-[radial-gradient(60%_90%_at_12%_50%,rgba(16,185,129,0.10),transparent_65%)]" />
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-b from-transparent to-[var(--pdp-card-bg)]" />
          </>
        )}

        <div className="absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/8 to-transparent blur-2xl animate-[sheen_11s_ease-in-out_infinite] motion-reduce:animate-none" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  GREETING                                                           */
/* ------------------------------------------------------------------ */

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
      className="relative z-10 mx-auto w-full max-w-[1600px] px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8 lg:pt-20"
    >
      <motion.div
        variants={greetingVariants}
        initial="hidden"
        animate="show"
        className="mb-4 flex flex-col gap-2 sm:mb-5"
      >
        <div className="flex items-center gap-3 sm:gap-4">
          <motion.span
            initial={reduce ? false : { scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ type: "spring", stiffness: 160, damping: 20 }}
            className="h-10 w-[3px] shrink-0 origin-top rounded-full bg-gradient-to-b from-emerald-300 via-emerald-400 to-emerald-600 shadow-[0_0_14px_rgba(52,211,153,0.75)] sm:h-12 lg:h-14"
          />
          <motion.h1
            variants={lineVariants}
            className={`min-w-0 break-words text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl lg:leading-tight ${
              isDark
                ? "text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.7)]"
                : "text-[var(--foreground)] drop-shadow-[0_2px_10px_rgba(255,255,255,0.65)]"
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
          className={`pl-[17px] text-sm sm:pl-[19px] sm:text-base lg:pl-[21px] ${
            isDark ? "text-white/60" : "text-[var(--foreground)]/70"
          }`}
        >
          {kicker} · {subtitle}
        </motion.p>
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  PAGE                                                               */
/* ------------------------------------------------------------------ */

export default function DirectorDashboardPage() {
  const reduce = useReducedMotion() ?? false;
  const isDark = useIsDark();

  return (
    <MotionConfig reducedMotion="user">
      <main className="pdp-app-bg relative isolate min-h-screen w-full overflow-x-clip px-4 py-6 tabular-nums sm:px-6 sm:py-7 lg:px-8">
        <HeroBackdrop isDark={isDark} />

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
          className="@container relative z-10 mx-auto flex w-full max-w-[1600px] flex-col gap-4 sm:gap-5 lg:gap-6"
        >
          <Link to="/director/finance" className="block">
            <motion.div
              variants={rise}
              className="grid gap-4 sm:gap-5 lg:grid-cols-2"
            >
              <DirectorIncome />
              <NetProfit />
            </motion.div>
          </Link>

          <motion.div variants={rise}>
            <DirectorStatsGrid />
          </motion.div>

          <motion.div
            variants={rise}
            className="grid gap-4 sm:gap-5 lg:grid-cols-[7fr_5fr]"
          >
            <MonthlyRevenueChart />
            <CourseDistributionChart />
          </motion.div>

          <motion.div
            variants={rise}
            className="grid gap-4 sm:gap-5 lg:grid-cols-[5fr_7fr]"
          >
            <BranchAttendanceCard />
            <StudentsByBranchChart />
          </motion.div>
        </motion.div>
      </main>
    </MotionConfig>
  );
}
