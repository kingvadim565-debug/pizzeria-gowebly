import { create } from "zustand";

type MenuTabState = {
  tab: string;
  setTab: (tab: string) => void;
};

/** Otwarta zakładka menu. Wspólna, bo przełączają ją też odnośniki w nagłówku. */
export const useMenuTab = create<MenuTabState>()((set) => ({
  tab: "grube",
  setTab: (tab) => set({ tab }),
}));
