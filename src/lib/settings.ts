import { prisma } from "@/lib/db";

const FALLBACK_SETTINGS = {
  id: 1,
  phone: "[UZUPEŁNIJ_TELEFON]",
  hours: "[UZUPEŁNIJ_GODZINY]",
  homeMessage: null as string | null,
  onlineOrdersEnabled: true,
  isClosed: false,
  updatedAt: new Date(0),
};

export type SiteSettings = typeof FALLBACK_SETTINGS;

export async function getSettings(): Promise<SiteSettings> {
  const settings = await prisma.settings.findUnique({ where: { id: 1 } });
  return settings ?? FALLBACK_SETTINGS;
}

/** Czy przyjmowanie zamówień online jest w tej chwili możliwe. */
export function ordersOpen(settings: SiteSettings): boolean {
  return settings.onlineOrdersEnabled && !settings.isClosed;
}
