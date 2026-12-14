import {
  Home,
  BookOpen,
  FileCheck2,
  CalendarPlus,
  Coins,
  Trophy,
  Library,
  CalendarDays,
  Settings,
  ClipboardList,
  Backpack,
  PaperBag,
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
  { labelKey: "tasks", path: "/tasks", icon: BookOpen },
  { labelKey: "grades", path: "/grades", icon: FileCheck2 },
  { labelKey: "extraLessons", path: "/lesson-bron", icon: CalendarPlus },
  { labelKey: "coins", path: "/coins", icon: Coins },
  { labelKey: "rating", path: "/rating", icon: Trophy },
  { labelKey: "library", path: "/library", icon: Library },
  { labelKey: "events", path: "/events", icon: CalendarDays },
  { labelKey: "mock", path: "/mock", icon: ClipboardList },
  { labelKey: "trialexam", path: "/trialexam", icon: PaperBag },
  { labelKey: "vacany", path: "/vacany", icon: Backpack },
  { labelKey: "settings", path: "/settings", icon: Settings },
];
