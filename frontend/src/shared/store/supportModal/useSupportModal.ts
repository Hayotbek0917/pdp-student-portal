import { create } from "zustand";

interface SupportStore {
  isSupportOpen: boolean;
  openSupport: () => void;
  closeSupport: () => void;
}

export const useSupportStore = create<SupportStore>((set) => ({
  isSupportOpen: false,
  openSupport: () => set({ isSupportOpen: true }),
  closeSupport: () => set({ isSupportOpen: false }),
}));
