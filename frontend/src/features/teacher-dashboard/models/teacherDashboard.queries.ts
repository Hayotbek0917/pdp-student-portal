import { useQuery } from "@tanstack/react-query";
import { teacherApi } from "../api/teacherDashboard.api";
import { useAuthStore } from "../../../shared/store/auth/useAuthStore";

export const useTeacherDashboard = () => {
  const userPhone = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: ["teacher", "dashboard", userPhone],
    queryFn: () => teacherApi.getDashboard(),
    staleTime: 30_000,
  });
};

export const useTeacherGroups = (day?: "all" | "today") => {
  const userPhone = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: ["teacher", "groups", day ?? "all", userPhone],
    queryFn: () => teacherApi.getGroups(day ? { day } : undefined),
    staleTime: 30_000,
  });
};

export const useTeacherGroupLessons = (groupId: number | null) => {
  const userPhone = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: ["teacher", "lessons", groupId, userPhone],
    queryFn: () => teacherApi.getGroupLessons(groupId!),
    enabled: Boolean(groupId),
  });
};
