// src/shared/store/auth/useAuthStore.ts
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type UserRole =
  | "student"
  | "teacher"
  | "director"
  | "parent"
  | "support";

export interface AuthUser {
  full_name?: string;
  phone?: string;
}

interface AuthState {
  role: UserRole | null;
  user: AuthUser | null;
  setUserRole: (role: UserRole, user?: AuthUser) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      role: "parent",
      user: { full_name: "Parent User", phone: "+998901224222" },
      setUserRole: (role, user = undefined) => set({ role, user }),
      clearAuth: () => set({ role: null, user: null }),
    }),
    {
      name: "pdp-user-role",
    },
  ),
);
