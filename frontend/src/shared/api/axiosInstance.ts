// src/shared/api/axiosInstance.ts
import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { useAuthStore } from "../store/auth/useAuthStore";
import { clearAllQueries } from "../../app/providers/queryClient";

const ACCESS_KEY = "pdp_access_token";
const REFRESH_KEY = "pdp_refresh_token";

const DEV_BYPASS_AUTH = false;

export const tokenStorage = {
  getAccess: () =>
    localStorage.getItem(ACCESS_KEY) ?? (DEV_BYPASS_AUTH ? "dev-token" : null),
  getRefresh: () =>
    localStorage.getItem(REFRESH_KEY) ??
    (DEV_BYPASS_AUTH ? "dev-refresh" : null),
  setTokens: (access: string, refresh: string) => {
    localStorage.setItem(ACCESS_KEY, access);
    localStorage.setItem(REFRESH_KEY, refresh);
  },
  clear: () => {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};

export const api = axios.create({
  baseURL: "/api/v1",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = tokenStorage.getAccess();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  }
  config.headers["Accept-Language"] = localStorage.getItem("pdp_lang") || "uz";
  return config;
});

let refreshPromise: Promise<string> | null = null;

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;

    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !original.url?.includes("/auth/login") &&
      !original.url?.includes("/auth/refresh") &&
      !original.url?.includes("/auth/logout")
    ) {
      original._retry = true;
      const refresh = tokenStorage.getRefresh();
      if (
        !refresh ||
        refresh === "dev-refresh" ||
        refresh === "mock-parent-refresh-token" ||
        refresh === "mock-director-refresh-token" ||
        refresh === "mock-support-refresh-token"
      ) {
        clearAllQueries();
        tokenStorage.clear();
        useAuthStore.getState().clearAuth();
        window.location.href = "/auth";
        return Promise.reject(error);
      }

      try {
        if (!refreshPromise) {
          refreshPromise = axios
            .post("/api/v1/auth/refresh/", { refresh })
            .then((r) => {
              const { access, refresh: nextRefresh } = r.data;
              tokenStorage.setTokens(access, nextRefresh || refresh);
              return access as string;
            })
            .finally(() => {
              refreshPromise = null;
            });
        }
        const newAccess = await refreshPromise;
        original.headers.Authorization = `Bearer ${newAccess}`;
        return api(original);
      } catch (refreshError) {
        clearAllQueries();
        tokenStorage.clear();
        useAuthStore.getState().clearAuth();
        window.location.href = "/auth";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);
