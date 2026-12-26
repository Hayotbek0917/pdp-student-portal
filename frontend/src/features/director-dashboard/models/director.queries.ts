import { useQuery } from "@tanstack/react-query";
import { directorApi } from "../api/director.api";
import type { DirectorDashboardFilters } from "../types/director.types";
import { queryKeys } from "../../../shared/api/queryKeys";
import { useAuthStore } from "../../../shared/store/auth/useAuthStore";

export const directorKeys = queryKeys.director;

export const useDirectorStats = (filters?: DirectorDashboardFilters) => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.director.stats(filters, userKey),
    queryFn: () => directorApi.getStats(filters),
  });
};

export const useBranchAttendance = (filters?: DirectorDashboardFilters) => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.director.branchAttendance(filters, userKey),
    queryFn: () => directorApi.getBranchAttendance(filters),
  });
};

export const useCourseDistribution = (filters?: DirectorDashboardFilters) => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.director.courseDistribution(filters, userKey),
    queryFn: () => directorApi.getCourseDistribution(filters),
  });
};

export const useMonthlyRevenue = (filters?: DirectorDashboardFilters) => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.director.monthlyRevenue(filters, userKey),
    queryFn: () => directorApi.getMonthlyRevenue(filters),
  });
};

export const useStudentsByBranch = (filters?: DirectorDashboardFilters) => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.director.studentsByBranch(filters, userKey),
    queryFn: () => directorApi.getStudentsByBranch(filters),
  });
};

export const useDirectorIncome = (filters?: DirectorDashboardFilters) => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.director.income(filters, userKey),
    queryFn: () => directorApi.getIncome(filters),
  });
};
