import { DEFAULT_BASE_SAUCE, DRINK_DEPOSIT_GR } from "@/lib/constants";
import { prisma } from "@/lib/db";
import type { OrderLineInput } from "@/lib/validation/order";

/** Błąd wyceny — komunikat bezpieczny do pokazania klientowi. */
export class PricingError extends Error {}

export type PricedExtra = {
  label: string;
  priceGr: number;
  qty: number;
};

export type PricedLine = {
  kind: "pizza" | "danie" | "napoj";
  name: string;
  variantLabel: string | null;
  baseSauce: string | null;
  cutlery: boolean;
  unitPriceGr: number;
  qty: number;
  /** kaucja za sztukę */
  depositGr: number;
  lineTotalGr: number;
  extras: PricedExtra[];
};

export type PricedOrder = {
  lines: PricedLine[];
  itemsGr: number;
  depositGr: number;
  totalGr: number;
};

/**
 * Jedyne źródło prawdy o cenach: wycena wyłącznie na podstawie danych
 * z bazy. Ceny przysłane z klienta są ignorowane.
 */
export async function priceOrder(lines: OrderLineInput[]): Promise<PricedOrder> {
  const variantIds = [...new Set(lines.map((l) => l.variantId))];
  const extraIds = [...new Set(lines.flatMap((l) => l.extraIds))];
  const sauceIds = [
    ...new Set(lines.flatMap((l) => l.sauces.map((s) => s.sauceId))),
  ];

  const [variants, extras, sauces] = await Promise.all([
    prisma.itemVariant.findMany({
      where: { id: { in: variantIds } },
      include: { size: true, item: { include: { category: true } } },
    }),
    prisma.extra.findMany({
      where: { id: { in: extraIds } },
      include: { prices: true },
    }),
    prisma.sauce.findMany({
      where: { id: { in: sauceIds }, available: true },
    }),
  ]);

  const variantById = new Map(variants.map((v) => [v.id, v]));
  const extraById = new Map(extras.map((e) => [e.id, e]));
  const sauceById = new Map(sauces.map((s) => [s.id, s]));

  const priced = lines.map((line): PricedLine => {
    const variant = variantById.get(line.variantId);
    if (!variant || !variant.item.available) {
      throw new PricingError(
        "Jedna z pozycji koszyka jest już niedostępna. Odśwież stronę i spróbuj ponownie.",
      );
    }

    const type = variant.item.category.type;
    const isPizza = type === "PIZZA";
    const isDrink = type === "NAPOJ";

    if (!isPizza && (line.extraIds.length > 0 || line.sauces.length > 0)) {
      throw new PricingError("Dodatki i sosy można zamówić tylko do pizzy.");
    }

    const pricedExtras: PricedExtra[] = [];
    let extrasGr = 0;

    if (isPizza) {
      const seen = new Set<string>();
      for (const extraId of line.extraIds) {
        if (seen.has(extraId)) continue;
        seen.add(extraId);
        const extra = extraById.get(extraId);
        if (!extra) throw new PricingError("Nieznany dodatek do pizzy.");
        const price = extra.prices.find((p) => p.sizeId === variant.sizeId);
        if (!price) {
          throw new PricingError(
            `Dodatek „${extra.label}” nie jest dostępny w tym rozmiarze.`,
          );
        }
        extrasGr += price.priceGr;
        pricedExtras.push({
          label: extra.label,
          priceGr: price.priceGr,
          qty: line.qty,
        });
      }
    }

    let saucesGr = 0;
    for (const chosen of line.sauces) {
      const sauce = sauceById.get(chosen.sauceId);
      if (!sauce) throw new PricingError("Wybrany sos jest niedostępny.");
      saucesGr += sauce.priceGr * chosen.qty;
      pricedExtras.push({
        label: `Sos ${sauce.name}`,
        priceGr: sauce.priceGr,
        qty: chosen.qty,
      });
    }

    const depositGr = isDrink ? DRINK_DEPOSIT_GR : 0;
    const lineTotalGr = (variant.priceGr + extrasGr) * line.qty + saucesGr;

    return {
      kind: isPizza ? "pizza" : isDrink ? "napoj" : "danie",
      name: variant.item.name,
      variantLabel: variant.size
        ? `${variant.size.label} ${variant.size.cm} cm`
        : variant.label,
      baseSauce: isPizza ? (line.baseSauce ?? DEFAULT_BASE_SAUCE) : null,
      cutlery: isDrink ? false : line.cutlery,
      unitPriceGr: variant.priceGr,
      qty: line.qty,
      depositGr,
      lineTotalGr,
      extras: pricedExtras,
    };
  });

  const itemsGr = priced.reduce((sum, l) => sum + l.lineTotalGr, 0);
  const depositGr = priced.reduce((sum, l) => sum + l.depositGr * l.qty, 0);

  return { lines: priced, itemsGr, depositGr, totalGr: itemsGr + depositGr };
}
