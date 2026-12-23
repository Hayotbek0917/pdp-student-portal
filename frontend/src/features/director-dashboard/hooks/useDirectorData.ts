import { useQuery } from "@tanstack/react-query";
// если файл с API называется иначе, поменяйте только эту строку
import { directorApi } from "../api/director.api";

export const useStats = () =>
  useQuery({
    queryKey: ["director", "stats"],
    queryFn: () => directorApi.getStats(),
  });
export const useIncome = () =>
  useQuery({
    queryKey: ["director", "income"],
    queryFn: () => directorApi.getIncome(),
  });
export const useAttendance = () =>
  useQuery({
    queryKey: ["director", "attendance"],
    queryFn: () => directorApi.getBranchAttendance(),
  });
export const useCourses = () =>
  useQuery({
    queryKey: ["director", "courses"],
    queryFn: () => directorApi.getCourseDistribution(),
  });
export const useRevenue = () =>
  useQuery({
    queryKey: ["director", "revenue"],
    queryFn: () => directorApi.getMonthlyRevenue(),
  });
export const useBranchStudents = () =>
  useQuery({
    queryKey: ["director", "branch-students"],
    queryFn: () => directorApi.getStudentsByBranch(),
  });
