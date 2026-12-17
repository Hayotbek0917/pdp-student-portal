import { Navigate, Outlet } from "react-router-dom";
import { tokenStorage } from "../../shared/api/axiosInstance";
import {
  useAuthStore,
  type UserRole,
} from "../../shared/store/auth/useAuthStore";

interface ProtectedRouteProps {
  allowedRole: UserRole;
}

export function ProtectedRoute({ allowedRole }: ProtectedRouteProps) {
  const accessToken = tokenStorage.getAccess();
  const role = useAuthStore((state) => state.role);

  if (!accessToken || !role) {
    return <Navigate to="/auth" replace />;
  }

  if (role !== allowedRole) {
    return (
      <Navigate
        to={role === "teacher" ? "/teacher/dashboard" : "/dashboard"}
        replace
      />
    );
  }

  return <Outlet />;
}
