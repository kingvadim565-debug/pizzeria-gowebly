"use client";

import type { SimpleItemDTO } from "@/lib/menu-dto";

/**
 * Przycisk „Dodaj” dla pierogów, przystawek i napojów.
 * Konfigurator (wariant, sztućce, ilość) podłączany w etapie koszyka.
 */
export function AddSimpleItemButton({ item }: { item: SimpleItemDTO }) {
  const handleClick = () => {
    // TODO(etap 4): otwórz konfigurator / dodaj do koszyka
    void item;
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`Dodaj do koszyka: ${item.name}`}
      className="rounded-full border border-pomidor px-4 py-2 text-sm font-bold text-pomidor transition-colors hover:bg-pomidor hover:text-white"
    >
      Dodaj
    </button>
  );
}
