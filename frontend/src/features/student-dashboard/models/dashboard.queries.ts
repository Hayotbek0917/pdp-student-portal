import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { dashboardApi } from "../api/dashboard.api";
import { useAuthStore } from "../../../shared/store/auth/useAuthStore";

export function useDashboardData() {
  const { i18n } = useTranslation();
  const lang = i18n.language;
  const userPhone = useAuthStore((s) => s.user?.phone ?? "");

  return useQuery({
    queryKey: ["dashboard", lang, userPhone],
    queryFn: () => dashboardApi.getDashboardData(lang),
    staleTime: 30_000,
  });
}
