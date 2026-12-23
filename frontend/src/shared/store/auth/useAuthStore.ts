import { create } from "zustand";
import { persist } from "zustand/middleware";

export type UserRole = "student" | "teacher" | "director";

interface AuthState {
  role: UserRole | null;
  user: { full_name?: string; phone?: string } | null;
  setUserRole: (
    role: UserRole,
    user?: { full_name?: string; phone?: string },
  ) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      role: null,
      user: null,
      setUserRole: (role, user = undefined) => set({ role, user }),
      clearAuth: () => set({ role: null, user: null }),
    }),
    {
      name: "pdp-user-role",
    },
  ),
);
