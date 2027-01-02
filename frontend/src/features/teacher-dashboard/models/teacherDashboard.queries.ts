import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { teacherApi } from "../api/teacherDashboard.api";
import type { TeacherProfileData } from "../types/teacherDashboard-types";
import { studentApi } from "../../../shared/api/student.api";
import { queryKeys } from "../../../shared/api/queryKeys";
import { useAuthStore } from "../../../shared/store/auth/useAuthStore";

export const useTeacherDashboard = () => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.teacher.dashboard(userKey),
    queryFn: () => teacherApi.getDashboard(),
  });
};

export const useTeacherGroups = (
  dayOrParams?: "all" | "today" | { day?: "all" | "today"; search?: string },
) => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  const params =
    typeof dayOrParams === "string" ? { day: dayOrParams } : dayOrParams;
  return useQuery({
    queryKey: queryKeys.teacher.groups(params, userKey),
    queryFn: () => teacherApi.getGroups(params),
  });
};

export const useTeacherGroupDetailQuery = (groupId: number | null) => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.teacher.groupDetail(groupId, userKey),
    queryFn: () => teacherApi.getGroupDetail(groupId!),
    enabled: Boolean(groupId),
  });
};

export const useTeacherCoinGiftsQuery = (groupId?: number | null) => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.teacher.coinGifts(groupId, userKey),
    queryFn: () => teacherApi.getCoinGifts(groupId),
  });
};

export const useGiftCoinsMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      group_id: number;
      student_id: string;
      coins: number;
      points: number;
      reason?: string;
    }) => teacherApi.giftCoins(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["teacher", "group-detail"] });
      qc.invalidateQueries({ queryKey: ["teacher", "coin-gifts"] });
      qc.invalidateQueries({ queryKey: ["teacher", "dashboard"] });
      qc.invalidateQueries({ queryKey: ["student", "coins"] });
      qc.invalidateQueries({ queryKey: ["student", "rating"] });
      qc.invalidateQueries({ queryKey: ["student", "dashboard"] });
    },
  });
};

export const useTeacherGroupLessons = (groupId: number | null) => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.teacher.groupLessons(groupId, userKey),
    queryFn: () => teacherApi.getGroupLessons(groupId!),
    enabled: Boolean(groupId),
  });
};

export const useCreateTeacherLessonMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      groupId,
      payload,
    }: {
      groupId: number;
      payload: {
        title: string;
        lesson_number?: string;
        subtitle?: string;
        video_url?: string;
        video_file?: File | null;
        duration_minutes?: number;
        status?: "done" | "current" | "upcoming";
      };
    }) => teacherApi.createLesson(groupId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["teacher", "group-lessons"] });
      qc.invalidateQueries({ queryKey: ["teacher", "groups"] });
      qc.invalidateQueries({ queryKey: ["teacher", "dashboard"] });
      qc.invalidateQueries({ queryKey: ["student", "lessons"] });
    },
  });
};

export const useUpdateTeacherLessonMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      lessonId,
      payload,
    }: {
      lessonId: number;
      payload: {
        title?: string;
        status?: "done" | "current" | "upcoming";
        video_url?: string;
        is_published?: boolean;
      };
    }) => teacherApi.updateLesson(lessonId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["teacher", "group-lessons"] });
      qc.invalidateQueries({ queryKey: ["teacher", "groups"] });
      qc.invalidateQueries({ queryKey: ["student", "lessons"] });
    },
  });
};

export const useTeacherScheduleQuery = (params?: {
  weekday?: number;
  group_id?: number;
}) => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.teacher.schedule(params, userKey),
    queryFn: () => teacherApi.getSchedule(params),
  });
};

export const useCreateScheduleSlotMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      group_id: number;
      weekday: number;
      start_time: string;
      end_time: string;
      room?: string;
    }) => teacherApi.createScheduleSlot(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["teacher", "schedule"] });
      qc.invalidateQueries({ queryKey: ["teacher", "groups"] });
      qc.invalidateQueries({ queryKey: ["teacher", "dashboard"] });
    },
  });
};

export const useTeacherHomeworksQuery = (groupId?: number) => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.teacher.homeworks(groupId, userKey),
    queryFn: () => teacherApi.getHomeworks(groupId),
  });
};

export const useCreateHomeworkMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      group_id: number;
      title: string;
      description: string;
      subject?: string;
      deadline: string;
      max_score?: number;
    }) => teacherApi.createHomework(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["teacher", "homeworks"] });
      qc.invalidateQueries({ queryKey: ["teacher", "dashboard"] });
      qc.invalidateQueries({ queryKey: ["student", "tasks"] });
    },
  });
};

export const useTeacherProblemsQuery = () => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.teacher.problems(userKey),
    queryFn: () => teacherApi.getProblems(),
  });
};

export const useDeleteHomeworkMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (homeworkId: number) => teacherApi.deleteHomework(homeworkId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["teacher", "homeworks"] });
      qc.invalidateQueries({ queryKey: ["teacher", "dashboard"] });
      qc.invalidateQueries({ queryKey: ["student", "tasks"] });
    },
  });
};

export const useTeacherHomeworkSubmissionsQuery = (
  homeworkId: number | null,
) => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.teacher.homeworkSubmissions(homeworkId, userKey),
    queryFn: () => teacherApi.getHomeworkSubmissions(homeworkId!),
    enabled: Boolean(homeworkId),
  });
};

export const useGradeSubmissionMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      submissionId,
      payload,
    }: {
      submissionId: number;
      payload: {
        score: number;
        status: "checked" | "needs_revision";
        teacher_comment?: string;
      };
    }) => teacherApi.gradeSubmission(submissionId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["teacher", "homework-submissions"] });
      qc.invalidateQueries({ queryKey: ["teacher", "homeworks"] });
      qc.invalidateQueries({ queryKey: ["teacher", "dashboard"] });
      qc.invalidateQueries({ queryKey: ["student", "tasks"] });
      qc.invalidateQueries({ queryKey: ["student", "grades"] });
    },
  });
};

export const useTeacherProblemCompletionsQuery = (taskId: number | null) => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.teacher.problemCompletions(taskId, userKey),
    queryFn: () => teacherApi.getProblemCompletions(taskId!),
    enabled: Boolean(taskId),
  });
};

export const useDeleteProblemMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (taskId: number) => teacherApi.deleteProblem(taskId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["teacher", "problems"] });
      qc.invalidateQueries({ queryKey: ["teacher", "problem-completions"] });
      qc.invalidateQueries({ queryKey: ["student", "tasks"] });
    },
  });
};

export const useTeacherBookingsQuery = (
  tab: "upcoming" | "history" = "upcoming",
) => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.teacher.bookings(tab, userKey),
    queryFn: () => teacherApi.getBookings(tab),
  });
};

export const useActOnBookingMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      bookingId,
      payload,
    }: {
      bookingId: string;
      payload: { action: "confirm" | "complete" | "cancel"; notes?: string };
    }) => teacherApi.actOnBooking(bookingId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["teacher", "bookings"] });
      qc.invalidateQueries({ queryKey: ["teacher", "dashboard"] });
      qc.invalidateQueries({ queryKey: ["student", "bookings"] });
      qc.invalidateQueries({ queryKey: ["student", "booking-availability"] });
    },
  });
};

export const useCreateProblemMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      group_id?: number;
      title: string;
      platform: "leetcode" | "kep" | "custom";
      difficulty: string;
      link: string;
      coin_reward?: number;
    }) => teacherApi.createProblem(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["teacher", "problems"] });
      qc.invalidateQueries({ queryKey: ["student", "tasks"] });
    },
  });
};

export const useTeacherAttendanceQuery = (
  groupId: number | null,
  dateIso: string,
) => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.teacher.attendance(groupId, dateIso, userKey),
    queryFn: () => teacherApi.getAttendance(groupId!, dateIso),
    enabled: Boolean(groupId) && Boolean(dateIso),
  });
};

export const useSaveAttendanceMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      groupId,
      dateIso,
      records,
    }: {
      groupId: number;
      dateIso: string;
      records: Array<{ student_id: string; status: string; note?: string }>;
    }) => teacherApi.saveAttendance(groupId, dateIso, records),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["teacher", "attendance"] });
      qc.invalidateQueries({ queryKey: ["teacher", "group-detail"] });
      qc.invalidateQueries({ queryKey: ["teacher", "groups"] });
      qc.invalidateQueries({ queryKey: ["teacher", "dashboard"] });
      qc.invalidateQueries({ queryKey: ["student", "grades"] });
    },
  });
};

export const useSaveGradeMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      groupId,
      payload,
    }: {
      groupId: number;
      payload: {
        student_id: string;
        title: string;
        score: number;
        recorded_date: string;
        medal?: "" | "gold" | "silver" | "bronze";
      };
    }) => teacherApi.saveGrade(groupId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["teacher", "attendance"] });
      qc.invalidateQueries({ queryKey: ["teacher", "group-detail"] });
      qc.invalidateQueries({ queryKey: ["teacher", "dashboard"] });
      qc.invalidateQueries({ queryKey: ["student", "grades"] });
    },
  });
};

export const useSendParentNotificationMutation = () =>
  useMutation({
    mutationFn: (payload: {
      group_id: number;
      student_id: string;
      parent_id?: number | null;
      template_code: string;
      message: string;
    }) => teacherApi.sendParentNotification(payload),
  });

export const useTeacherMockModulesQuery = () => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.teacher.mockModules(userKey),
    queryFn: () => teacherApi.getMockModules(),
  });
};

export const useCreateMockModuleMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      title: string;
      subtitle?: string;
      group_id?: number;
    }) => teacherApi.createMockModule(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["teacher", "mock-modules"] });
      qc.invalidateQueries({ queryKey: ["student", "mock-modules"] });
    },
  });
};

export const useAddMockQuestionMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      moduleId,
      payload,
    }: {
      moduleId: number;
      payload: {
        heading: string;
        subtitle?: string;
        body: string;
        code_snippet?: string;
      };
    }) => teacherApi.addMockQuestion(moduleId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["teacher", "mock-modules"] });
      qc.invalidateQueries({ queryKey: ["student", "mock-modules"] });
      qc.invalidateQueries({ queryKey: ["student", "mock-questions"] });
    },
  });
};

export const useTeacherProfileQuery = () => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.teacher.profile(userKey),
    queryFn: () => teacherApi.getProfile(),
  });
};

export const useUpdateTeacherProfileMutation = () => {
  const qc = useQueryClient();
  const prevUserKey = useAuthStore((s) => s.user?.phone ?? "");
  return useMutation({
    mutationFn: (
      payload: Partial<TeacherProfileData> & { current_password?: string },
    ) => teacherApi.updateProfile(payload),
    onSuccess: (updated) => {
      const nextUserKey = updated.phone || prevUserKey;
      qc.setQueryData(queryKeys.teacher.profile(prevUserKey), updated);
      if (nextUserKey !== prevUserKey) {
        qc.setQueryData(queryKeys.teacher.profile(nextUserKey), updated);
      }
      qc.invalidateQueries({ queryKey: ["teacher", "profile"] });
      qc.invalidateQueries({ queryKey: ["teacher", "dashboard"] });
    },
  });
};

export const useUploadTeacherAvatarMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => studentApi.uploadAvatar(file),
    onSuccess: (data) => {
      const userKey = useAuthStore.getState().user?.phone ?? "";
      qc.setQueryData<TeacherProfileData>(
        queryKeys.teacher.profile(userKey),
        (prev) => (prev ? { ...prev, avatar_url: data.avatar_url } : prev),
      );
      qc.invalidateQueries({ queryKey: ["teacher", "profile"] });
      qc.invalidateQueries({ queryKey: ["teacher", "dashboard"] });
    },
  });
};

export const useDeleteTeacherAvatarMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => studentApi.deleteAvatar(),
    onSuccess: () => {
      const userKey = useAuthStore.getState().user?.phone ?? "";
      qc.setQueryData<TeacherProfileData>(
        queryKeys.teacher.profile(userKey),
        (prev) => (prev ? { ...prev, avatar_url: null } : prev),
      );
      qc.invalidateQueries({ queryKey: ["teacher", "profile"] });
      qc.invalidateQueries({ queryKey: ["teacher", "dashboard"] });
    },
  });
};
