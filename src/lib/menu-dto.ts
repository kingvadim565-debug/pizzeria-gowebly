import { DRINK_DEPOSIT_GR } from "@/lib/constants";
import {
  parseIngredients,
  type MenuCategoryWithItems,
  type MenuItemWithVariants,
} from "@/lib/menu";

/** Wariant pozycji w formie gotowej do serializacji dla komponentów klienckich. */
export type VariantDTO = {
  id: string;
  sizeId: string | null;
  /** np. „Średnia · 30 cm” lub „6 szt.”; pusty dla pozycji jednowariantowych */
  label: string;
  priceGr: number;
};

export type PizzaDTO = {
  id: string;
  no: string | null;
  name: string;
  ingredients: string[];
  note: string | null;
  badge: string | null;
  seasonal: boolean;
  imagePath: string | null;
  imageAlt: string | null;
  variants: VariantDTO[];
};

export type SimpleItemDTO = {
  id: string;
  kind: "danie" | "napoj";
  name: string;
  ingredients: string[];
  note: string | null;
  badge: string | null;
  variants: VariantDTO[];
  /** czy pokazać checkbox „sztućce i naczynia jednorazowe” */
  cutleryOption: boolean;
  /** kaucja zwrotna za sztukę (napoje) */
  depositGr: number;
};

function variantLabel(v: MenuItemWithVariants["variants"][number]): string {
  if (v.size) return `${v.size.label} · ${v.size.cm} cm`;
  return v.label ?? "";
}

export function toPizzaDTO(item: MenuItemWithVariants): PizzaDTO {
  return {
    id: item.id,
    no: item.no,
    name: item.name,
    ingredients: parseIngredients(item.ingredients),
    note: item.note,
    badge: item.badge,
    seasonal: item.seasonal,
    imagePath: item.imagePath,
    imageAlt: item.imageAlt,
    variants: item.variants.map((v) => ({
      id: v.id,
      sizeId: v.sizeId,
      label: variantLabel(v),
      priceGr: v.priceGr,
    })),
  };
}

export function toSimpleItemDTO(
  item: MenuItemWithVariants,
  category: MenuCategoryWithItems,
): SimpleItemDTO {
  const isDrink = category.type === "NAPOJ";
  return {
    id: item.id,
    kind: isDrink ? "napoj" : "danie",
    name: item.name,
    ingredients: parseIngredients(item.ingredients),
    note: item.note,
    badge: item.badge,
    variants: item.variants.map((v) => ({
      id: v.id,
      sizeId: v.sizeId,
      label: variantLabel(v),
      priceGr: v.priceGr,
    })),
    cutleryOption: !isDrink,
    depositGr: isDrink ? DRINK_DEPOSIT_GR : 0,
  };
}
