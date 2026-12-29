// src/pages/ParentsPages/dashboard/ParentDashboard.tsx
import { useEffect, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from "motion/react";
import { Bell, CalendarDays, GraduationCap, TrendingUp } from "lucide-react";

import { useLazyTranslation } from "../../../shared/config/i18n/useLazyTranslation";

import ParentWelcomer from "../../../features/parent-dashboard/components/ParentWelcomerHeader/ParentWelcomer";
import ParentsStatsGrid from "../../../features/parent-dashboard/components/ParentsStatsGrid/ParentsStatsGrid";
import ParentCourseProgress from "../../../features/parent-dashboard/components/ParentCourseProgress/ParentCourseProgress";
import ParentTeacherNote from "../../../features/parent-dashboard/components/ParentTeacherNote/ParentTeacherNote";
import ParentPanelHelp from "../../../features/parent-dashboard/components/ParentPanelHelp/ParentPanelHelp";

import shapka from "../../../shared/assets/images/shapka-sayta.jpeg";
import lightShapka from "../../../shared/assets/images/shapka-sayta-light-v.jpeg";

/* ------------------------------------------------------------------ */
/*  MOTION                                                             */
/* ------------------------------------------------------------------ */

const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.985, filter: "blur(6px)" },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: SPRING,
  },
};

const greetingVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};

const lineVariants: Variants = {
  hidden: { opacity: 0, y: 18, filter: "blur(8px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: SPRING },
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
/*  HERO BACKDROP                                                      */
/* ------------------------------------------------------------------ */

function HeroBackdrop({ isDark }: { isDark: boolean }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 h-52 w-full overflow-hidden rounded-2xl dark:rounded-none sm:h-60 lg:h-68"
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
            <div className="absolute inset-0 bg-[radial-gradient(60%_90%_at_12%_50%,rgba(0,181,51,0.30),transparent_65%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(120%_70%_at_50%_0%,rgba(255,255,255,0.08),transparent_60%)]" />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[var(--pdp-app-bg)]/35 to-[var(--pdp-app-bg)]" />
          </>
        ) : (
          <>
            <div className="absolute inset-0 bg-gradient-to-r from-[var(--pdp-card-bg)]/70 via-[var(--pdp-card-bg)]/25 to-transparent" />
            <div className="absolute inset-0 bg-[radial-gradient(60%_90%_at_12%_50%,rgba(0,181,51,0.12),transparent_65%)]" />
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-b from-transparent to-[var(--pdp-card-bg)]" />
          </>
        )}

        <div className="absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent blur-2xl animate-[sheen_11s_ease-in-out_infinite] motion-reduce:animate-none" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  GREETING                                                           */
/* ------------------------------------------------------------------ */

function Greeting({ isDark }: { isDark: boolean }) {
  const { t } = useLazyTranslation("parentDashboard");
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 220], [0, -36]);
  const opacity = useTransform(scrollY, [0, 200], [1, 0]);

  return (
    <motion.div
      style={reduce ? undefined : { y, opacity }}
      className="relative z-10 mx-auto w-full max-w-[1200px] px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8 lg:pt-14"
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
            className="h-9 w-[3px] shrink-0 origin-top rounded-full bg-gradient-to-b from-[#00b533] via-[#00b533] to-emerald-700 shadow-[0_0_14px_rgba(0,181,51,0.75)] sm:h-10 lg:h-12"
          />
          <motion.h1
            variants={lineVariants}
            className={`min-w-0 break-words text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl lg:leading-tight ${
              isDark
                ? "text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.7)]"
                : "text-[var(--foreground)] drop-shadow-[0_2px_10px_rgba(255,255,255,0.65)]"
            }`}
          >
            {t("greeting.title")}{" "}
            <span className="inline-block origin-[70%_70%] animate-[wave_2s_ease-in-out_infinite] drop-shadow-[0_0_14px_rgba(251,191,36,0.35)] motion-reduce:animate-none">
              👋
            </span>
          </motion.h1>
        </div>
        <motion.p
          variants={lineVariants}
          className={`pl-[15px] text-xs sm:pl-[16px] sm:text-sm lg:pl-[17px] ${
            isDark ? "text-white/60" : "text-[var(--foreground)]/70"
          }`}
        >
          {t("greeting.kicker")} · {t("greeting.subtitle")}
        </motion.p>
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  QUICK CHIPS                                                        */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/*  FLOATING GLOWS                                                     */
/* ------------------------------------------------------------------ */

function BackgroundGlows({ reduce }: { reduce: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10"
    >
      <motion.div
        className="absolute -top-40 -left-32 size-[520px] rounded-full opacity-40 blur-[120px]"
        style={{
          background:
            "radial-gradient(closest-side, var(--pdp-card-glow-a), transparent)",
        }}
        animate={reduce ? undefined : { x: [0, 30, 0], y: [0, 20, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -bottom-48 -right-32 size-[560px] rounded-full opacity-35 blur-[120px]"
        style={{
          background:
            "radial-gradient(closest-side, var(--pdp-card-glow-b), transparent)",
        }}
        animate={reduce ? undefined : { x: [0, -26, 0], y: [0, -18, 0] }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 2,
        }}
      />
      <motion.div
        className="absolute left-1/2 top-1/3 size-[380px] -translate-x-1/2 rounded-full opacity-25 blur-[140px]"
        style={{
          background:
            "radial-gradient(closest-side, rgba(0,181,51,0.55), transparent)",
        }}
        animate={
          reduce
            ? undefined
            : { scale: [1, 1.15, 1], opacity: [0.2, 0.32, 0.2] }
        }
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  PAGE                                                               */
/* ------------------------------------------------------------------ */

export default function ParentDashboardPage() {
  const reduce = useReducedMotion() ?? false;
  const isDark = useIsDark();
  const { ready } = useLazyTranslation("parentDashboard");

  return (
    <MotionConfig reducedMotion="user">
      <main className="pdp-app-bg relative isolate min-h-screen w-full overflow-x-clip px-4 py-5 tabular-nums sm:px-6 sm:py-6 lg:px-8">
        <HeroBackdrop isDark={isDark} />
        <BackgroundGlows reduce={reduce} />

        {!ready ? (
          <div className="mx-auto max-w-[1200px] px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8 lg:pt-14">
            <div className="h-10 w-64 animate-pulse rounded-xl bg-[var(--pdp-card-border)]/60 motion-reduce:animate-none" />
            <div className="mt-3 h-4 w-80 animate-pulse rounded-lg bg-[var(--pdp-card-border)]/40 motion-reduce:animate-none" />
          </div>
        ) : (
          <>
            <Greeting isDark={isDark} />

            <motion.div
              variants={stagger}
              initial={reduce ? false : "hidden"}
              animate="show"
              className="@container relative z-10 mx-auto flex w-full max-w-[1200px] flex-col gap-3 sm:gap-4 lg:gap-5"
            >
              <motion.div variants={rise}>
                <ParentWelcomer />
              </motion.div>

              <motion.div variants={rise}>
                <ParentsStatsGrid />
              </motion.div>

              <motion.div
                variants={rise}
                className="grid gap-3 sm:gap-4 lg:grid-cols-2 lg:gap-5"
              >
                <div className="flex flex-col gap-3 sm:gap-4 lg:gap-5">
                  <ParentCourseProgress />
                  <ParentTeacherNote />
                </div>

                <div className="flex flex-col">
                  <ParentPanelHelp />
                </div>
              </motion.div>
            </motion.div>

            <AnimatePresence>
              <motion.div
                aria-hidden
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[var(--pdp-app-bg)] to-transparent"
              />
            </AnimatePresence>
          </>
        )}
      </main>
    </MotionConfig>
  );
}
