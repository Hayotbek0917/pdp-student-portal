import {
  LayoutDashboard,
  Users,
  UsersRound,
  GraduationCap,
  UserCog,
  Wallet,
  Building2,
  Settings,
  type LucideIcon,
} from "lucide-react";
import type { SidebarNavItem } from "./types";

export const directorSidebarConfig: SidebarNavItem[] = [
  { labelKey: "dashboard", path: "/director/dashboard", icon: LayoutDashboard },
  { labelKey: "students", path: "/director/students", icon: Users },
  { labelKey: "groups", path: "/director/groups", icon: UsersRound },
  { labelKey: "teachers", path: "/director/teachers", icon: GraduationCap },
  { labelKey: "staff", path: "/director/staff", icon: UserCog },
  { labelKey: "finance", path: "/director/finance", icon: Wallet },
  { labelKey: "branches", path: "/director/branches", icon: Building2 },
  { labelKey: "settings", path: "/director/settings", icon: Settings },
];
