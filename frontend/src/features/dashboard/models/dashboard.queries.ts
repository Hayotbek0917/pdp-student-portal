import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { dashboardApi } from "../api/dashboard.api";

export function useDashboardData() {
  const { i18n } = useTranslation();
  const lang = i18n.language;

  return useQuery({
    queryKey: ["dashboard", lang],
    queryFn: () => dashboardApi.getDashboardData(lang),
    staleTime: Infinity,
  });
}
