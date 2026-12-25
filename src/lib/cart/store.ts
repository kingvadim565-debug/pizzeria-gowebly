import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type CartExtra = {
  id: string;
  label: string;
  priceGr: number;
};

export type CartSauce = {
  id: string;
  label: string;
  priceGr: number;
  qty: number;
};

export type CartLineKind = "pizza" | "danie" | "napoj";

export type CartLine = {
  lineId: string;
  kind: CartLineKind;
  itemId: string;
  variantId: string;
  name: string;
  /** np. „Średnia 30 cm”, „6 szt.” — pusty dla pozycji jednowariantowych */
  variantLabel: string;
  /** cena jednostkowa wariantu — tylko podgląd; wiążąca wycena na serwerze */
  unitPriceGr: number;
  qty: number;
  /** sos na spód (pizza) — bez dopłaty */
  baseSauce?: string;
  extras: CartExtra[];
  sauces: CartSauce[];
  cutlery: boolean;
  /** kaucja zwrotna za sztukę (napoje) — osobna linia w podsumowaniu */
  depositGr: number;
  imagePath?: string;
};

export type NewCartLine = Omit<CartLine, "lineId">;

type CartState = {
  lines: CartLine[];
  isOpen: boolean;
  open: () => void;
  close: () => void;
  addLine: (line: NewCartLine) => void;
  removeLine: (lineId: string) => void;
  setQty: (lineId: string, qty: number) => void;
  clear: () => void;
};

/** Suma pozycji za linię (bez kaucji). */
export function lineTotalGr(line: CartLine): number {
  const extrasGr = line.extras.reduce((sum, e) => sum + e.priceGr, 0);
  const saucesGr = line.sauces.reduce((sum, s) => sum + s.priceGr * s.qty, 0);
  return (line.unitPriceGr + extrasGr) * line.qty + saucesGr;
}

/** Suma kaucji zwrotnych za linię. */
export function lineDepositGr(line: CartLine): number {
  return line.depositGr * line.qty;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      isOpen: false,
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
      addLine: (line) =>
        set((state) => ({
          lines: [...state.lines, { ...line, lineId: crypto.randomUUID() }],
          isOpen: true,
        })),
      removeLine: (lineId) =>
        set((state) => ({
          lines: state.lines.filter((l) => l.lineId !== lineId),
        })),
      setQty: (lineId, qty) =>
        set((state) => ({
          lines: state.lines.map((l) =>
            l.lineId === lineId ? { ...l, qty: Math.max(1, Math.min(99, qty)) } : l,
          ),
        })),
      clear: () => set({ lines: [] }),
    }),
    {
      name: "barney-koszyk",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ lines: state.lines }),
    },
  ),
);

/** Suma do zapłaty razem z kaucją za opakowania. */
export function useCartTotalGr(): number {
  return useCartStore((state) =>
    state.lines.reduce(
      (sum, line) => sum + lineTotalGr(line) + lineDepositGr(line),
      0,
    ),
  );
}

export function useCartCount(): number {
  return useCartStore((state) =>
    state.lines.reduce((sum, line) => sum + line.qty, 0),
  );
}
