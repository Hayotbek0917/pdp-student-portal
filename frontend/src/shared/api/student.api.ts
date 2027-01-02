import { api } from "./axiosInstance";

export interface StudentLessonMaterial {
  id: number;
  title: string;
  material_type: string;
  file_url: string | null;
  url: string;
  file_size: number;
}

export interface StudentLessonItem {
  id: number;
  lesson_number: string;
  title: string;
  sub: string;
  module_title: string;
  module_order: number;
  duration_minutes: number;
  video_url: string;
  video_file_url: string | null;
  youtube_id: string | null;
  material_url: string;
  materials: StudentLessonMaterial[];
  status: "done" | "continue" | "start" | "locked";
  progress_percent: number;
}

export interface StudentLessonsOverview {
  student_info: {
    name: string;
    role: string;
    progress: string;
    percent: number;
    done_count: number;
    total_count: number;
  };
  lessons: StudentLessonItem[];
}

export interface StudentHomeworkItem {
  id: number;
  subject: string;
  title: string;
  description: string;
  deadline: string;
  max_score: number;
  homework_status: string;
  status: "not_submitted" | "pending" | "checked" | "needs_revision";
  progress: number;
  file: string | null;
  submission_url: string;
  comment: string;
  teacher_comment: string;
  score: string | null;
  numeric_score: number | null;
  graded_at: string | null;
}

export interface StudentExternalTaskItem {
  id: number;
  title: string;
  platform: string;
  difficulty: string;
  coin_reward: number;
  link: string;
  is_completed: boolean;
}

export interface StudentTasksOverview {
  homeworks: StudentHomeworkItem[];
  external_tasks: StudentExternalTaskItem[];
}

export interface StudentGradesOverview {
  group_name: string;
  month: number;
  year: number;
  attendance_today: string[];
  stats: Array<{
    id: string;
    label: string;
    value: number;
    trend: string;
    is_low: boolean;
  }>;
  students: Array<{
    id: string;
    name: string;
    attendance: number;
    today: "Kelgan" | "Sababli" | "Sababsiz" | null;
    score: number;
    badge: string;
    medal: "gold" | "silver" | "bronze" | null;
  }>;
}

export interface MockModuleItem {
  id: number;
  key: string;
  order: number;
  title: string;
  subtitle: string;
  duration_minutes: number;
  is_unlocked: boolean;
  questions_count: number;
}

export interface MockQuestionItem {
  id: number;
  order: number;
  heading: string;
  subtitle: string;
  body: string;
  code_snippet: string;
}

export interface TrialQuestionItem {
  id: number;
  course_id: number;
  tier: "junior" | "middle" | "senior";
  order: number;
  title: string;
  level: string;
  stat: string;
  short_answer: string;
  code_example: string;
  tip: string;
  is_learned: boolean;
}

export interface TrialQuestionsOverview {
  stats: {
    junior: { learned: number; total: number };
    middle: { learned: number; total: number };
    senior: { learned: number; total: number };
  };
  questions: TrialQuestionItem[];
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  isRead: boolean;
  type: "success" | "warning" | "info";
  action_url: string;
  created_at: string;
}

export interface StudentPersonalSettingsPayload {
  full_name?: string;
  birth_date?: string | null;
  city?: string;
  location?: string;
  phone?: string;
  current_password?: string;
  email?: string;
  backup_email?: string;
  telegram?: string;
  bio?: string;
  skills?: string[];
}

export interface CertificateItem {
  id: number;
  title: string;
  progress: number;
  certificate_url: string;
  issued_at: string | null;
}

export interface VacancyItem {
  id: number;
  title: string;
  company: string;
  salary: string;
  link: string;
}

export interface PaginatedResponse<T> {
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
  has_more: boolean;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface EventItemDto {
  id: number;
  code: string;
  title: string;
  type: string;
  date: string;
  time: string;
  location: string;
  speaker: string;
  image: string;
  is_free: boolean;
  capacity: number | null;
  registeredCount: number;
  isRegistered: boolean;
}

export interface LibraryResourceItem {
  id: number;
  title: string;
  author: string;
  resource_type: string;
  meta: string;
  image: string;
  inStock: boolean;
  stock_count: number;
  description: string;
  resource_url: string;
}

export interface ShopProductDto {
  id: number;
  title: string;
  price: number;
  category: string;
  image: string;
  description: string;
  available_sizes: string[];
  stock: number;
}

export interface ShopCatalogDto {
  user_coins: number;
  categories: string[];
  products: ShopProductDto[];
}

export interface CreateShopOrderPayload {
  product_id: number;
  size: string;
  branch: string;
  phone: string;
  comment?: string;
}

export interface ShopOrderDto {
  id: string;
  product_id: number;
  product_title: string;
  product_image: string;
  size: string;
  branch_name: string;
  phone: string;
  comment: string;
  total_coins: number;
  status: string;
  created_at: string;
}

export interface BookingSlotDto {
  time: string;
  is_busy: boolean;
}

export interface ExtraLessonBookingDto {
  id: string;
  topic: string;
  date: string;
  date_formatted: string;
  time_slot: string;
  status: string;
  mentor_name: string;
  mentor_role: string;
  notes: string;
}

export interface BookingAvailabilityDto {
  date: string;
  mentor: {
    id: string;
    name: string;
    role: string;
  } | null;
  slots: BookingSlotDto[];
  upcoming_bookings: ExtraLessonBookingDto[];
}

export interface ReferralTierDto {
  id: number;
  count: number;
  reward_amount: number;
  reward: string;
  is_completed: boolean;
}

export interface ReferralItemDto {
  id: number;
  name: string;
  role: string;
  phone: string;
  status: string;
  status_display: string;
  reward: string;
  date: string;
  status_color: string;
}

export interface ReferralOverviewDto {
  total_reward_uzs: number;
  joined_count: number;
  referral_code: string;
  tiers: ReferralTierDto[];
  invited_friends: ReferralItemDto[];
}

export interface MiniGameOverviewItem {
  id: number;
  title: string;
  description: string;
  icon: string;
  reward: number;
  reward_label: string;
  difficulty: string;
  image_url: string | null;
  progress: number;
}

export interface CoinsOverviewDto {
  coins: number;
  points: number;
  daily_earned: number;
  weekly_earned: number;
  games: MiniGameOverviewItem[];
}

export interface TypingRaceOpponentDto {
  id: string;
  name: string;
  color: string;
  wpm: number;
}

export interface PlayMiniGamePayload {
  place?: number;
  won?: boolean;
  wpm?: number;
  accuracy?: number;
  score?: number;
  fixed_count?: number;
  level?: string;
}

export interface PlayMiniGameResponseDto {
  game_id: number;
  earned_coins: number;
  new_coin_balance: number;
  new_points: number;
  progress: number;
  transaction_id: string | null;
  place?: number | null;
  won?: boolean | null;
  message?: string;
}

export interface LeaderboardTop3Dto {
  id: string;
  name: string;
  score: number;
  place: number;
  initials: string;
}

export interface LeaderboardRowDto {
  id: string;
  name: string;
  role: string;
  days: number;
  coins: number;
  score: number;
  place: number;
  initials: string;
}

export interface MyRankDto {
  place: number;
  name: string;
  score: number;
  initials: string;
  distance_to_top3: number;
  progress_to_top3_percent: number;
}

export interface LeaderboardResponseDto {
  scope: "my" | "all" | "filial";
  top_3: LeaderboardTop3Dto[];
  leaderboard: LeaderboardRowDto[];
  my_rank: MyRankDto;
}

export const studentApi = {
  updatePersonalSettings: async (payload: StudentPersonalSettingsPayload) => {
    const { data } = await api.patch("/settings/personal/", payload);
    return data;
  },

  uploadAvatar: async (file: File) => {
    const form = new FormData();
    form.append("avatar", file);
    const { data } = await api.post<{
      id: string;
      full_name: string;
      phone: string;
      avatar_url: string | null;
    }>("/profile/avatar/", form);
    return data;
  },

  deleteAvatar: async () => {
    const { data } = await api.delete<{
      id: string;
      full_name: string;
      phone: string;
      avatar_url: string | null;
    }>("/profile/avatar/");
    return data;
  },

  getCertificates: async () => {
    const { data } = await api.get<CertificateItem[]>("/certificates/");
    return data;
  },

  getVacancies: async (params?: {
    page?: number;
    page_size?: number;
    search?: string;
  }) => {
    const { data } = await api.get<PaginatedResponse<VacancyItem> | VacancyItem[]>(
      "/vacancies/",
      { params },
    );
    return data;
  },

  getEvents: async () => {
    const { data } = await api.get<EventItemDto[]>("/events/");
    return data;
  },

  registerEvent: async (eventId: number) => {
    const { data } = await api.post<{
      event_id: number;
      isRegistered: boolean;
      registeredCount: number;
    }>(`/events/${eventId}/register/`, {});
    return data;
  },

  getLibrary: async (params?: { search?: string; type?: string }) => {
    const { data } = await api.get<LibraryResourceItem[]>("/library/", {
      params,
    });
    return data;
  },

  getShopCatalog: async (params?: { category?: string; search?: string }) => {
    const { data } = await api.get<ShopCatalogDto>("/shop/products/", {
      params,
    });
    return data;
  },

  getShopOrders: async () => {
    const { data } = await api.get<ShopOrderDto[]>("/shop/orders/");
    return data;
  },

  createShopOrder: async (payload: CreateShopOrderPayload) => {
    const { data } = await api.post<ShopOrderDto>("/shop/orders/", payload);
    return data;
  },

  getBookingAvailability: async (date: string) => {
    const { data } = await api.get<BookingAvailabilityDto>(
      "/lesson-bookings/availability/",
      { params: { date } },
    );
    return data;
  },

  getBookings: async (tab: "upcoming" | "history") => {
    const { data } = await api.get<ExtraLessonBookingDto[]>(
      "/lesson-bookings/",
      { params: { tab } },
    );
    return data;
  },

  createBooking: async (payload: {
    date: string;
    time_slot: string;
    topic?: string;
    notes?: string;
  }) => {
    const { data } = await api.post<ExtraLessonBookingDto>(
      "/lesson-bookings/",
      payload,
    );
    return data;
  },

  cancelBooking: async (bookingId: string) => {
    const { data } = await api.post<ExtraLessonBookingDto>(
      `/lesson-bookings/${bookingId}/cancel/`,
      {},
    );
    return data;
  },

  getReferrals: async () => {
    const { data } = await api.get<ReferralOverviewDto>("/referrals/");
    return data;
  },

  createReferral: async (payload: {
    first_name: string;
    last_name: string;
    phone: string;
    direction?: string;
  }) => {
    const { data } = await api.post<ReferralItemDto>("/referrals/", payload);
    return data;
  },

  getLessons: async () => {
    const { data } = await api.get<StudentLessonsOverview>("/lessons/");
    return data;
  },

  updateLessonProgress: async (
    lessonId: number,
    payload: { status: "start" | "continue" | "done"; progress_percent?: number },
  ) => {
    const { data } = await api.post(`/lessons/${lessonId}/progress/`, payload);
    return data;
  },

  sendActivityHeartbeat: async () => {
    const { data } = await api.post<{
      date: string;
      minutes: number;
      hours: number;
      logged: boolean;
    }>("/activity/heartbeat/", {});
    return data;
  },

  getTasks: async () => {
    const { data } = await api.get<StudentTasksOverview>("/tasks/");
    return data;
  },

  submitHomework: async (
    homeworkId: number,
    payload: { file?: File | null; submission_url?: string; comment?: string },
  ) => {
    const form = new FormData();
    if (payload.file) form.append("file", payload.file);
    if (payload.submission_url !== undefined) {
      form.append("submission_url", payload.submission_url);
    }
    if (payload.comment !== undefined) form.append("comment", payload.comment);
    const { data } = await api.post(
      `/tasks/homeworks/${homeworkId}/submit/`,
      form,
    );
    return data;
  },

  completeProblem: async (taskId: number) => {
    const { data } = await api.post(`/tasks/problems/${taskId}/complete/`, {});
    return data;
  },

  uncompleteProblem: async (taskId: number) => {
    const { data } = await api.delete(`/tasks/problems/${taskId}/complete/`);
    return data;
  },

  getGrades: async (params?: {
    month?: number;
    year?: number;
    attendance_status?: string;
  }) => {
    const { data } = await api.get<StudentGradesOverview>("/grades/", { params });
    return data;
  },

  getMockModules: async () => {
    const { data } = await api.get<MockModuleItem[]>("/mock/modules/");
    return data;
  },

  getMockQuestions: async (moduleId: number) => {
    const { data } = await api.get<{
      module: MockModuleItem;
      questions: MockQuestionItem[];
    }>(`/mock/modules/${moduleId}/questions/`);
    return data;
  },

  startMockAttempt: async (moduleId: number) => {
    const { data } = await api.post(`/mock/modules/${moduleId}/attempts/start/`);
    return data as { id: string };
  },

  finishMockAttempt: async (
    attemptId: string,
    answers: Record<string, string>,
  ) => {
    const { data } = await api.post(`/mock/attempts/${attemptId}/finish/`, {
      answers,
    });
    return data;
  },

  getTrialQuestions: async (tier?: "junior" | "middle" | "senior") => {
    const { data } = await api.get<TrialQuestionsOverview>(
      "/trial-exams/questions/",
      tier ? { params: { tier } } : undefined,
    );
    return data;
  },

  toggleTrialQuestionLearned: async (questionId: number) => {
    const { data } = await api.post<{
      question_id: number;
      is_learned: boolean;
    }>(`/trial-exams/questions/${questionId}/toggle-learned/`, {});
    return data;
  },

  getNotifications: async () => {
    const { data } = await api.get<NotificationItem[]>("/notifications/");
    return data;
  },

  markNotificationRead: async (id: string) => {
    const { data } = await api.post<NotificationItem>(`/notifications/${id}/`);
    return data;
  },

  markAllNotificationsRead: async () => {
    const { data } = await api.post("/notifications/mark-all-read/");
    return data;
  },

  deleteNotification: async (id: string) => {
    await api.delete(`/notifications/${id}/`);
  },

  clearAllNotifications: async () => {
    await api.delete("/notifications/");
  },

  getCoinsOverview: async () => {
    const { data } = await api.get<CoinsOverviewDto>("/coins/");
    return data;
  },

  getTypingRaceOpponents: async () => {
    const { data } = await api.get<TypingRaceOpponentDto[]>(
      "/coins/typing-race/opponents/",
    );
    return data;
  },

  claimMiniGameReward: async (
    gameId: number,
    payload: PlayMiniGamePayload = {},
  ) => {
    const { data } = await api.post<PlayMiniGameResponseDto>(
      `/coins/games/${gameId}/play/`,
      payload,
    );
    return data;
  },

  getLeaderboard: async (scope: "my" | "all" | "filial" = "all") => {
    const { data } = await api.get<LeaderboardResponseDto>("/rating/", {
      params: { scope },
    });
    return data;
  },
};
