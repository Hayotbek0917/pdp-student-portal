import { useQuery } from "@tanstack/react-query";
import { directorApi } from "../api/director.api";
import type { DirectorDashboardFilters } from "../types/director.types";

export const directorKeys = {
  all: ["director"] as const,
  stats: (f?: DirectorDashboardFilters) =>
    [...directorKeys.all, "stats", f] as const,
  branchAttendance: (f?: DirectorDashboardFilters) =>
    [...directorKeys.all, "branch-attendance", f] as const,
  courseDistribution: (f?: DirectorDashboardFilters) =>
    [...directorKeys.all, "course-distribution", f] as const,
  monthlyRevenue: (f?: DirectorDashboardFilters) =>
    [...directorKeys.all, "monthly-revenue", f] as const,
  studentsByBranch: (f?: DirectorDashboardFilters) =>
    [...directorKeys.all, "students-by-branch", f] as const,
  income: (f?: DirectorDashboardFilters) =>
    [...directorKeys.all, "income", f] as const,
};

export const useDirectorStats = (filters?: DirectorDashboardFilters) =>
  useQuery({
    queryKey: directorKeys.stats(filters),
    queryFn: () => directorApi.getStats(filters),
  });

export const useBranchAttendance = (filters?: DirectorDashboardFilters) =>
  useQuery({
    queryKey: directorKeys.branchAttendance(filters),
    queryFn: () => directorApi.getBranchAttendance(filters),
  });

export const useCourseDistribution = (filters?: DirectorDashboardFilters) =>
  useQuery({
    queryKey: directorKeys.courseDistribution(filters),
    queryFn: () => directorApi.getCourseDistribution(filters),
  });

export const useMonthlyRevenue = (filters?: DirectorDashboardFilters) =>
  useQuery({
    queryKey: directorKeys.monthlyRevenue(filters),
    queryFn: () => directorApi.getMonthlyRevenue(filters),
  });

export const useStudentsByBranch = (filters?: DirectorDashboardFilters) =>
  useQuery({
    queryKey: directorKeys.studentsByBranch(filters),
    queryFn: () => directorApi.getStudentsByBranch(filters),
  });

export const useDirectorIncome = (filters?: DirectorDashboardFilters) =>
  useQuery({
    queryKey: directorKeys.income(filters),
    queryFn: () => directorApi.getIncome(filters),
  });
