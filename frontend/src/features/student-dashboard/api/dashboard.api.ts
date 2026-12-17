import { api } from "../../../shared/api/axiosInstance";
import { DashboardData } from "../types/dashboard.types";

export const dashboardApi = {
  getDashboardData: async (lang?: string): Promise<DashboardData> => {
    const { data } = await api.get<DashboardData>("/dashboard/", {
      params: lang ? { lang } : undefined,
    });
    return data;
  },
};