import {
  Home,
  BookOpen,
  Code2,
  FileCheck2,
  CalendarPlus,
  Coins,
  Trophy,
  Library,
  CalendarDays,
  Settings,
  ClipboardList,
  Workflow,
  Backpack,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface SidebarNavItem {
  labelKey: string;
  path: string;
  icon: LucideIcon;
}

export const SIDEBAR_NAV_ITEMS: SidebarNavItem[] = [
  { labelKey: "home", path: "/dashboard", icon: Home },
  { labelKey: "lessons", path: "/lessons", icon: BookOpen },
  { labelKey: "grades", path: "/grades", icon: FileCheck2 },
  { labelKey: "extraLessons", path: "/extra-lessons", icon: CalendarPlus },
  { labelKey: "coins", path: "/coins", icon: Coins },
  { labelKey: "rating", path: "/rating", icon: Trophy },
  { labelKey: "library", path: "/library", icon: Library },
  { labelKey: "events", path: "/events", icon: CalendarDays },
  { labelKey: "mock", path: "/mock", icon: ClipboardList },
  { labelKey: "certificate", path: "/certificate", icon: ClipboardList },
  { labelKey: "vacany", path: "/vacany", icon: Backpack },
  { labelKey: "settings", path: "/settings", icon: Settings },
];
