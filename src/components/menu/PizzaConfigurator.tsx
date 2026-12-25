"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Modal } from "@/components/ui/Modal";
import { QtyStepper } from "@/components/ui/QtyStepper";
import {
  BASE_SAUCES,
  DEFAULT_BASE_SAUCE,
  SAUCE_PROMO_INFO,
  type BaseSauce,
} from "@/lib/constants";
import { useCartStore } from "@/lib/cart/store";
import { formatGr } from "@/lib/format";
import type { ExtraDTO, PizzaDTO, SauceDTO } from "@/lib/menu-dto";
import { roundPhoto } from "@/lib/pizza-photo";

export function PizzaConfigurator({
  pizza,
  initialVariantId,
  extras,
  sauces,
  onClose,
}: {
  pizza: PizzaDTO;
  /** rozmiar wybrany już na talerzu; bez niego zaczynamy od najmniejszego */
  initialVariantId?: string;
  extras: ExtraDTO[];
  sauces: SauceDTO[];
  onClose: () => void;
}) {
  const addLine = useCartStore((s) => s.addLine);

  const reduceMotion = useReducedMotion();

  const [variantId, setVariantId] = useState(
    initialVariantId ?? pizza.variants[0]?.id ?? "",
  );
  const [baseSauce, setBaseSauce] = useState<BaseSauce>(DEFAULT_BASE_SAUCE);
  const [extraIds, setExtraIds] = useState<Set<string>>(new Set());
  const [sauceQty, setSauceQty] = useState<Record<string, number>>({});
  const [cutlery, setCutlery] = useState(false);
  const [qty, setQty] = useState(1);

  const variant = pizza.variants.find((v) => v.id === variantId);
  const sizeId = variant?.sizeId ?? null;

  // Zdjęcie rośnie razem z wybranym rozmiarem, w skali do największej pizzy
  const photo = roundPhoto(pizza.imagePath);
  const largest = Math.max(...pizza.variants.map((v) => v.cm ?? 0));
  const scale = variant?.cm && largest ? variant.cm / largest : 1;

  const availableExtraPrice = (extra: ExtraDTO): number | null =>
    sizeId !== null && sizeId in extra.pricesBySize
      ? extra.pricesBySize[sizeId]
      : null;

  const totals = useMemo(() => {
    if (!variant) return { totalGr: 0 };
    let extrasGr = 0;
    for (const extra of extras) {
      if (!extraIds.has(extra.id)) continue;
      const price = availableExtraPrice(extra);
      if (price !== null) extrasGr += price;
    }
    let saucesGr = 0;
    for (const sauce of sauces) {
      saucesGr += (sauceQty[sauce.id] ?? 0) * sauce.priceGr;
    }
    return { totalGr: (variant.priceGr + extrasGr) * qty + saucesGr };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant, extraIds, sauceQty, qty, extras, sauces, sizeId]);

  const selectVariant = (id: string) => {
    setVariantId(id);
    // odznacz dodatki niedostępne w nowym rozmiarze
    const next = pizza.variants.find((v) => v.id === id);
    const nextSize = next?.sizeId ?? null;
    setExtraIds((prev) => {
      const updated = new Set(prev);
      for (const extra of extras) {
        if (
          updated.has(extra.id) &&
          (nextSize === null || !(nextSize in extra.pricesBySize))
        ) {
          updated.delete(extra.id);
        }
      }
      return updated;
    });
  };

  const toggleExtra = (id: string) => {
    setExtraIds((prev) => {
      const updated = new Set(prev);
      if (updated.has(id)) updated.delete(id);
      else updated.add(id);
      return updated;
    });
  };

  const handleAdd = () => {
    if (!variant) return;
    addLine({
      kind: "pizza",
      itemId: pizza.id,
      variantId: variant.id,
      name: pizza.no ? `${pizza.no}. ${pizza.name}` : pizza.name,
      variantLabel: variant.label,
      unitPriceGr: variant.priceGr,
      qty,
      baseSauce,
      extras: extras
        .filter((e) => extraIds.has(e.id) && availableExtraPrice(e) !== null)
        .map((e) => ({
          id: e.id,
          label: e.label,
          priceGr: availableExtraPrice(e) as number,
        })),
      sauces: sauces
        .filter((s) => (sauceQty[s.id] ?? 0) > 0)
        .map((s) => ({
          id: s.id,
          label: `Sos ${s.name}`,
          priceGr: s.priceGr,
          qty: sauceQty[s.id],
        })),
      cutlery,
      depositGr: 0,
      imagePath: pizza.imagePath ?? undefined,
    });
    onClose();
  };

  const groupClass = "mt-6 first:mt-0";
  const legendClass =
    "mb-3 text-sm font-bold uppercase tracking-wider text-tekst-slaby";

  return (
    <Modal
      title={pizza.no ? `${pizza.no}. ${pizza.name}` : pizza.name}
      onClose={onClose}
      footer={
        <div className="flex items-center justify-between gap-4">
          <QtyStepper value={qty} onChange={setQty} label="Ilość pizz" />
          <button
            type="button"
            onClick={handleAdd}
            disabled={!variant}
            className="flex-1 rounded-full bg-pomidor px-5 py-3 font-bold text-white transition-colors hover:bg-pomidor-hover disabled:opacity-40"
          >
            Dodaj <span className="max-sm:sr-only">do koszyka</span> ·{" "}
            {formatGr(totals.totalGr)}
          </button>
        </div>
      }
    >
      {photo && (
        <div
          aria-hidden="true"
          className="relative mx-auto mb-5 size-44 rounded-full border border-dashed border-brzeg"
        >
          <motion.div
            className="absolute inset-1 overflow-hidden rounded-full"
            initial={false}
            animate={{ scale }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 260, damping: 20 }
            }
          >
            <Image
              src={photo}
              alt=""
              width={352}
              height={352}
              sizes="176px"
              className="size-full object-cover"
            />
          </motion.div>
        </div>
      )}

      <fieldset className={groupClass}>
        <legend className={legendClass}>Rozmiar</legend>
        <div className="grid grid-cols-2 gap-2">
          {pizza.variants.map((v) => (
            <label
              key={v.id}
              className={`flex cursor-pointer items-center justify-between gap-2 rounded-2xl border px-4 py-3 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-pomidor ${
                v.id === variantId
                  ? "border-pomidor bg-pomidor/5"
                  : "border-linia bg-karta hover:border-brzeg"
              }`}
            >
              <span>
                <input
                  type="radio"
                  name="rozmiar"
                  checked={v.id === variantId}
                  onChange={() => selectVariant(v.id)}
                  className="sr-only"
                />
                <span className="block text-sm font-semibold">{v.label}</span>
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

      <fieldset className={groupClass}>
        <legend className={legendClass}>Sos na spód (w cenie)</legend>
        <div className="flex flex-wrap gap-2">
          {BASE_SAUCES.map((sauce) => (
            <label
              key={sauce}
              className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-sm font-semibold transition-colors has-focus-visible:outline-2 has-focus-visible:outline-pomidor ${
                baseSauce === sauce
                  ? "border-bazylia bg-bazylia/10 text-bazylia"
                  : "border-linia hover:border-brzeg"
              }`}
            >
              <input
                type="radio"
                name="sos-spod"
                checked={baseSauce === sauce}
                onChange={() => setBaseSauce(sauce)}
                className="sr-only"
              />
              {sauce}
              {sauce === DEFAULT_BASE_SAUCE && " (domyślny)"}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className={groupClass}>
        <legend className={legendClass}>Płatne dodatki</legend>
        <div className="space-y-2">
          {extras.map((extra) => {
            const price = availableExtraPrice(extra);
            const disabled = price === null;
            return (
              <label
                key={extra.id}
                className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 transition-colors ${
                  disabled
                    ? "cursor-not-allowed border-linia/60 opacity-50"
                    : extraIds.has(extra.id)
                      ? "cursor-pointer border-pomidor bg-pomidor/5"
                      : "cursor-pointer border-linia hover:border-brzeg"
                }`}
              >
                <span className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={extraIds.has(extra.id)}
                    disabled={disabled}
                    onChange={() => toggleExtra(extra.id)}
                    className="size-4 accent-pomidor"
                  />
                  <span className="font-semibold">
                    {extra.label}
                    {extra.kind === "SER_W_BRZEGU" && disabled && (
                      <span className="block text-xs font-normal text-tekst-slaby">
                        dostępny tylko dla 35 i 44 cm
                      </span>
                    )}
                  </span>
                </span>
                <span className="font-bold">
                  {price !== null ? `+ ${formatGr(price)}` : "—"}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset className={groupClass}>
        <legend className={legendClass}>
          Sosy dodatkowe · {formatGr(sauces[0]?.priceGr ?? 500)}/szt.
        </legend>
        <p className="mb-3 rounded-xl bg-ser/20 px-3 py-2 text-xs font-semibold">
          {SAUCE_PROMO_INFO}
        </p>
        <div className="space-y-1.5">
          {sauces.map((sauce) => (
            <div
              key={sauce.id}
              className="flex items-center justify-between gap-3 px-1 py-0.5"
            >
              <span className="text-sm font-semibold">{sauce.name}</span>
              <QtyStepper
                value={sauceQty[sauce.id] ?? 0}
                min={0}
                max={9}
                onChange={(value) =>
                  setSauceQty((prev) => ({ ...prev, [sauce.id]: value }))
                }
                label={`Sos ${sauce.name}`}
              />
            </div>
          ))}
        </div>
      </fieldset>

      <label className="mt-6 flex cursor-pointer items-center gap-3 rounded-2xl border border-linia px-4 py-3">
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
    </Modal>
  );
}
