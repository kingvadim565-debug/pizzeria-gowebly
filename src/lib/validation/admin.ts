import { z } from "zod";

/** „25”, „25,50”, „25.50” → grosze; pusty string → null. */
export function parsePriceToGr(value: FormDataEntryValue | null): number | null {
  const text = String(value ?? "").trim();
  if (text === "") return null;
  const normalized = Number(text.replace(",", "."));
  if (!Number.isFinite(normalized) || normalized <= 0 || normalized > 10000) {
    throw new Error(`Nieprawidłowa cena: „${text}”.`);
  }
  return Math.round(normalized * 100);
}

export const menuItemSchema = z.object({
  name: z.string().trim().min(2, "Nazwa jest za krótka.").max(80),
  no: z
    .string()
    .trim()
    .max(10)
    .transform((v) => (v === "" ? null : v)),
  ingredients: z
    .string()
    .trim()
    .max(600)
    .transform((v) =>
      v
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  note: z
    .string()
    .trim()
    .max(200)
    .transform((v) => (v === "" ? null : v)),
  badge: z
    .string()
    .trim()
    .max(40)
    .transform((v) => (v === "" ? null : v.toUpperCase())),
  seasonal: z.boolean(),
  available: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(9999),
});

export const settingsSchema = z.object({
  phone: z.string().trim().min(3, "Podaj telefon.").max(40),
  hours: z.string().trim().min(3, "Podaj godziny otwarcia.").max(500),
  homeMessage: z
    .string()
    .trim()
    .max(300)
    .transform((v) => (v === "" ? null : v)),
  onlineOrdersEnabled: z.boolean(),
  isClosed: z.boolean(),
});

export const sauceSchema = z.object({
  name: z.string().trim().min(2, "Nazwa sosu jest za krótka.").max(60),
  priceGr: z.number().int().min(1).max(1_000_000),
});

export const checkbox = (value: FormDataEntryValue | null): boolean =>
  value === "on" || value === "true" || value === "1";
