"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/db";
import {
  checkbox,
  menuItemSchema,
  parsePriceToGr,
  sauceSchema,
} from "@/lib/validation/admin";

function refreshMenuPaths() {
  revalidatePath("/");
  revalidatePath("/admin/menu");
}

export async function toggleItemAvailable(itemId: string): Promise<void> {
  await requireAdmin();
  const item = await prisma.menuItem.findUnique({ where: { id: itemId } });
  if (!item) return;
  await prisma.menuItem.update({
    where: { id: itemId },
    data: { available: !item.available },
  });
  refreshMenuPaths();
}

export async function deleteItem(itemId: string): Promise<void> {
  await requireAdmin();
  await prisma.menuItem.delete({ where: { id: itemId } }).catch(() => undefined);
  refreshMenuPaths();
}

/** Zapis pozycji menu (edycja lub utworzenie) wraz z wariantami cen. */
export async function saveItem(formData: FormData): Promise<void> {
  await requireAdmin();

  const itemId = String(formData.get("itemId") ?? "") || null;
  const categoryId = String(formData.get("categoryId") ?? "");

  const category = await prisma.menuCategory.findUnique({
    where: { id: categoryId },
  });
  if (!category) throw new Error("Nieznana kategoria.");

  const parsed = menuItemSchema.safeParse({
    name: formData.get("name"),
    no: formData.get("no") ?? "",
    ingredients: formData.get("ingredients") ?? "",
    note: formData.get("note") ?? "",
    badge: formData.get("badge") ?? "",
    seasonal: checkbox(formData.get("seasonal")),
    available: checkbox(formData.get("available")),
    sortOrder: formData.get("sortOrder") ?? 0,
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Nieprawidłowe dane.");
  }

  // Warianty: pizza — ceny per rozmiar; inne — wiersze etykieta+cena
  const variants: {
    sizeId: string | null;
    label: string | null;
    priceGr: number;
    sortOrder: number;
  }[] = [];

  if (category.type === "PIZZA") {
    const sizes = await prisma.size.findMany({ orderBy: { sortOrder: "asc" } });
    sizes.forEach((size, index) => {
      const priceGr = parsePriceToGr(formData.get(`price-${size.id}`));
      if (priceGr !== null) {
        variants.push({ sizeId: size.id, label: null, priceGr, sortOrder: index });
      }
    });
  } else {
    for (let i = 0; i < 6; i++) {
      const priceGr = parsePriceToGr(formData.get(`variant-price-${i}`));
      if (priceGr === null) continue;
      const label =
        String(formData.get(`variant-label-${i}`) ?? "").trim() || null;
      variants.push({ sizeId: null, label, priceGr, sortOrder: i });
    }
  }

  if (variants.length === 0) {
    throw new Error("Pozycja musi mieć co najmniej jedną cenę.");
  }

  const data = {
    name: parsed.data.name,
    no: parsed.data.no,
    ingredients: JSON.stringify(parsed.data.ingredients),
    note: parsed.data.note,
    badge: parsed.data.badge,
    seasonal: parsed.data.seasonal,
    available: parsed.data.available,
    sortOrder: parsed.data.sortOrder,
  };

  if (itemId) {
    // Wymiana wariantów w transakcji — zamówienia trzymają snapshoty,
    // więc historia pozostaje nienaruszona
    await prisma.$transaction([
      prisma.menuItem.update({ where: { id: itemId }, data }),
      prisma.itemVariant.deleteMany({ where: { itemId } }),
      prisma.itemVariant.createMany({
        data: variants.map((v) => ({ ...v, itemId })),
      }),
    ]);
  } else {
    await prisma.menuItem.create({
      data: { ...data, categoryId, variants: { create: variants } },
    });
  }

  refreshMenuPaths();
  redirect("/admin/menu");
}

/** Zapis cen dodatków (dodatkowy ser / składnik / ser w brzegu) per rozmiar. */
export async function saveExtras(formData: FormData): Promise<void> {
  await requireAdmin();

  const [extras, sizes] = await Promise.all([
    prisma.extra.findMany(),
    prisma.size.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  const operations = [];

  for (const extra of extras) {
    for (const size of sizes) {
      const key = `extra-${extra.id}-${size.id}`;
      const priceGr = parsePriceToGr(formData.get(key));
      if (priceGr === null) {
        operations.push(
          prisma.extraPrice.deleteMany({
            where: { extraId: extra.id, sizeId: size.id },
          }),
        );
      } else {
        operations.push(
          prisma.extraPrice.upsert({
            where: {
              extraId_sizeId: { extraId: extra.id, sizeId: size.id },
            },
            update: { priceGr },
            create: { extraId: extra.id, sizeId: size.id, priceGr },
          }),
        );
      }
    }
  }

  await prisma.$transaction(operations);
  refreshMenuPaths();
}

export async function createSauce(formData: FormData): Promise<void> {
  await requireAdmin();

  const priceGr = parsePriceToGr(formData.get("price"));
  const parsed = sauceSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    priceGr,
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Nieprawidłowe dane.");
  }

  const last = await prisma.sauce.findFirst({ orderBy: { sortOrder: "desc" } });
  await prisma.sauce.create({
    data: { ...parsed.data, sortOrder: (last?.sortOrder ?? 0) + 1 },
  });
  refreshMenuPaths();
}

export async function toggleSauce(sauceId: string): Promise<void> {
  await requireAdmin();
  const sauce = await prisma.sauce.findUnique({ where: { id: sauceId } });
  if (!sauce) return;
  await prisma.sauce.update({
    where: { id: sauceId },
    data: { available: !sauce.available },
  });
  refreshMenuPaths();
}

export async function deleteSauce(sauceId: string): Promise<void> {
  await requireAdmin();
  await prisma.sauce.delete({ where: { id: sauceId } }).catch(() => undefined);
  refreshMenuPaths();
}
