export interface DirectorStats {
  totalStudents: number;
  totalTeachers: number;
  totalBranches: number;
  totalGroups: number;
  monthlyRevenue: number;
  netProfit: number;
  attendanceRate: number;
  revenueChangePct: number;
  profitChangePct: number;
  attendanceChangePct: number;
  studentsChangePct: number;
}

export interface BranchAttendance {
  branchId: string;
  branchName: string;
  present: number;
  absent: number;
  total: number;
  rate: number;
}

export interface CourseDistributionItem {
  courseId: string;
  courseName: string;
  students: number;
  color?: string;
}

export interface MonthlyRevenuePoint {
  month: string;
  revenue: number;
  expenses: number;
  profit: number;
}

export interface StudentsByBranchItem {
  branchId: string;
  branchName: string;
  students: number;
}

export interface DirectorIncome {
  totalIncome: number;
  totalExpense: number;
  net: number;
  currency: string;
}

export type DirectorPeriod = "7d" | "30d" | "90d";

export interface DirectorDashboardFilters {
  period: DirectorPeriod;
  branchId: string | "all";
}
