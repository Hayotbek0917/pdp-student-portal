import { api, tokenStorage } from "../../../shared/api/axiosInstance";
import type { LoginResponse, UserSessionItem } from "../types/auth.types";

export const authApi = {
  login: async (phone: string, password: string): Promise<LoginResponse> => {
    const { data } = await api.post<LoginResponse>("/auth/login/", {
      phone,
      password,
    });
    tokenStorage.setTokens(data.access, data.refresh);
    return data;
  },

  logout: async () => {
    const refresh = tokenStorage.getRefresh();
    try {
      await api.post("/auth/logout/", { refresh });
    } finally {
      tokenStorage.clear();
    }
  },

  forgotPassword: async (phone: string) => {
    const { data } = await api.post("/auth/password/forgot/", { phone });
    return data as {
      phone: string;
      masked_phone: string;
      resend_after: number;
      expires_in: number;
    };
  },

  verifyOtp: async (phone: string, code: string) => {
    const { data } = await api.post("/auth/password/verify-otp/", {
      phone,
      code,
    });
    return data as { reset_token: string };
  },

  resetPassword: async (payload: {
    phone: string;
    reset_token: string;
    new_password: string;
    confirm_password: string;
  }) => {
    const { data } = await api.post("/auth/password/reset/", payload);
    return data;
  },

  changePassword: async (payload: {
    current_password: string;
    new_password: string;
    confirm_password: string;
  }) => {
    const { data } = await api.post("/settings/change-password/", payload);
    return data as { detail: string };
  },

  getSessions: async (): Promise<UserSessionItem[]> => {
    const { data } = await api.get<UserSessionItem[]>("/auth/sessions/");
    return data;
  },

  revokeSession: async (sessionId: string) => {
    await api.delete(`/auth/sessions/${sessionId}/`);
  },
};