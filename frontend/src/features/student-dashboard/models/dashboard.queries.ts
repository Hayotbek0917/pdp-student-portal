import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { dashboardApi } from "../api/dashboard.api";
import { queryKeys } from "../../../shared/api/queryKeys";
import { useAuthStore } from "../../../shared/store/auth/useAuthStore";

export function useDashboardData() {
  const { i18n } = useTranslation();
  const lang = i18n.language;
  const userKey = useAuthStore((s) => s.user?.phone ?? "");

  return useQuery({
    queryKey: queryKeys.student.dashboard(lang, userKey),
    queryFn: () => dashboardApi.getDashboardData(lang),
  });
}
