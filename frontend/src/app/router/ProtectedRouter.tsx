// src/app/router/ProtectedRouter.tsx
import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import i18n from "i18next";
import { tokenStorage } from "../../shared/api/axiosInstance";
import {
  useAuthStore,
  type UserRole,
} from "../../shared/store/auth/useAuthStore";
import {
  loadRoleNamespaces,
  normalizeLang,
} from "../../shared/config/i18n/i18n";

interface ProtectedRouteProps {
  allowedRole: UserRole;
}

const HOME_BY_ROLE: Record<UserRole, string> = {
  student: "/dashboard",
  teacher: "/teacher/dashboard",
  director: "/director/dashboard",
  parent: "/parent/dashboard",
  support: "/support/dashboard",
};

const ROLE_NAMESPACE_ROLES: UserRole[] = [
  "student",
  "teacher",
  "director",
  "parent",
  "support",
];

const SKIP_I18N_GUARD = true;

export function ProtectedRoute({ allowedRole }: ProtectedRouteProps) {
  const accessToken = tokenStorage.getAccess();
  const role = useAuthStore((state) => state.role);
  const [loadedRole, setLoadedRole] = useState<UserRole | null>(null);

  const needsNamespaces =
    !SKIP_I18N_GUARD && !!role && ROLE_NAMESPACE_ROLES.includes(role);

  useEffect(() => {
    if (!needsNamespaces || !role) return;
    let cancelled = false;
    loadRoleNamespaces(
      normalizeLang(i18n.language ?? "en"),
      role as Parameters<typeof loadRoleNamespaces>[1],
    )
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setLoadedRole(role);
      });
    return () => {
      cancelled = true;
    };
  }, [needsNamespaces, role]);

  const i18nReady = !needsNamespaces || loadedRole === role;

  useEffect(() => {
    const handler = async (lng: string) => {
      if (role && ROLE_NAMESPACE_ROLES.includes(role)) {
        await loadRoleNamespaces(
          normalizeLang(lng),
          role as Parameters<typeof loadRoleNamespaces>[1],
        ).catch(() => undefined);
      }
    };
    i18n.on("languageChanged", handler);
    return () => {
      i18n.off("languageChanged", handler);
    };
  }, [role]);

  if (!accessToken || !role) return <Navigate to="/auth" replace />;

  if (role !== allowedRole) {
    return <Navigate to={HOME_BY_ROLE[role]} replace />;
  }

  if (!i18nReady) {
    return (
      <div className="flex h-[60vh] w-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--border)] border-t-[#00b533]" />
      </div>
    );
  }

  return <Outlet />;
}
