// src/widgets/sidebar/config/support.sidebar.ts
import {
  Clock,
  CalendarCheck,
  Users,
  MessageCircle,
  LayoutDashboard,
  Settings,
} from "lucide-react";
import type { SidebarNavItem } from "./types";

export const supportSidebarConfig: SidebarNavItem[] = [
  { labelKey: "dashboard", path: "/support/dashboard", icon: LayoutDashboard },
  {
    labelKey: "work-time",
    path: "/support/work-time", // ← «Ish vaqtlarim» (WorkTime.tsx)
    icon: Clock,
    badge: 3,
  },
  {
    labelKey: "bookings",
    path: "/support/reserved", // ← «Band qilinganlar» (Reserved.tsx)
    icon: CalendarCheck,
    badge: 2,
  },
  {
    labelKey: "students",
    path: "/support/students",
    icon: Users,
  },
  {
    labelKey: "chat",
    path: "/support/chat",
    icon: MessageCircle,
    badge: 3,
  },
  {
    labelKey: "settings",
    path: "/support/settings",
    icon: Settings,
    badge: 3,
  },
];
