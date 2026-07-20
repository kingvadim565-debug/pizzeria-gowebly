import { prisma } from "@/lib/db";

/** Bezpieczny parser kolumny `ingredients` (JSON: string[]). */
export function parseIngredients(json: string): string[] {
  try {
    const value = JSON.parse(json);
    return Array.isArray(value)
      ? value.filter((x): x is string => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}

/** Pełne menu dla strony głównej — tylko dostępne pozycje. */
export async function getMenu() {
  const [categories, extras, sauces, sizes] = await Promise.all([
    prisma.menuCategory.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        items: {
          where: { available: true },
          orderBy: { sortOrder: "asc" },
          include: {
            variants: {
              orderBy: { sortOrder: "asc" },
              include: { size: true },
            },
          },
        },
      },
    }),
    prisma.extra.findMany({
      orderBy: { sortOrder: "asc" },
      include: { prices: { include: { size: true } } },
    }),
    prisma.sauce.findMany({
      where: { available: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.size.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return { categories, extras, sauces, sizes };
}

export type MenuPayload = Awaited<ReturnType<typeof getMenu>>;
export type MenuCategoryWithItems = MenuPayload["categories"][number];
export type MenuItemWithVariants = MenuCategoryWithItems["items"][number];
export type ExtraWithPrices = MenuPayload["extras"][number];
