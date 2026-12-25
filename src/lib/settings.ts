import { prisma } from "@/lib/db";

const EXAMPLE_PHONE = "000 000 000";
const EXAMPLE_HOURS = "Codziennie 12:00–22:00";

const FALLBACK_SETTINGS = {
  id: 1,
  phone: EXAMPLE_PHONE,
  hours: EXAMPLE_HOURS,
  homeMessage: null as string | null,
  onlineOrdersEnabled: true,
  isClosed: false,
  updatedAt: new Date(0),
};

export type SiteSettings = typeof FALLBACK_SETTINGS;

/** Pole nieuzupełnione w panelu ma w bazie znacznik „[UZUPEŁNIJ_…]” — pokazujemy przykład. */
const filled = (value: string, example: string) =>
  value.startsWith("[UZUPEŁNIJ") ? example : value;

export async function getSettings(): Promise<SiteSettings> {
  const settings = await prisma.settings.findUnique({ where: { id: 1 } });
  if (!settings) return FALLBACK_SETTINGS;
  return {
    ...settings,
    phone: filled(settings.phone, EXAMPLE_PHONE),
    hours: filled(settings.hours, EXAMPLE_HOURS),
  };
}

/** Czy przyjmowanie zamówień online jest w tej chwili możliwe. */
export function ordersOpen(settings: SiteSettings): boolean {
  return settings.onlineOrdersEnabled && !settings.isClosed;
}
