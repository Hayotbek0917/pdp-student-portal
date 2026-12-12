import { create } from "zustand";

interface SidebarState {
  mobileOpen: boolean;
  desktopCollapsed: boolean;
  setMobileOpen: (v: boolean) => void;
  toggleMobile: () => void;
  toggleDesktopCollapsed: () => void;
}

export const useSidebarStore = create<SidebarState>((set) => ({
  mobileOpen: false,
  desktopCollapsed: false,
  setMobileOpen: (v) => set({ mobileOpen: v }),
  toggleMobile: () => set((s) => ({ mobileOpen: !s.mobileOpen })),
  toggleDesktopCollapsed: () =>
    set((s) => ({ desktopCollapsed: !s.desktopCollapsed })),
}));
