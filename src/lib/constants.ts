/** Sos na spód pizzy — w cenie, do wyboru w konfiguratorze. */
export const BASE_SAUCES = ["pomidorowy", "czosnkowy", "chilli"] as const;
export type BaseSauce = (typeof BASE_SAUCES)[number];
export const DEFAULT_BASE_SAUCE: BaseSauce = "pomidorowy";

/** Kaucja zwrotna za opakowanie napoju — osobna linia w koszyku. */
export const DRINK_DEPOSIT_GR = 50;

/** Promocja lokalowa — informacyjnie; rabat NIE jest naliczany online. */
export const SAUCE_PROMO_INFO =
  "Kup 3 sosy w cenie 2 — promocja dostępna na miejscu i przy zamówieniach telefonicznych. Nie dotyczy zamówień online.";

export const RESTAURANT = {
  name: "Pizzeria Barney",
  street: "ul. 22 Stycznia",
  postalCode: "88-300",
  city: "Mogilno",
  paymentsInfo: "Przyjmujemy płatności kartą.",
} as const;
