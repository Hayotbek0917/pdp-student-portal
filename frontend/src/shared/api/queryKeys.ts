import type { DirectorDashboardFilters } from "../../features/director-dashboard/types/director.types";

export const queryKeys = {
  auth: {
    all: ["auth"] as const,
    sessions: (userKey = "") => ["auth", "sessions", userKey] as const,
  },

  director: {
    all: ["director"] as const,
    stats: (filters?: DirectorDashboardFilters, userKey = "") =>
      ["director", "stats", userKey, filters ?? null] as const,
    branchAttendance: (filters?: DirectorDashboardFilters, userKey = "") =>
      ["director", "branch-attendance", userKey, filters ?? null] as const,
    courseDistribution: (filters?: DirectorDashboardFilters, userKey = "") =>
      ["director", "course-distribution", userKey, filters ?? null] as const,
    monthlyRevenue: (filters?: DirectorDashboardFilters, userKey = "") =>
      ["director", "monthly-revenue", userKey, filters ?? null] as const,
    studentsByBranch: (filters?: DirectorDashboardFilters, userKey = "") =>
      ["director", "students-by-branch", userKey, filters ?? null] as const,
    income: (filters?: DirectorDashboardFilters, userKey = "") =>
      ["director", "income", userKey, filters ?? null] as const,
  },

  student: {
    all: ["student"] as const,
    dashboard: (lang = "uz", userKey = "") =>
      ["student", "dashboard", userKey, lang] as const,
    profile: (userKey = "") => ["student", "profile", userKey] as const,
    lessons: (userKey = "") => ["student", "lessons", userKey] as const,
    tasks: (userKey = "") => ["student", "tasks", userKey] as const,
    grades: (
      params?: { month?: number; year?: number; attendance_status?: string },
      userKey = "",
    ) => ["student", "grades", userKey, params ?? null] as const,
    mockModules: (userKey = "") =>
      ["student", "mock-modules", userKey] as const,
    mockQuestions: (moduleId: number | null, userKey = "") =>
      ["student", "mock-questions", userKey, moduleId] as const,
    trialQuestions: (tier?: "junior" | "middle" | "senior", userKey = "") =>
      ["student", "trial-questions", userKey, tier ?? "all"] as const,
    notifications: (userKey = "") =>
      ["student", "notifications", userKey] as const,
    certificates: (userKey = "") =>
      ["student", "certificates", userKey] as const,
    vacancies: (
      params?: { page?: number; page_size?: number; search?: string },
      userKey = "",
    ) => ["student", "vacancies", userKey, params ?? null] as const,
    events: (userKey = "") => ["student", "events", userKey] as const,
    library: (
      params?: { search?: string; type?: string },
      userKey = "",
    ) => ["student", "library", userKey, params ?? null] as const,
    shopCatalog: (
      params?: { category?: string; search?: string },
      userKey = "",
    ) => ["student", "shop-catalog", userKey, params ?? null] as const,
    shopOrders: (userKey = "") => ["student", "shop-orders", userKey] as const,
    bookingAvailability: (date: string, userKey = "") =>
      ["student", "booking-availability", userKey, date] as const,
    bookings: (tab: "upcoming" | "history", userKey = "") =>
      ["student", "bookings", userKey, tab] as const,
    referrals: (userKey = "") => ["student", "referrals", userKey] as const,
    coins: (userKey = "") => ["student", "coins", userKey] as const,
    typingRaceOpponents: (userKey = "") =>
      ["student", "typing-race-opponents", userKey] as const,
    rating: (scope: "my" | "all" | "filial", userKey = "") =>
      ["student", "rating", userKey, scope] as const,
  },

  teacher: {
    all: ["teacher"] as const,
    dashboard: (userKey = "") => ["teacher", "dashboard", userKey] as const,
    groups: (
      params?: { day?: "all" | "today"; search?: string },
      userKey = "",
    ) =>
      [
        "teacher",
        "groups",
        userKey,
        params?.day ?? "all",
        params?.search ?? "",
      ] as const,
    groupDetail: (groupId: number | null, userKey = "") =>
      ["teacher", "group-detail", userKey, groupId] as const,
    groupLessons: (groupId: number | null, userKey = "") =>
      ["teacher", "group-lessons", userKey, groupId] as const,
    coinGifts: (groupId?: number | null, userKey = "") =>
      ["teacher", "coin-gifts", userKey, groupId ?? null] as const,
    schedule: (
      params?: { weekday?: number; group_id?: number },
      userKey = "",
    ) => ["teacher", "schedule", userKey, params ?? null] as const,
    homeworks: (groupId?: number, userKey = "") =>
      ["teacher", "homeworks", userKey, groupId ?? null] as const,
    homeworkSubmissions: (homeworkId: number | null, userKey = "") =>
      ["teacher", "homework-submissions", userKey, homeworkId] as const,
    bookings: (tab: "upcoming" | "history", userKey = "") =>
      ["teacher", "bookings", userKey, tab] as const,
    problems: (userKey = "") => ["teacher", "problems", userKey] as const,
    problemCompletions: (taskId: number | null, userKey = "") =>
      ["teacher", "problem-completions", userKey, taskId] as const,
    attendance: (groupId: number | null, dateIso: string, userKey = "") =>
      ["teacher", "attendance", userKey, groupId, dateIso] as const,
    mockModules: (userKey = "") =>
      ["teacher", "mock-modules", userKey] as const,
    profile: (userKey = "") => ["teacher", "profile", userKey] as const,
  },

  chat: {
    all: ["chat"] as const,
    rooms: (search = "", userKey = "") =>
      ["chat", "rooms", userKey, search] as const,
    messages: (roomId: string | null, limit = 200, userKey = "") =>
      ["chat", "messages", userKey, roomId, limit] as const,
  },
} as const;
