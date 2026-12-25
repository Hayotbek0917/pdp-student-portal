import { Moon, Sun } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useThemeStore } from "../../../shared/store/theme/useThemeStore";
import shapka from "../../../shared/assets/images/shapka-sayta.jpeg";
import lightShapka from "../../../shared/assets/images/shapka-sayta-light-v.jpeg";

import { TeacherWelcomeHeader } from "../../../features/teacher-dashboard/components/TeacherWelcomeHeader";
import { TeacherStatsGrid } from "../../../features/teacher-dashboard/components/TeacherStatsGrid";
import { TodayLessonsSchedule } from "../../../features/teacher-dashboard/components/TodayLessonsSchedule";
import { useTeacherDashboard } from "../../../features/teacher-dashboard/models/teacherDashboard.queries";
import { useAuthStore } from "../../../shared/store/auth/useAuthStore";

const EASE = [0.22, 1, 0.36, 1] as const;

const TeacherDashboardPage = () => {
  const { theme, toggleTheme } = useThemeStore();
  const reduce = useReducedMotion() ?? false;
  const isDark = theme === "dark";
  const authUser = useAuthStore((s) => s.user);
  const { data: dashboard } = useTeacherDashboard();
  const teacher = dashboard?.teacher
    ? { name: dashboard.teacher.name, role: dashboard.teacher.role }
    : { name: authUser?.full_name || "", role: "Ustoz" };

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
            src={isDark ? shapka : lightShapka}
            alt=""
            className="size-full object-cover object-[78%_30%] scale-105 animate-[heroDrift_20s_ease-in-out_infinite] will-change-transform motion-reduce:animate-none"
          />

          {isDark ? (
            <>
              <div className="absolute inset-0 bg-gradient-to-r from-[#04100b]/85 via-[#04100b]/35 to-transparent" />
              <div className="absolute inset-0 bg-[radial-gradient(60%_90%_at_12%_50%,rgba(16,185,129,0.28),transparent_65%)]" />
              <div className="absolute inset-0 bg-[radial-gradient(120%_70%_at_50%_0%,rgba(255,255,255,0.08),transparent_60%)]" />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0b0f14]/25 to-[#0b0f14]" />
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

      <div className="relative z-20 mx-auto flex w-full max-w-[1500px] items-start justify-between gap-3 px-3 pt-4 sm:px-8 sm:pt-10 lg:px-16">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--pdp-stat-fg-muted)]">
            Teacher Dashboard
          </p>
          <p className="mt-0.5 truncate text-[13px] font-semibold text-[var(--foreground)] sm:text-[14px]">
            {teacher.name}
          </p>
        </div>
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-col gap-4 sm:gap-5 lg:gap-6">
        <div className="mt-6 sm:mt-8 lg:mt-10">
          <TeacherWelcomeHeader
            teacher={teacher}
            lessonsCount={dashboard?.stats.today_lessons_count}
          />
        </div>
        <TeacherStatsGrid data={dashboard?.stats} />
        <TodayLessonsSchedule items={dashboard?.today_schedule} />
      </div>
    </main>
  );
};

export default TeacherDashboardPage;
