import {
  Home,
  Users,
  BookOpen,
  CalendarClock,
  CheckSquare,
  UserCheck,
  Coins,
  FileText,
  Settings,
  MessagesSquare,
} from "lucide-react";
import type { SidebarNavItem } from "./types";

export const teacherSidebarConfig: SidebarNavItem[] = [
  { labelKey: "teacher.home", path: "/teacher/dashboard", icon: Home },
  {
    labelKey: "teacher.groups",
    path: "/teacher/groups",
    icon: Users,
    badge: 3,
  },
  { labelKey: "teacher.lessons", path: "/teacher/lessons", icon: BookOpen },
  {
    labelKey: "teacher.schedule",
    path: "/teacher/schedule",
    icon: CalendarClock,
  },
  {
    labelKey: "teacher.tasks",
    path: "/teacher/tasks",
    icon: CheckSquare,
    badge: 4,
  },
  {
    labelKey: "teacher.attendance",
    path: "/teacher/attendance",
    icon: UserCheck,
  },
  {
    labelKey: "teacher.coins",
    path: "/teacher/coins",
    icon: Coins,
  },
  {
    labelKey: "teacher.mockExams",
    path: "/teacher/mock-exams",
    icon: FileText,
  },
  {
    labelKey: "teacher.chat",
    path: "/teacher/notifications",
    icon: MessagesSquare,
    badge: 3,
  },
  { labelKey: "teacher.settings", path: "/teacher/settings", icon: Settings },
];
