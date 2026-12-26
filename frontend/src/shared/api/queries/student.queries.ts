import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../axiosInstance";
import {
  studentApi,
  type NotificationItem,
} from "../student.api";
import { queryKeys } from "../queryKeys";
import { useAuthStore } from "../../store/auth/useAuthStore";

export interface StudentProfileResponse {
  name?: string;
  role_title?: string;
  email?: string;
  phone?: string;
  avatar_url?: string | null;
  location?: string;
  city?: string;
  birth_date?: string | null;
  backup_email?: string;
  telegram?: string;
  joined_date?: string;
  bio?: string;
  skills?: string[];
  branch_name?: string | null;
  group_name?: string | null;
  coins?: number;
  points?: number;
  level?: number;
  streak_days?: number;
  balance_uzs?: string | number;
  upcoming_exam_date?: string | null;
  referral_code?: string;
}

export const useStudentProfileQuery = () => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.student.profile(userKey),
    queryFn: async () => {
      const { data } = await api.get<StudentProfileResponse>("/profile/");
      return data;
    },
  });
};

export const useStudentLessonsQuery = () => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.student.lessons(userKey),
    queryFn: () => studentApi.getLessons(),
  });
};

export const useUpdateLessonProgressMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      lessonId,
      payload,
    }: {
      lessonId: number;
      payload: {
        status: "start" | "continue" | "done";
        progress_percent?: number;
      };
    }) => studentApi.updateLessonProgress(lessonId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["student", "lessons"] });
      qc.invalidateQueries({ queryKey: ["student", "dashboard"] });
    },
  });
};

export const useStudentTasksQuery = () => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.student.tasks(userKey),
    queryFn: () => studentApi.getTasks(),
  });
};

export const useSubmitHomeworkMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      homeworkId,
      payload,
    }: {
      homeworkId: number;
      payload: { file?: File | null; submission_url?: string; comment?: string };
    }) => studentApi.submitHomework(homeworkId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["student", "tasks"] });
      qc.invalidateQueries({ queryKey: ["student", "dashboard"] });
    },
  });
};

export const useCompleteProblemMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (taskId: number) => studentApi.completeProblem(taskId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["student", "tasks"] });
      qc.invalidateQueries({ queryKey: ["student", "dashboard"] });
    },
  });
};

export const useStudentGradesQuery = (params?: {
  month?: number;
  year?: number;
  attendance_status?: string;
}) => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.student.grades(params, userKey),
    queryFn: () => studentApi.getGrades(params),
  });
};

export const useStudentMockModulesQuery = () => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.student.mockModules(userKey),
    queryFn: () => studentApi.getMockModules(),
  });
};

export const useStudentMockQuestionsQuery = (moduleId: number | null) => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.student.mockQuestions(moduleId, userKey),
    queryFn: () => studentApi.getMockQuestions(moduleId!),
    enabled: Boolean(moduleId),
  });
};

export const useStartMockAttemptMutation = () =>
  useMutation({
    mutationFn: (moduleId: number) => studentApi.startMockAttempt(moduleId),
  });

export const useFinishMockAttemptMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      attemptId,
      answers,
    }: {
      attemptId: string;
      answers: Record<string, string>;
    }) => studentApi.finishMockAttempt(attemptId, answers),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["student", "mock-modules"] });
    },
  });
};

export const useStudentNotificationsQuery = () => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.student.notifications(userKey),
    queryFn: () => studentApi.getNotifications(),
  });
};

export const useMarkNotificationReadMutation = () => {
  const qc = useQueryClient();
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useMutation({
    mutationFn: (id: string) => studentApi.markNotificationRead(id),
    onSuccess: (_data, id) => {
      qc.setQueryData<NotificationItem[]>(
        queryKeys.student.notifications(userKey),
        (prev) =>
          prev
            ? prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
            : prev,
      );
    },
  });
};

export const useMarkAllNotificationsReadMutation = () => {
  const qc = useQueryClient();
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useMutation({
    mutationFn: () => studentApi.markAllNotificationsRead(),
    onSuccess: () => {
      qc.setQueryData<NotificationItem[]>(
        queryKeys.student.notifications(userKey),
        (prev) => (prev ? prev.map((n) => ({ ...n, isRead: true })) : prev),
      );
    },
  });
};

export const useDeleteNotificationMutation = () => {
  const qc = useQueryClient();
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useMutation({
    mutationFn: (id: string) => studentApi.deleteNotification(id),
    onSuccess: (_data, id) => {
      qc.setQueryData<NotificationItem[]>(
        queryKeys.student.notifications(userKey),
        (prev) => (prev ? prev.filter((n) => n.id !== id) : prev),
      );
    },
  });
};
