import { api } from "../../../shared/api/axiosInstance";
import type {
  TeacherAttendancePayload,
  TeacherBookingItem,
  TeacherCoinGiftItem,
  TeacherDashboardData,
  TeacherGiftCoinsResponse,
  TeacherGroupDetailPayload,
  TeacherGroupItem,
  TeacherGroupLessonsPayload,
  TeacherHomeworkItem,
  TeacherHomeworkSubmissionsPayload,
  TeacherMockModule,
  TeacherMockQuestion,
  TeacherProblemCompletionsPayload,
  TeacherProblemItem,
  TeacherProfileData,
  TeacherSchedulePayload,
} from "../types/teacherDashboard-types";

export const teacherApi = {
  getDashboard: async (): Promise<TeacherDashboardData> => {
    const { data } = await api.get<TeacherDashboardData>("/teacher/dashboard/");
    return data;
  },

  getGroups: async (params?: { day?: "all" | "today"; search?: string }) => {
    const { data } = await api.get<TeacherGroupItem[]>("/teacher/groups/", {
      params,
    });
    return data;
  },

  getGroupDetail: async (groupId: number) => {
    const { data } = await api.get<TeacherGroupDetailPayload>(
      `/teacher/groups/${groupId}/`,
    );
    return data;
  },

  getCoinGifts: async (groupId?: number | null) => {
    const { data } = await api.get<TeacherCoinGiftItem[]>("/teacher/coins/", {
      params: groupId ? { group_id: groupId } : undefined,
    });
    return data;
  },

  giftCoins: async (payload: {
    group_id: number;
    student_id: string;
    coins: number;
    points: number;
    reason?: string;
  }) => {
    const { data } = await api.post<TeacherGiftCoinsResponse>(
      "/teacher/coins/",
      payload,
    );
    return data;
  },

  getGroupLessons: async (groupId: number) => {
    const { data } = await api.get<TeacherGroupLessonsPayload>(
      `/teacher/groups/${groupId}/lessons/`,
    );
    return data;
  },

  createLesson: async (
    groupId: number,
    payload: {
      title: string;
      lesson_number?: string;
      subtitle?: string;
      video_url?: string;
      video_file?: File | null;
      duration_minutes?: number;
      status?: "done" | "current" | "upcoming";
    },
  ) => {
    const form = new FormData();
    form.append("title", payload.title);
    if (payload.lesson_number) form.append("lesson_number", payload.lesson_number);
    if (payload.subtitle) form.append("subtitle", payload.subtitle);
    if (payload.video_url) form.append("video_url", payload.video_url);
    if (payload.duration_minutes) {
      form.append("duration_minutes", String(payload.duration_minutes));
    }
    if (payload.status) form.append("status", payload.status);
    if (payload.video_file) form.append("video_file", payload.video_file);

    const { data } = await api.post(`/teacher/groups/${groupId}/lessons/`, form);
    return data;
  },

  updateLesson: async (
    lessonId: number,
    payload: {
      title?: string;
      status?: "done" | "current" | "upcoming";
      video_url?: string;
      is_published?: boolean;
    },
  ) => {
    const { data } = await api.patch(`/teacher/lessons/${lessonId}/`, payload);
    return data;
  },

  getSchedule: async (params?: { weekday?: number; group_id?: number }) => {
    const { data } = await api.get<TeacherSchedulePayload>("/teacher/schedule/", {
      params,
    });
    return data;
  },

  createScheduleSlot: async (payload: {
    group_id: number;
    weekday: number;
    start_time: string;
    end_time: string;
    room?: string;
  }) => {
    const { data } = await api.post("/teacher/schedule/", payload);
    return data;
  },

  getHomeworks: async (groupId?: number) => {
    const { data } = await api.get<TeacherHomeworkItem[]>("/teacher/homeworks/", {
      params: groupId ? { group_id: groupId } : undefined,
    });
    return data;
  },

  createHomework: async (payload: {
    group_id: number;
    title: string;
    description: string;
    subject?: string;
    deadline: string;
    max_score?: number;
  }) => {
    const { data } = await api.post("/teacher/homeworks/", payload);
    return data;
  },

  getProblems: async () => {
    const { data } = await api.get<TeacherProblemItem[]>("/teacher/problems/");
    return data;
  },

  deleteHomework: async (homeworkId: number) => {
    await api.delete(`/teacher/homeworks/${homeworkId}/`);
  },

  getHomeworkSubmissions: async (homeworkId: number) => {
    const { data } = await api.get<TeacherHomeworkSubmissionsPayload>(
      `/teacher/homeworks/${homeworkId}/submissions/`,
    );
    return data;
  },

  gradeSubmission: async (
    submissionId: number,
    payload: {
      score: number;
      status: "checked" | "needs_revision";
      teacher_comment?: string;
    },
  ) => {
    const { data } = await api.post(
      `/teacher/submissions/${submissionId}/grade/`,
      payload,
    );
    return data;
  },

  deleteProblem: async (taskId: number) => {
    await api.delete(`/teacher/problems/${taskId}/`);
  },

  getProblemCompletions: async (taskId: number) => {
    const { data } = await api.get<TeacherProblemCompletionsPayload>(
      `/teacher/problems/${taskId}/completions/`,
    );
    return data;
  },

  getBookings: async (tab: "upcoming" | "history" = "upcoming") => {
    const { data } = await api.get<TeacherBookingItem[]>("/teacher/bookings/", {
      params: { tab },
    });
    return data;
  },

  actOnBooking: async (
    bookingId: string,
    payload: { action: "confirm" | "complete" | "cancel"; notes?: string },
  ) => {
    const { data } = await api.post<TeacherBookingItem>(
      `/teacher/bookings/${bookingId}/action/`,
      payload,
    );
    return data;
  },

  createProblem: async (payload: {
    group_id?: number;
    title: string;
    platform: "leetcode" | "kep" | "custom";
    difficulty: string;
    link: string;
    coin_reward?: number;
  }) => {
    const { data } = await api.post("/teacher/problems/", payload);
    return data;
  },

  getAttendance: async (groupId: number, dateIso: string) => {
    const { data } = await api.get<TeacherAttendancePayload>(
      `/teacher/groups/${groupId}/attendance/`,
      { params: { date: dateIso } },
    );
    return data;
  },

  saveAttendance: async (
    groupId: number,
    dateIso: string,
    records: Array<{ student_id: string; status: string; note?: string }>,
  ) => {
    const { data } = await api.post(`/teacher/groups/${groupId}/attendance/`, {
      date: dateIso,
      records,
    });
    return data;
  },

  saveGrade: async (
    groupId: number,
    payload: {
      student_id: string;
      title: string;
      score: number;
      recorded_date: string;
      medal?: "" | "gold" | "silver" | "bronze";
    },
  ) => {
    const { data } = await api.post(
      `/teacher/groups/${groupId}/grades/`,
      payload,
    );
    return data;
  },

  sendParentNotification: async (payload: {
    group_id: number;
    student_id: string;
    parent_id?: number | null;
    template_code: string;
    message: string;
  }) => {
    const { data } = await api.post("/teacher/parent-notifications/", payload);
    return data;
  },

  getMockModules: async () => {
    const { data } = await api.get<TeacherMockModule[]>("/teacher/mock/modules/");
    return data;
  },

  createMockModule: async (payload: {
    title: string;
    subtitle?: string;
    group_id?: number;
  }) => {
    const { data } = await api.post<TeacherMockModule>(
      "/teacher/mock/modules/",
      payload,
    );
    return data;
  },

  addMockQuestion: async (
    moduleId: number,
    payload: {
      heading: string;
      subtitle?: string;
      body: string;
      code_snippet?: string;
    },
  ) => {
    const { data } = await api.post<TeacherMockQuestion>(
      `/teacher/mock/modules/${moduleId}/questions/`,
      payload,
    );
    return data;
  },

  getProfile: async () => {
    const { data } = await api.get<TeacherProfileData>(
      "/teacher/settings/profile/",
    );
    return data;
  },

  updateProfile: async (payload: Partial<TeacherProfileData> & { current_password?: string }) => {
    const { data } = await api.patch<TeacherProfileData>(
      "/teacher/settings/profile/",
      payload,
    );
    return data;
  },
};
