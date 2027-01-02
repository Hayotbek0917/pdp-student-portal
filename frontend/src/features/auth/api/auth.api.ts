// src/features/auth/api/auth.api.ts
import { api, tokenStorage } from "../../../shared/api/axiosInstance";
import { queryClient } from "../../../app/providers/queryClient";
import {
  useAuthStore,
  type UserRole,
} from "../../../shared/store/auth/useAuthStore";
import type { LoginResponse, UserSessionItem } from "../types/auth.types";

const MOCK_DIRECTOR_PHONES = ["+998903333333"];
const MOCK_PARENT_CREDENTIALS: Record<string, string> = {
  "9012242222": "neverforgotten",
  "998901224222": "neverforgotten",
};
const MOCK_SUPPORT_CREDENTIALS: Record<string, string> = {
  "907777777": "asilyatasamaya",
  "998907777777": "asilyatasamaya",
};
export function normalizePortalRole(rawRole?: string): UserRole {
  if (
    rawRole === "teacher" ||
    rawRole === "main_teacher" ||
    rawRole === "support_teacher"
  ) {
    return "teacher";
  }
  if (rawRole === "director" || rawRole === "admin") {
    return "director";
  }
  if (rawRole === "parent") {
    return "parent";
  }
  if (rawRole === "support") {
    return "support";
  }
  return "student";
}

export const authApi = {
  login: async (phone: string, password: string): Promise<LoginResponse> => {
    const digits = phone.replace(/\D/g, "");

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

      queryClient.clear();
      tokenStorage.setTokens(mockResponse.access, mockResponse.refresh);
      useAuthStore.getState().setUserRole("director", {
        full_name: "Dilshod Karimov",
        phone,
      });

      return mockResponse;
    }

    if (MOCK_PARENT_CREDENTIALS[digits] === password) {
      await new Promise((resolve) => setTimeout(resolve, 500));

      const mockResponse = {
        access: "mock-parent-access-token",
        refresh: "mock-parent-refresh-token",
        role: "parent" as UserRole,
        user: {
          full_name: "Parent User",
          phone,
          role: "parent" as UserRole,
        },
      } as unknown as LoginResponse;

      queryClient.clear();
      tokenStorage.setTokens(mockResponse.access, mockResponse.refresh);
      useAuthStore.getState().setUserRole("parent", {
        full_name: "Parent User",
        phone,
      });

      return mockResponse;
    }

    if (MOCK_SUPPORT_CREDENTIALS[digits] === password) {
      await new Promise((resolve) => setTimeout(resolve, 500));

      const mockResponse = {
        access: "mock-support-access-token",
        refresh: "mock-support-refresh-token",
        role: "support" as UserRole,
        user: {
          full_name: "Support Teacher",
          phone,
          role: "support" as UserRole,
        },
      } as unknown as LoginResponse;

      queryClient.clear();
      tokenStorage.setTokens(mockResponse.access, mockResponse.refresh);
      useAuthStore.getState().setUserRole("support", {
        full_name: "Support Teacher",
        phone,
      });

      return mockResponse;
    }

    const { data } = await api.post<
      LoginResponse & {
        role?: string;
        user?: {
          id?: string;
          role?: string;
          full_name?: string;
          phone?: string;
        };
      }
    >("/auth/login/", {
      phone,
      password,
    });

    queryClient.clear();
    tokenStorage.setTokens(data.access, data.refresh);
    const detectedRole = normalizePortalRole(data.role || data.user?.role);

    useAuthStore.getState().setUserRole(detectedRole, {
      full_name: data.user?.full_name,
      phone: data.user?.phone || phone,
    });

    return data;
  },

  me: async () => {
    const { data } = await api.get<{
      id: string;
      phone: string;
      full_name: string;
      role: string;
    }>("/auth/me/");
    return {
      ...data,
      portalRole: normalizePortalRole(data.role),
    };
  },

  logout: async () => {
    const refresh = tokenStorage.getRefresh();
    try {
      if (
        refresh &&
        refresh !== "mock-director-refresh-token" &&
        refresh !== "mock-parent-refresh-token" &&
        refresh !== "mock-support-refresh-token" &&
        refresh !== "dev-refresh"
      ) {
        await api.post("/auth/logout/", { refresh });
      }
    } catch {
      // Ensure local session always clears even if backend is unreachable.
    } finally {
      queryClient.clear();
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
