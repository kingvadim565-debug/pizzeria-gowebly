// Seed bazy: pełne menu, ustawienia i konto administratora.
// Uruchamianie: `npx prisma db seed` (konfiguracja w prisma.config.ts).

import "dotenv/config";
import { hash } from "@node-rs/argon2";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import {
  DEFAULT_SETTINGS,
  EXTRAS,
  NAPOJE,
  PIEROGI,
  PIZZA_CATEGORIES,
  PRZYSTAWKI,
  SAUCES,
  SAUCE_PRICE,
  SIZES,
} from "./seed-data";

const url = process.env.DATABASE_URL ?? "file:./prisma/dev.db";
const adapter = url.startsWith("file:")
  ? new PrismaBetterSqlite3({ url })
  : new PrismaPg({ connectionString: url });
const prisma = new PrismaClient({ adapter });

/** Złote → grosze. */
const zl = (pln: number) => Math.round(pln * 100);

async function seedSizes() {
  for (const size of SIZES) {
    await prisma.size.upsert({
      where: { id: size.id },
      update: { label: size.label, cm: size.cm, sortOrder: size.sortOrder },
      create: { ...size },
    });
  }
}

async function seedMenu() {
  // Menu odtwarzane od zera przy każdym seedzie (zamówienia zostają —
  // przechowują snapshoty nazw i cen)
  await prisma.menuCategory.deleteMany();
  await prisma.extra.deleteMany();
  await prisma.sauce.deleteMany();

  let catOrder = 1;

  for (const cat of PIZZA_CATEGORIES) {
    await prisma.menuCategory.create({
      data: {
        slug: cat.slug,
        name: cat.name,
        type: "PIZZA",
        sortOrder: catOrder++,
        items: {
          create: cat.items.map((pizza, i) => ({
            no: pizza.no,
            name: pizza.name,
            ingredients: JSON.stringify(pizza.ingredients),
            note: pizza.note ?? null,
            badge: pizza.badge ?? null,
            seasonal: pizza.seasonal ?? false,
            imagePath: `/images/pizze/${pizza.slug}.webp`,
            imageAlt: `Pizza ${pizza.name} — ${pizza.ingredients
              .slice(0, 3)
              .join(", ")}`,
            sortOrder: i + 1,
            variants: {
              create: pizza.prices.flatMap((price, sizeIdx) =>
                price === null
                  ? []
                  : [
                      {
                        sizeId: SIZES[sizeIdx].id,
                        priceGr: zl(price),
                        sortOrder: sizeIdx,
                      },
                    ],
              ),
            },
          })),
        },
      },
    });
  }

  await prisma.menuCategory.create({
    data: {
      slug: PIEROGI.slug,
      name: PIEROGI.name,
      type: "PIEROGI",
      note: PIEROGI.note,
      sortOrder: catOrder++,
      items: {
        create: PIEROGI.items.map((item, i) => ({
          name: item.name,
          ingredients: "[]",
          sortOrder: i + 1,
          variants: { create: [{ priceGr: zl(item.price) }] },
        })),
      },
    },
  });

  await prisma.menuCategory.create({
    data: {
      slug: PRZYSTAWKI.slug,
      name: PRZYSTAWKI.name,
      type: "PRZYSTAWKA",
      badge: PRZYSTAWKI.badge,
      sortOrder: catOrder++,
      items: {
        create: PRZYSTAWKI.items.map((item, i) => {
          if (!item.variants && item.price === undefined) {
            throw new Error(`Przystawka "${item.name}" nie ma ceny.`);
          }
          return {
            name: item.name,
            ingredients: JSON.stringify(item.ingredients ?? []),
            sortOrder: i + 1,
            variants: {
              create: item.variants
                ? item.variants.map((v, vi) => ({
                    label: v.label,
                    priceGr: zl(v.price),
                    sortOrder: vi,
                  }))
                : [{ priceGr: zl(item.price as number) }],
            },
          };
        }),
      },
    },
  });

  await prisma.menuCategory.create({
    data: {
      slug: NAPOJE.slug,
      name: NAPOJE.name,
      type: "NAPOJ",
      note: NAPOJE.note,
      sortOrder: catOrder++,
      items: {
        create: NAPOJE.items.map((item, i) => ({
          name: item.name,
          ingredients: "[]",
          badge: "badge" in item ? item.badge : null,
          sortOrder: i + 1,
          variants: { create: [{ priceGr: zl(item.price) }] },
        })),
      },
    },
  });

  for (const [i, extra] of EXTRAS.entries()) {
    await prisma.extra.create({
      data: {
        kind: extra.kind,
        label: extra.label,
        sortOrder: i + 1,
        prices: {
          create: extra.prices.flatMap((price, sizeIdx) =>
            price === null
              ? []
              : [{ sizeId: SIZES[sizeIdx].id, priceGr: zl(price) }],
          ),
        },
      },
    });
  }

  for (const [i, name] of SAUCES.entries()) {
    await prisma.sauce.create({
      data: { name, priceGr: zl(SAUCE_PRICE), sortOrder: i + 1 },
    });
  }
}

async function seedSettings() {
  await prisma.settings.upsert({
    where: { id: 1 },
    update: {}, // nie nadpisuj zmian wprowadzonych w panelu
    create: { id: 1, ...DEFAULT_SETTINGS },
  });
}

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error(
      "Ustaw ADMIN_EMAIL i ADMIN_PASSWORD w pliku .env przed seedem.",
    );
  }
  if (password.length < 12) {
    throw new Error("ADMIN_PASSWORD musi mieć co najmniej 12 znaków.");
  }

  // Parametry argon2id wg zaleceń OWASP
  const passwordHash = await hash(password, {
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });

  await prisma.adminUser.upsert({
    where: { email },
    update: { passwordHash },
    create: { email, passwordHash },
  });
}

async function main() {
  await seedSizes();
  await seedMenu();
  await seedSettings();
  await seedAdmin();

  const [categories, items, variants] = await Promise.all([
    prisma.menuCategory.count(),
    prisma.menuItem.count(),
    prisma.itemVariant.count(),
  ]);
  console.log(
    `Seed zakończony: ${categories} kategorii, ${items} pozycji, ${variants} wariantów cen.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
