"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { QtyStepper } from "@/components/ui/QtyStepper";
import { useCartStore } from "@/lib/cart/store";
import { formatGr } from "@/lib/format";
import type { SimpleItemDTO } from "@/lib/menu-dto";

/** Konfigurator pierogów i przystawek: wariant, sztućce, ilość. */
export function SimpleItemConfigurator({
  item,
  onClose,
}: {
  item: SimpleItemDTO;
  onClose: () => void;
}) {
  const addLine = useCartStore((s) => s.addLine);
  const [variantId, setVariantId] = useState(item.variants[0]?.id ?? "");
  const [cutlery, setCutlery] = useState(false);
  const [qty, setQty] = useState(1);

  const variant = item.variants.find((v) => v.id === variantId);
  const totalGr = variant ? variant.priceGr * qty : 0;

  const handleAdd = () => {
    if (!variant) return;
    addLine({
      kind: item.kind,
      itemId: item.id,
      variantId: variant.id,
      name: item.name,
      variantLabel: variant.label,
      unitPriceGr: variant.priceGr,
      qty,
      extras: [],
      sauces: [],
      cutlery,
      depositGr: item.depositGr,
    });
    onClose();
  };

  return (
    <Modal
      title={item.name}
      onClose={onClose}
      footer={
        <div className="flex items-center justify-between gap-4">
          <QtyStepper value={qty} onChange={setQty} label="Ilość porcji" />
          <button
            type="button"
            onClick={handleAdd}
            disabled={!variant}
            className="flex-1 rounded-full bg-pomidor px-5 py-3 font-bold text-white transition-colors hover:bg-pomidor-hover disabled:opacity-40"
          >
            Dodaj <span className="max-sm:sr-only">do koszyka</span> ·{" "}
            {formatGr(totalGr)}
          </button>
        </div>
      }
    >
      {item.ingredients.length > 0 && (
        <p className="text-sm text-tekst-slaby">
          {item.ingredients.join(" · ")}
        </p>
      )}

      {item.variants.length > 1 && (
        <fieldset className="mt-4">
          <legend className="mb-3 text-sm font-bold tracking-wider text-tekst-slaby uppercase">
            Wariant
          </legend>
          <div className="grid grid-cols-2 gap-2">
            {item.variants.map((v) => (
              <label
                key={v.id}
                className={`flex cursor-pointer items-center justify-between gap-2 rounded-2xl border px-4 py-3 transition-colors ${
                  v.id === variantId
                    ? "border-pomidor bg-pomidor/5"
                    : "border-linia bg-karta hover:border-brzeg"
                }`}
              >
                <span>
                  <input
                    type="radio"
                    name="wariant"
                    checked={v.id === variantId}
                    onChange={() => setVariantId(v.id)}
                    className="sr-only"
                  />
                  <span className="block text-sm font-semibold">
                    {v.label || item.name}
                  </span>
                  <span className="block font-bold">{formatGr(v.priceGr)}</span>
                </span>
                {v.id === variantId && (
                  <span aria-hidden="true" className="font-bold text-pomidor">
                    ✓
                  </span>
                )}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {item.cutleryOption && (
        <label className="mt-5 flex cursor-pointer items-center gap-3 rounded-2xl border border-linia px-4 py-3">
          <input
            type="checkbox"
            checked={cutlery}
            onChange={(e) => setCutlery(e.target.checked)}
            className="size-4 accent-pomidor"
          />
          <span className="text-sm font-semibold">
            Dołącz sztućce i naczynia jednorazowe (bezpłatnie)
          </span>
        </label>
      )}
    </Modal>
  );
}
