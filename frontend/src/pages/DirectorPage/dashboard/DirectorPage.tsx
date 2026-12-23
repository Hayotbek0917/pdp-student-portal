import "../../../features/director-dashboard/styles/director-theme-tokens.css";
import "../../../features/director-dashboard/styles/director-costum.css";
import BranchAttendanceCard from "../../../features/director-dashboard/components/BranchAttendanceCard";
import CourseDistributionChart from "../../../features/director-dashboard/components/CourseDistributionChart";
import DirectorIncome from "../../../features/director-dashboard/components/DirectorIncome";
import DirectorStatsGrid from "../../../features/director-dashboard/components/DirectorStatsGrid";
import MonthlyRevenueChart from "../../../features/director-dashboard/components/MonthlyRevenueChart";
import NetProfit from "../../../features/director-dashboard/components/NetProfit";
import StudentsByBranchChart from "../../../features/director-dashboard/components/StudentsByBranchChart";

export default function DirectorDashboardPage() {
  return (
    <div className="dd-page min-h-screen space-y-4 p-4 sm:p-6">
      <header className="flex flex-wrap items-baseline gap-3">
        <h1 className="text-xl font-bold">Boshqaruv</h1>
        <p className="dd-muted text-xs">
          PDP Academy barcha filiallari bo‘yicha umumiy holat
        </p>
      </header>
      <div className="grid gap-4 lg:grid-cols-2">
        <DirectorIncome />
        <NetProfit />
      </div>
      <DirectorStatsGrid />
      <div className="grid gap-4 lg:grid-cols-[7fr_5fr]">
        <MonthlyRevenueChart />
        <CourseDistributionChart />
      </div>
      <div className="grid gap-4 lg:grid-cols-[5fr_7fr]">
        <BranchAttendanceCard />
        <StudentsByBranchChart />
      </div>
    </div>
  );
}
