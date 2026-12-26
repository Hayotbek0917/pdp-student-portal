import type {
  BranchAttendance,
  CourseDistributionItem,
  DirectorDashboardFilters,
  DirectorIncome,
  DirectorStats,
  MonthlyRevenuePoint,
  StudentsByBranchItem,
} from "../types/director.types";

const MOCK_STATS: DirectorStats = {
  totalStudents: 1248,
  totalTeachers: 64,
  totalBranches: 5,
  totalGroups: 92,
  monthlyRevenue: 482_500_000,
  netProfit: 148_200_000,
  attendanceRate: 91.4,
  revenueChangePct: 12.6,
  profitChangePct: 8.3,
  attendanceChangePct: 1.8,
  studentsChangePct: 4.2,
};

const MOCK_BRANCH_ATTENDANCE: BranchAttendance[] = [
  {
    branchId: "b1",
    branchName: "Chilonzor",
    present: 218,
    absent: 14,
    total: 232,
    rate: 94.0,
  },
  {
    branchId: "b2",
    branchName: "Yunusobod",
    present: 196,
    absent: 22,
    total: 218,
    rate: 89.9,
  },
  {
    branchId: "b3",
    branchName: "Mirzo Ulug'bek",
    present: 174,
    absent: 18,
    total: 192,
    rate: 90.6,
  },
  {
    branchId: "b4",
    branchName: "Sergeli",
    present: 132,
    absent: 15,
    total: 147,
    rate: 89.8,
  },
  {
    branchId: "b5",
    branchName: "Olmazor",
    present: 110,
    absent: 11,
    total: 121,
    rate: 90.9,
  },
];

const MOCK_COURSE_DISTRIBUTION: CourseDistributionItem[] = [
  {
    courseId: "c1",
    courseName: "Backend Python",
    students: 420,
    color: "#00B533",
  },
  {
    courseId: "c2",
    courseName: "Frontend React Js",
    students: 310,
    color: "#3B82F6",
  },
  {
    courseId: "c3",
    courseName: "Mobile Flutter",
    students: 265,
    color: "#F59E0B",
  },
  {
    courseId: "c5",
    courseName: "CyberSecurity Linux",
    students: 100,
    color: "#64748B",
  },
  { courseId: "c4", courseName: "Devops", students: 153, color: "#A855F7" },
];

const MOCK_MONTHLY_REVENUE: MonthlyRevenuePoint[] = [
  {
    month: "Yan",
    revenue: 320_000_000,
    expenses: 210_000_000,
    profit: 110_000_000,
  },
  {
    month: "Fev",
    revenue: 335_000_000,
    expenses: 215_000_000,
    profit: 120_000_000,
  },
  {
    month: "Mar",
    revenue: 360_000_000,
    expenses: 225_000_000,
    profit: 135_000_000,
  },
  {
    month: "Apr",
    revenue: 348_000_000,
    expenses: 222_000_000,
    profit: 126_000_000,
  },
  {
    month: "May",
    revenue: 390_000_000,
    expenses: 240_000_000,
    profit: 150_000_000,
  },
  {
    month: "Iyn",
    revenue: 412_000_000,
    expenses: 248_000_000,
    profit: 164_000_000,
  },
  {
    month: "Iyl",
    revenue: 405_000_000,
    expenses: 245_000_000,
    profit: 160_000_000,
  },
  {
    month: "Avg",
    revenue: 430_000_000,
    expenses: 252_000_000,
    profit: 178_000_000,
  },
  {
    month: "Sen",
    revenue: 455_000_000,
    expenses: 260_000_000,
    profit: 195_000_000,
  },
  {
    month: "Okt",
    revenue: 470_000_000,
    expenses: 266_000_000,
    profit: 204_000_000,
  },
  {
    month: "Noy",
    revenue: 478_000_000,
    expenses: 270_000_000,
    profit: 208_000_000,
  },
  {
    month: "Dek",
    revenue: 482_500_000,
    expenses: 274_000_000,
    profit: 208_500_000,
  },
];

const MOCK_STUDENTS_BY_BRANCH: StudentsByBranchItem[] = [
  { branchId: "b1", branchName: "Chilonzor", students: 312 },
  { branchId: "b2", branchName: "Yunusobod", students: 286 },
  { branchId: "b3", branchName: "Mirzo Ulug'bek", students: 248 },
  { branchId: "b4", branchName: "Sergeli", students: 214 },
  { branchId: "b5", branchName: "Olmazor", students: 188 },
];

const MOCK_INCOME: DirectorIncome = {
  totalIncome: 482_500_000,
  totalExpense: 274_000_000,
  net: 208_500_000,
  currency: "UZS",
};

const delay = (ms = 350) => new Promise((r) => setTimeout(r, ms));

export const directorApi = {
  getStats: async (
    filters?: DirectorDashboardFilters,
  ): Promise<DirectorStats> => {
    void filters;
    await delay();
    return MOCK_STATS;
  },

  getBranchAttendance: async (
    filters?: DirectorDashboardFilters,
  ): Promise<BranchAttendance[]> => {
    void filters;
    await delay();
    return MOCK_BRANCH_ATTENDANCE;
  },

  getCourseDistribution: async (
    filters?: DirectorDashboardFilters,
  ): Promise<CourseDistributionItem[]> => {
    void filters;
    await delay();
    return MOCK_COURSE_DISTRIBUTION;
  },

  getMonthlyRevenue: async (
    filters?: DirectorDashboardFilters,
  ): Promise<MonthlyRevenuePoint[]> => {
    void filters;
    await delay();
    return MOCK_MONTHLY_REVENUE;
  },

  getStudentsByBranch: async (
    filters?: DirectorDashboardFilters,
  ): Promise<StudentsByBranchItem[]> => {
    void filters;
    await delay();
    return MOCK_STUDENTS_BY_BRANCH;
  },

  getIncome: async (
    filters?: DirectorDashboardFilters,
  ): Promise<DirectorIncome> => {
    void filters;
    await delay();
    return MOCK_INCOME;
  },

  // Реальные ручки — оставлены на будущее
  // getStats: async (f) => (await api.get("/director/stats/", { params: f })).data,
};
