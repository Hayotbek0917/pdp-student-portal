import { Moon, Sun } from "lucide-react";
import { useThemeStore } from "../../../shared/store/theme/useThemeStore";

import { TeacherWelcomeHeader } from "../../../features/teacher-dashboard/components/TeacherWelcomeHeader";
import { TeacherStatsGrid } from "../../../features/teacher-dashboard/components/TeacherStatsGrid";
import { TodayLessonsSchedule } from "../../../features/teacher-dashboard/components/TodayLessonsSchedule";

const teacher = { name: "Sardorbek Alimov", role: "Ustoz" };

const TeacherDashboardPage = () => {
  const { theme, toggleTheme } = useThemeStore();

  return (
    <main className="pdp-app-bg min-h-screen w-full px-3 py-4 sm:px-5 sm:py-6 lg:px-6">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-3 sm:gap-4 lg:gap-5">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={(e) => toggleTheme({ x: e.clientX, y: e.clientY })}
            className="pdp-focus inline-grid size-10 place-items-center rounded-xl border
                       border-[var(--pdp-card-border)] bg-[var(--pdp-card-bg)]
                       text-[var(--foreground)] transition-colors
                       hover:bg-[var(--pdp-nav-hover-bg)]"
            aria-label="Toggle theme"
            title={theme === "dark" ? "Light mode" : "Dark mode"}
          >
            {theme === "dark" ? (
              <Sun className="size-4" />
            ) : (
              <Moon className="size-4" />
            )}
          </button>
        </div>

        <TeacherWelcomeHeader teacher={teacher} />
        <TeacherStatsGrid />
        <TodayLessonsSchedule />
      </div>
    </main>
  );
};

export default TeacherDashboardPage;
