"use client";

import { useState } from "react";
import { SimpleItemConfigurator } from "@/components/cart/SimpleItemConfigurator";
import { PlusIcon } from "@/components/ui/PlusIcon";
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
        className="grid size-11 shrink-0 place-items-center rounded-full bg-pomidor text-white transition-[background-color,transform] duration-200 hover:bg-pomidor-hover active:scale-95"
      >
        <PlusIcon />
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
