"use client";

import { useState } from "react";
import { SimpleItemConfigurator } from "@/components/cart/SimpleItemConfigurator";
import { useCartStore } from "@/lib/cart/store";
import type { SimpleItemDTO } from "@/lib/menu-dto";

/**
 * Przycisk „Dodaj” dla pierogów, przystawek i napojów.
 * Napoje trafiają do koszyka od razu; dania otwierają konfigurator
 * (wariant, sztućce, ilość).
 */
export function AddSimpleItemButton({ item }: { item: SimpleItemDTO }) {
  const addLine = useCartStore((s) => s.addLine);
  const [configuring, setConfiguring] = useState(false);

  const handleClick = () => {
    if (item.kind === "napoj") {
      const variant = item.variants[0];
      if (!variant) return;
      addLine({
        kind: "napoj",
        itemId: item.id,
        variantId: variant.id,
        name: item.name,
        variantLabel: variant.label,
        unitPriceGr: variant.priceGr,
        qty: 1,
        extras: [],
        sauces: [],
        cutlery: false,
        depositGr: item.depositGr,
      });
      return;
    }
    setConfiguring(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label={`Dodaj do koszyka: ${item.name}`}
        className="rounded-full border border-pomidor px-4 py-2 text-sm font-bold text-pomidor transition-colors hover:bg-pomidor hover:text-white"
      >
        Dodaj
      </button>
      {configuring && (
        <SimpleItemConfigurator
          item={item}
          onClose={() => setConfiguring(false)}
        />
      )}
    </>
  );
}
