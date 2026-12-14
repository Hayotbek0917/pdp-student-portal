import { create } from "zustand";
import { persist } from "zustand/middleware";

type LegalTab = "terms" | "privacy";

interface AuthPrivacyState {
  agreed: boolean;
  lastLegalTab: LegalTab;
  acceptLegal: (tab: LegalTab) => void;
  setLastLegalTab: (tab: LegalTab) => void;
  resetAgreement: () => void;
}

export const useAuthPrivacyStore = create<AuthPrivacyState>()(
  persist(
    (set) => ({
      agreed: false,
      lastLegalTab: "terms",
      acceptLegal: (tab) => set({ agreed: true, lastLegalTab: tab }),
      setLastLegalTab: (tab) => set({ lastLegalTab: tab }),
      resetAgreement: () => set({ agreed: false }),
    }),
    { name: "pdp-auth-flow" },
  ),
);
