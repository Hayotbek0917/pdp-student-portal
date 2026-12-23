import { api, tokenStorage } from "../../../shared/api/axiosInstance";
import {
  useAuthStore,
  type UserRole,
} from "../../../shared/store/auth/useAuthStore";
import type { LoginResponse, UserSessionItem } from "../types/auth.types";

const MOCK_TEACHER_PHONES = ["+998901111111", "+998902222222"];
const MOCK_DIRECTOR_PHONES = ["+998903333333"];

export const authApi = {
  login: async (phone: string, password: string): Promise<LoginResponse> => {
    if (MOCK_TEACHER_PHONES.includes(phone)) {
      await new Promise((resolve) => setTimeout(resolve, 500));

      const mockResponse = {
        access: "mock-teacher-access-token",
        refresh: "mock-teacher-refresh-token",
        role: "teacher" as UserRole,
        user: {
          full_name: "Sardorbek Alimov",
          phone,
          role: "teacher" as UserRole,
        },
      } as unknown as LoginResponse;

      tokenStorage.setTokens(mockResponse.access, mockResponse.refresh);
      useAuthStore.getState().setUserRole("teacher", {
        full_name: "Sardorbek Alimov",
        phone,
      });

      return mockResponse;
    }

    if (MOCK_DIRECTOR_PHONES.includes(phone)) {
      await new Promise((resolve) => setTimeout(resolve, 500));

      const mockResponse = {
        access: "mock-director-access-token",
        refresh: "mock-director-refresh-token",
        role: "director" as UserRole,
        user: {
          full_name: "Dilshod Karimov",
          phone,
          role: "director" as UserRole,
        },
      } as unknown as LoginResponse;

      tokenStorage.setTokens(mockResponse.access, mockResponse.refresh);
      useAuthStore.getState().setUserRole("director", {
        full_name: "Dilshod Karimov",
        phone,
      });

      return mockResponse;
    }

    const { data } = await api.post<
      LoginResponse & {
        role?: UserRole;
        user?: { role?: UserRole; full_name?: string };
      }
    >("/auth/login/", {
      phone,
      password,
    });

    tokenStorage.setTokens(data.access, data.refresh);
    const detectedRole: UserRole = data.role || data.user?.role || "student";

    useAuthStore.getState().setUserRole(detectedRole, {
      full_name: data.user?.full_name,
      phone,
    });

    return data;
  },

  logout: async () => {
    const refresh = tokenStorage.getRefresh();
    try {
      if (
        refresh &&
        refresh !== "mock-teacher-refresh-token" &&
        refresh !== "mock-director-refresh-token"
      ) {
        await api.post("/auth/logout/", { refresh });
      }
    } finally {
      tokenStorage.clear();
      useAuthStore.getState().clearAuth();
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
