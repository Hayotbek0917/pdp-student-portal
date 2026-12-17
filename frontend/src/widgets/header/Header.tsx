import { useAuthStore } from "../../shared/store/auth/useAuthStore";
import { StudentHeader } from "./roles/StudentHeader";
import { TeacherHeader } from "./roles/TeacherHeader";

export interface HeaderProps {
  onOpenMobileMenu: () => void;
  isMobileOpen: boolean;
}

export function Header({ onOpenMobileMenu, isMobileOpen }: HeaderProps) {
  const role = useAuthStore((s) => s.role);

  switch (role) {
    case "teacher":
      return (
        <TeacherHeader
          onOpenMobileMenu={onOpenMobileMenu}
          isMobileOpen={isMobileOpen}
        />
      );
    // case "admin":
    //   return <AdminHeader ... />;
    // case "director":
    //   return <DirectorHeader ... />;
    default:
      return (
        <StudentHeader
          onOpenMobileMenu={onOpenMobileMenu}
          isMobileOpen={isMobileOpen}
        />
      );
  }
}
