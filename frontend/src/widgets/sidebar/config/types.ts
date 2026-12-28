import type { LucideIcon } from "lucide-react";

export interface SidebarNavItem {
  labelKey: string;
  path: string;
  icon: LucideIcon;
  badge?: string | number;
}

export type SidebarRole =
  | "student"
  | "teacher"
  | "admin"
  | "director"
  | "support";
