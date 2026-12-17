import {
  Home,
  BookOpen,
  CalendarPlus,
  Coins,
  Trophy,
  Library,
  CalendarDays,
  Settings,
  ClipboardList,
  Backpack,
  PaperBag,
  Award,
} from "lucide-react";
import type { SidebarNavItem } from "./types";

export const studentSidebarConfig: SidebarNavItem[] = [
  { labelKey: "home", path: "/dashboard", icon: Home },
  { labelKey: "lessons", path: "/lessons", icon: BookOpen },
  { labelKey: "tasks", path: "/tasks", icon: BookOpen },
  { labelKey: "grades", path: "/grades", icon: Award },
  { labelKey: "extraLessons", path: "/lesson-book", icon: CalendarPlus },
  { labelKey: "coins", path: "/coins", icon: Coins },
  { labelKey: "rating", path: "/rating", icon: Trophy },
  { labelKey: "library", path: "/library", icon: Library },
  { labelKey: "events", path: "/events", icon: CalendarDays },
  { labelKey: "mock", path: "/mock", icon: ClipboardList },
  { labelKey: "trialexam", path: "/exam", icon: PaperBag },
  { labelKey: "vacancy", path: "/vacancy", icon: Backpack },
  { labelKey: "settings", path: "/settings", icon: Settings },
];
