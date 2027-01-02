import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../axiosInstance";
import {
  studentApi,
  type CreateShopOrderPayload,
  type NotificationItem,
  type PlayMiniGamePayload,
  type StudentPersonalSettingsPayload,
  type TrialQuestionsOverview,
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
  stats?: {
    rank: number;
    points: number;
    courses: number;
    certificates: number;
  };
  teachers?: Array<{
    id: string;
    full_name: string;
    role: string;
  }>;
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

export const useUpdateStudentSettingsMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: StudentPersonalSettingsPayload) =>
      studentApi.updatePersonalSettings(payload),
    onSuccess: (data: StudentProfileResponse) => {
      const state = useAuthStore.getState();
      const prevUserKey = state.user?.phone ?? "";
      const nextUserKey = data.phone ?? prevUserKey;
      if (state.role) {
        state.setUserRole(state.role, {
          full_name: data.name ?? state.user?.full_name,
          phone: nextUserKey,
        });
      }
      qc.setQueryData(queryKeys.student.profile(prevUserKey), data);
      qc.setQueryData(queryKeys.student.profile(nextUserKey), data);
      qc.invalidateQueries({ queryKey: ["student", "profile"] });
      qc.invalidateQueries({ queryKey: ["student", "dashboard"] });
    },
  });
};

export const useUploadAvatarMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => studentApi.uploadAvatar(file),
    onSuccess: (data) => {
      const userKey = useAuthStore.getState().user?.phone ?? "";
      qc.setQueryData<StudentProfileResponse>(
        queryKeys.student.profile(userKey),
        (prev) => (prev ? { ...prev, avatar_url: data.avatar_url } : prev),
      );
      qc.invalidateQueries({ queryKey: ["student", "profile"] });
      qc.invalidateQueries({ queryKey: ["student", "dashboard"] });
    },
  });
};

export const useDeleteAvatarMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => studentApi.deleteAvatar(),
    onSuccess: () => {
      const userKey = useAuthStore.getState().user?.phone ?? "";
      qc.setQueryData<StudentProfileResponse>(
        queryKeys.student.profile(userKey),
        (prev) => (prev ? { ...prev, avatar_url: null } : prev),
      );
      qc.invalidateQueries({ queryKey: ["student", "profile"] });
      qc.invalidateQueries({ queryKey: ["student", "dashboard"] });
    },
  });
};

export const useCertificatesQuery = () => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.student.certificates(userKey),
    queryFn: () => studentApi.getCertificates(),
  });
};

export const useVacanciesQuery = (params?: {
  page?: number;
  page_size?: number;
  search?: string;
}) => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.student.vacancies(params, userKey),
    queryFn: () => studentApi.getVacancies(params),
  });
};

export const useEventsQuery = () => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.student.events(userKey),
    queryFn: () => studentApi.getEvents(),
  });
};

export const useRegisterEventMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (eventId: number) => studentApi.registerEvent(eventId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["student", "events"] });
    },
  });
};

export const useLibraryQuery = (params?: { search?: string; type?: string }) => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.student.library(params, userKey),
    queryFn: () => studentApi.getLibrary(params),
  });
};

export const useShopCatalogQuery = (params?: {
  category?: string;
  search?: string;
}) => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.student.shopCatalog(params, userKey),
    queryFn: () => studentApi.getShopCatalog(params),
  });
};

export const useShopOrdersQuery = () => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.student.shopOrders(userKey),
    queryFn: () => studentApi.getShopOrders(),
  });
};

export const useCreateShopOrderMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateShopOrderPayload) =>
      studentApi.createShopOrder(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["student", "shop-catalog"] });
      qc.invalidateQueries({ queryKey: ["student", "shop-orders"] });
      qc.invalidateQueries({ queryKey: ["student", "profile"] });
      qc.invalidateQueries({ queryKey: ["student", "dashboard"] });
    },
  });
};

export const useBookingAvailabilityQuery = (date: string) => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.student.bookingAvailability(date, userKey),
    queryFn: () => studentApi.getBookingAvailability(date),
    enabled: Boolean(date),
  });
};

export const useBookingsQuery = (tab: "upcoming" | "history") => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.student.bookings(tab, userKey),
    queryFn: () => studentApi.getBookings(tab),
  });
};

export const useCreateBookingMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      date: string;
      time_slot: string;
      topic?: string;
      notes?: string;
    }) => studentApi.createBooking(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["student", "booking-availability"] });
      qc.invalidateQueries({ queryKey: ["student", "bookings"] });
      qc.invalidateQueries({ queryKey: ["student", "dashboard"] });
    },
  });
};

export const useCancelBookingMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (bookingId: string) => studentApi.cancelBooking(bookingId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["student", "booking-availability"] });
      qc.invalidateQueries({ queryKey: ["student", "bookings"] });
      qc.invalidateQueries({ queryKey: ["student", "dashboard"] });
    },
  });
};

export const useReferralsQuery = () => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.student.referrals(userKey),
    queryFn: () => studentApi.getReferrals(),
  });
};

export const useCreateReferralMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      first_name: string;
      last_name: string;
      phone: string;
      direction?: string;
    }) => studentApi.createReferral(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["student", "referrals"] });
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
      qc.invalidateQueries({ queryKey: ["teacher", "problems"] });
      qc.invalidateQueries({ queryKey: ["teacher", "problem-completions"] });
    },
  });
};

export const useUncompleteProblemMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (taskId: number) => studentApi.uncompleteProblem(taskId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["student", "tasks"] });
      qc.invalidateQueries({ queryKey: ["student", "dashboard"] });
      qc.invalidateQueries({ queryKey: ["teacher", "problems"] });
      qc.invalidateQueries({ queryKey: ["teacher", "problem-completions"] });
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
      qc.invalidateQueries({ queryKey: ["student", "dashboard"] });
    },
  });
};

export const useTrialQuestionsQuery = (
  tier?: "junior" | "middle" | "senior",
) => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.student.trialQuestions(tier, userKey),
    queryFn: () => studentApi.getTrialQuestions(tier),
  });
};

export const useToggleTrialQuestionMutation = () => {
  const qc = useQueryClient();
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useMutation({
    mutationFn: (questionId: number) =>
      studentApi.toggleTrialQuestionLearned(questionId),
    onSuccess: (res) => {
      qc.setQueryData<TrialQuestionsOverview>(
        queryKeys.student.trialQuestions(undefined, userKey),
        (prev) => {
          if (!prev) return prev;
          const target = prev.questions.find((q) => q.id === res.question_id);
          if (!target || target.is_learned === res.is_learned) return prev;
          const delta = res.is_learned ? 1 : -1;
          const tier = target.tier;
          return {
            stats: {
              ...prev.stats,
              [tier]: {
                ...prev.stats[tier],
                learned: Math.max(0, prev.stats[tier].learned + delta),
              },
            },
            questions: prev.questions.map((q) =>
              q.id === res.question_id
                ? { ...q, is_learned: res.is_learned }
                : q,
            ),
          };
        },
      );
      qc.invalidateQueries({ queryKey: ["student", "trial-questions"] });
      qc.invalidateQueries({ queryKey: ["student", "dashboard"] });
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

export const useClearAllNotificationsMutation = () => {
  const qc = useQueryClient();
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useMutation({
    mutationFn: () => studentApi.clearAllNotifications(),
    onSuccess: () => {
      qc.setQueryData<NotificationItem[]>(
        queryKeys.student.notifications(userKey),
        [],
      );
    },
  });
};

export const useCoinsOverviewQuery = () => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.student.coins(userKey),
    queryFn: () => studentApi.getCoinsOverview(),
  });
};

export const useTypingRaceOpponentsQuery = () => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.student.typingRaceOpponents(userKey),
    queryFn: () => studentApi.getTypingRaceOpponents(),
  });
};

export const useClaimMiniGameRewardMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      gameId,
      payload,
    }: {
      gameId: number;
      payload?: PlayMiniGamePayload;
    }) => studentApi.claimMiniGameReward(gameId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["student", "dashboard"] });
      qc.invalidateQueries({ queryKey: ["student", "profile"] });
      qc.invalidateQueries({ queryKey: ["student", "coins"] });
      qc.invalidateQueries({ queryKey: ["student", "rating"] });
      qc.invalidateQueries({ queryKey: ["student", "shop-catalog"] });
    },
  });
};

export const useLeaderboardQuery = (scope: "my" | "all" | "filial") => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.student.rating(scope, userKey),
    queryFn: () => studentApi.getLeaderboard(scope),
  });
};
