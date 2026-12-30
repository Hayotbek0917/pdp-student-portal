import {
  LayoutDashboard,
  CalendarCheck,
  CalendarRange,
  MessageCircle,
  Bell,
  Settings,
} from "lucide-react";
import type { SidebarNavItem } from "./types";

export const parentSidebarConfig: SidebarNavItem[] = [
  { labelKey: "dashboard", path: "/parent/dashboard", icon: LayoutDashboard },
  { labelKey: "attedance", path: "/parent/attendance", icon: CalendarCheck },
  { labelKey: "schedule", path: "/parent/schedule", icon: CalendarRange },
  {
    labelKey: "contact-teacher",
    path: "/parent/contact-teacher",
    icon: MessageCircle,
  },
  {
    labelKey: "notifications",
    path: "/parent/notifications",
    icon: Bell,
  },
  {
    labelKey: "settings",
    path: "/parent/settings",
    icon: Settings,
  },
];
