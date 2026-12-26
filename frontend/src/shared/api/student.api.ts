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
  status: "pending" | "checked" | "needs_revision";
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
    today: "Kelgan" | "Sababli" | "Sababsiz";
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

export const studentApi = {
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
};
