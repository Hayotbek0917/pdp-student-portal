import { Moon, Sun } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useThemeStore } from "../../../shared/store/theme/useThemeStore";
import shapka from "../../../shared/assets/images/shapka-sayta.jpeg";

import { TeacherWelcomeHeader } from "../../../features/teacher-dashboard/components/TeacherWelcomeHeader";
import { TeacherStatsGrid } from "../../../features/teacher-dashboard/components/TeacherStatsGrid";
import { TodayLessonsSchedule } from "../../../features/teacher-dashboard/components/TodayLessonsSchedule";

const EASE = [0.22, 1, 0.36, 1] as const;

const teacher = { name: "Sardorbek Alimov", role: "Ustoz" };

const TeacherDashboardPage = () => {
  const { theme, toggleTheme } = useThemeStore();
  const reduce = useReducedMotion() ?? false;

  return (
    <main
      className="pdp-app-bg relative min-h-screen w-full overflow-hidden
                     px-3 py-4 sm:px-5 sm:py-6 lg:px-6"
    >
      {/* баннер шапки PDP Academy */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 mx-auto h-64 w-full max-w-[1500px] overflow-hidden rounded-b-2xl sm:h-72 lg:h-80 dark:rounded-none"
      >
        <div className="relative size-full dark:[mask-image:linear-gradient(to_right,transparent_0%,#000_14%,#000_86%,transparent_100%),linear-gradient(to_bottom,#000_0%,#000_36%,rgba(0,0,0,0.45)_72%,transparent_100%)] dark:[-webkit-mask-image:linear-gradient(to_right,transparent_0%,#000_14%,#000_86%,transparent_100%),linear-gradient(to_bottom,#000_0%,#000_36%,rgba(0,0,0,0.45)_72%,transparent_100%)] dark:[mask-composite:intersect] dark:[-webkit-mask-composite:source-in]">
          <img
            src={shapka}
            alt=""
            className="size-full object-cover object-[78%_30%] scale-105 animate-[heroDrift_20s_ease-in-out_infinite] will-change-transform motion-reduce:animate-none"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#04100b]/85 via-[#04100b]/35 to-transparent dark:from-[#04100b]/70 dark:via-transparent dark:to-black/40" />
          <div className="absolute inset-0 bg-[radial-gradient(60%_90%_at_12%_50%,rgba(16,185,129,0.28),transparent_65%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(120%_70%_at_50%_0%,rgba(255,255,255,0.08),transparent_60%)]" />
          <div className="hidden dark:block absolute inset-0 bg-gradient-to-b from-transparent via-[#0b0f14]/25 to-[#0b0f14]" />
          <div className="absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/8 to-transparent blur-2xl animate-[sheen_11s_ease-in-out_infinite] motion-reduce:animate-none" />
        </div>
      </div>

      {/* фоновые свечения */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <motion.div
          className="absolute -top-40 -left-32 size-[520px] rounded-full blur-[120px] opacity-40"
          style={{
            background:
              "radial-gradient(closest-side, var(--pdp-card-glow-a), transparent)",
          }}
          animate={reduce ? undefined : { x: [0, 30, 0], y: [0, 20, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute -bottom-48 -right-32 size-[560px] rounded-full blur-[120px] opacity-35"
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
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-col gap-4 sm:gap-5 lg:gap-6">
        {/* верхняя панель */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
          className="flex items-center justify-between gap-3"
        >
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--pdp-stat-fg-muted)]">
              Teacher Dashboard
            </p>
            <p className="mt-0.5 truncate text-[13px] sm:text-[14px] font-semibold text-[var(--foreground)]">
              {teacher.name}
            </p>
          </div>

          <motion.button
            type="button"
            onClick={(e) => toggleTheme({ x: e.clientX, y: e.clientY })}
            whileHover={reduce ? undefined : { scale: 1.06 }}
            whileTap={reduce ? undefined : { scale: 0.94 }}
            transition={{ type: "spring", stiffness: 420, damping: 24 }}
            className="pdp-focus relative inline-grid size-11 shrink-0 place-items-center
                       overflow-hidden rounded-[14px] border
                       border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)]
                       text-[var(--foreground)]
                       ring-1 ring-inset ring-white/10 dark:ring-white/[0.06]
                       shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_6px_16px_-8px_rgba(0,0,0,0.3)]
                       transition-[border-color,color,background-color] duration-300
                       hover:border-[var(--pdp-card-hover-br)]
                       hover:text-[var(--pdp-lib-accent-fg)]
                       focus-visible:outline-2 focus-visible:outline-offset-2
                       focus-visible:outline-[var(--pdp-card-ring)]"
            aria-label="Toggle theme"
            title={theme === "dark" ? "Light mode" : "Dark mode"}
          >
            {/* мягкий блик */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px
                         bg-gradient-to-r from-transparent via-white/40 to-transparent
                         dark:via-white/15"
            />

            <motion.span
              key={theme}
              initial={reduce ? false : { rotate: -90, opacity: 0, scale: 0.6 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="relative z-10 grid place-items-center"
            >
              {theme === "dark" ? (
                <Sun className="size-[18px]" aria-hidden="true" />
              ) : (
                <Moon className="size-[18px]" aria-hidden="true" />
              )}
            </motion.span>
          </motion.button>
        </motion.div>

        <div className="mt-16 sm:mt-24 lg:mt-28">
          <TeacherWelcomeHeader teacher={teacher} />
        </div>
        <TeacherStatsGrid />
        <TodayLessonsSchedule />
      </div>
    </main>
  );
};

export default TeacherDashboardPage;
