import { useAuthStore } from "../../shared/store/auth/useAuthStore";
import { DirectorSidebar } from "./roles/DirectorSidebar";
import { StudentSidebar } from "./roles/StudentSidebar";
import { TeacherSidebar } from "./roles/TeacherSidebar";
import { ParentSidebar } from "./roles/ParentSidebar";

export interface SidebarProps {
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  isDesktopCollapsed: boolean;
  onToggleDesktop: () => void;
}

export function Sidebar(props: SidebarProps) {
  const role = useAuthStore((s) => s.role);

  switch (role) {
    case "teacher":
      return <TeacherSidebar {...props} />;
    case "director":
      return <DirectorSidebar {...props} />;
    case "parent":
      return <ParentSidebar {...props} />;
    default:
      return <StudentSidebar {...props} />;
  }
}
