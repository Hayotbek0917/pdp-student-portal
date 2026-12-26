import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi } from "../api/auth.api";
import { queryKeys } from "../../../shared/api/queryKeys";
import { useAuthStore } from "../../../shared/store/auth/useAuthStore";

export const useSessionsQuery = (enabled = true) => {
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useQuery({
    queryKey: queryKeys.auth.sessions(userKey),
    queryFn: () => authApi.getSessions(),
    enabled,
  });
};

export const useRevokeSessionMutation = () => {
  const qc = useQueryClient();
  const userKey = useAuthStore((s) => s.user?.phone ?? "");
  return useMutation({
    mutationFn: (sessionId: string) => authApi.revokeSession(sessionId),
    onSuccess: (_data, sessionId) => {
      qc.setQueryData(
        queryKeys.auth.sessions(userKey),
        (prev: Awaited<ReturnType<typeof authApi.getSessions>> | undefined) =>
          prev ? prev.filter((s) => s.id !== sessionId) : prev,
      );
    },
  });
};

export const useChangePasswordMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      current_password: string;
      new_password: string;
      confirm_password: string;
    }) => authApi.changePassword(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.auth.all });
    },
  });
};

export const useLoginMutation = () =>
  useMutation({
    mutationFn: ({ phone, password }: { phone: string; password: string }) =>
      authApi.login(phone, password),
  });

export const useLogoutMutation = () =>
  useMutation({
    mutationFn: () => authApi.logout(),
  });
